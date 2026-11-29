#!/usr/bin/env node
// Reply parity of the question-reader artifact across hosts (`m7-parity-library-cli-browser`,
// unit claude-450). One Rust reader source answers in every host; this script holds the
// reply ids equal on a panel of `{prompt, reference}` id rows:
//
//   1. command line     `question-reader-d11 words ARTIFACT PANEL LIMIT`
//   2. engine in Node   the wasm-pack module, `replyDiscrete` on every row
//   3. Studio worker    `assets/js/uor_model_worker.js` under Node, network calls trapped:
//                       `reply_discrete` on the ids, and `generate` on the chat messages the
//                       prompt decodes to (tokenizer and chat lines checked on every row)
//   4. real browser     optional: the report `reader_parity.html` writes, given by --browser-report
//
// The hash is the command line's: for each row the reply length as a little-endian u64, then
// each reply id as a little-endian u32, all rows in order, SHA-256.
//
// Controls: a carrier with one byte changed (in the reader, and in the parent) is refused at
// load; the parent alone loads and cannot reply; an id past the vocabulary is refused; a
// smaller limit gives a prefix of the reply.
//
//   node web/studio/verify_reader_parity.mjs --artifact A.d11 --panel panel.json \
//        --parent seed1.d11 --cli question-reader-d11 --tokenizer tokenizer-seed-1.json \
//        [--limit 48] [--expect SHA256] [--browser-report report.json] [--out report.json]

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const failures = [];
function check(cond, message) {
    if (!cond) failures.push(message);
    return Boolean(cond);
}
const sha256Hex = (bytes) => createHash('sha256').update(bytes).digest('hex');

function parseArgs(argv) {
    const args = {};
    for (let i = 0; i < argv.length; i += 2) {
        const key = argv[i];
        if (!key.startsWith('--') || argv[i + 1] === undefined) {
            throw new Error(`usage: every argument is --name VALUE (at ${key})`);
        }
        args[key.slice(2)] = argv[i + 1];
    }
    for (const required of ['artifact', 'panel', 'parent', 'cli', 'tokenizer']) {
        if (!args[required]) throw new Error(`--${required} is required`);
    }
    return args;
}

// The command line's reply stream: u64 LE length, then u32 LE ids, row after row.
function replyStreamHasher() {
    const hash = createHash('sha256');
    let ids = 0;
    return {
        add(reply) {
            const bytes = Buffer.alloc(8 + reply.length * 4);
            bytes.writeBigUInt64LE(BigInt(reply.length), 0);
            reply.forEach((id, i) => bytes.writeUInt32LE(id, 8 + i * 4));
            hash.update(bytes);
            ids += reply.length;
        },
        done: () => ({ reply_ids: ids, reply_ids_sha256: hash.digest('hex') }),
    };
}
const sameIds = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

const args = parseArgs(process.argv.slice(2));
const limit = Number(args.limit ?? 48);
const artifactBytes = readFileSync(args.artifact);
const parentBytes = readFileSync(args.parent);
const panelBytes = readFileSync(args.panel);
const panel = JSON.parse(panelBytes);
const tokenizerArtifact = JSON.parse(readFileSync(args.tokenizer));
const pkgDir = resolve(here, 'pkg');
const glueFile = resolve(pkgDir, 'uor_r4_integer.js');
const wasmBytes = readFileSync(resolve(pkgDir, 'uor_r4_integer_bg.wasm'));
const workerFile = resolve(here, 'assets/js/uor_model_worker.js');

// ---- 1. command line -------------------------------------------------------------------
const cli = JSON.parse(execFileSync(args.cli, ['words', args.artifact, args.panel, String(limit)], {
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
}));
check(cli.prompts === panel.length, `command line read ${cli.prompts} prompts; the panel has ${panel.length}`);
check(cli.artifact_sha256 === sha256Hex(artifactBytes), 'command line and this script hash the artifact differently');
check(cli.panel_sha256 === sha256Hex(panelBytes), 'command line and this script hash the panel differently');

// ---- network trap for the engine and worker legs ----------------------------------------
const remoteRequests = [];
function forbidden(api, target) {
    remoteRequests.push(`${api}:${String(target)}`);
    throw new Error(`Forbidden ${api} in the reader parity harness: ${String(target)}`);
}
globalThis.fetch = async (url) => forbidden('fetch', url);
globalThis.XMLHttpRequest = class { open(_m, url) { forbidden('XMLHttpRequest', url); } };
globalThis.WebSocket = class { constructor(url) { forbidden('WebSocket', url); } };
globalThis.EventSource = class { constructor(url) { forbidden('EventSource', url); } };
globalThis.importScripts = (...urls) => forbidden('importScripts', urls.join(','));
globalThis.Worker = class { constructor(url) { forbidden('Worker', url); } };
globalThis.__UOR_WASM_BYTES__ = wasmBytes;

// ---- 2. engine in Node -----------------------------------------------------------------
const wasm = await import(pathToFileURL(glueFile).href);
await wasm.default({ module_or_path: wasmBytes });
const handle = wasm.loadDiscrete(artifactBytes);
const info = JSON.parse(wasm.discreteInfo(handle));
const direct = replyStreamHasher();
const directReplies = [];
let directEqual = 0;
let directFormHeld = 0;
const directStarted = performance.now();
for (const row of panel) {
    const out = JSON.parse(wasm.replyDiscrete(handle, Uint32Array.from(row.prompt), limit));
    directReplies.push(out.reply);
    directFormHeld += out.form_held === true ? 1 : 0;
    direct.add(out.reply);
    directEqual += sameIds(out.reply, row.reference) ? 1 : 0;
}
const directSeconds = (performance.now() - directStarted) / 1000;
const directDone = direct.done();
check(info.question_reader_sha256 === cli.reader_sha256, 'the engine and the command line name different readers');
check(directDone.reply_ids_sha256 === cli.reply_ids_sha256,
    `engine in Node: reply ids ${directDone.reply_ids_sha256} differ from the command line's ${cli.reply_ids_sha256}`);
check(directEqual === cli.replies_equal_to_reference, 'engine in Node and command line count different exact replies');
check(directFormHeld === panel.length, `the engine read a question form on ${directFormHeld} of ${panel.length} panel prompts`);

// ---- controls on the engine ------------------------------------------------------------
function refused(run) {
    try {
        run();
        return null;
    } catch (error) {
        return String(error?.message ?? error);
    }
}
const headerLen = Number(artifactBytes.readBigUInt64LE(8));
const envelope = JSON.parse(artifactBytes.subarray(16, 16 + headerLen).toString('utf8'));
const parentOffset = 16 + headerLen + Number(envelope.reader_bytes);
check(artifactBytes.subarray(parentOffset).equals(parentBytes),
    'the carrier does not end with the parent file given by --parent');
function withByteChanged(offset) {
    const copy = Buffer.from(artifactBytes);
    copy[offset] ^= 0x01;
    return copy;
}
const readerByte = refused(() => wasm.loadDiscrete(withByteChanged(16 + headerLen + Math.floor(Number(envelope.reader_bytes) / 2))));
const parentByte = refused(() => wasm.loadDiscrete(withByteChanged(parentOffset + Math.floor(parentBytes.length / 2))));
check(readerByte !== null, 'a carrier with a changed reader byte was loaded');
check(parentByte !== null, 'a carrier with a changed parent byte was loaded');
const plain = wasm.loadDiscrete(parentBytes);
const plainInfo = JSON.parse(wasm.discreteInfo(plain));
const plainReply = refused(() => wasm.replyDiscrete(plain, Uint32Array.from(panel[0].prompt), limit));
check(plainInfo.question_reader_sha256 === null, 'the parent alone reports a question reader');
check(plainReply !== null && plainReply.includes('no question reader'), `the parent alone answered or failed otherwise: ${plainReply}`);
const pastVocabulary = refused(() => wasm.replyDiscrete(handle, Uint32Array.from([info.vocabulary]), limit));
check(pastVocabulary !== null, 'an id past the vocabulary was answered');
const longRow = panel.findIndex((_, i) => directReplies[i].length > 2);
const shortReply = JSON.parse(wasm.replyDiscrete(handle, Uint32Array.from(panel[longRow].prompt), 2)).reply;
check(sameIds(shortReply, directReplies[longRow].slice(0, 2)), 'limit 2 did not give the first two ids of the reply');

// ---- 3. Studio worker under Node --------------------------------------------------------
let posted = [];
globalThis.self = {
    fetch: globalThis.fetch,
    importScripts: globalThis.importScripts,
    navigator: { storage: { estimate: async () => ({ usage: 0, quota: 0 }) } },
    postMessage: (message) => posted.push(message),
    onmessage: null,
};
await import(pathToFileURL(workerFile).href);
async function ask(action, payload) {
    posted = [];
    await globalThis.self.onmessage({ data: { action, id: action, payload } });
    return posted;
}
const loaded = (await ask('load_model', {
    bytes: new Uint8Array(artifactBytes),
    tokenizerArtifact,
    expectedSha256: sha256Hex(artifactBytes),
    source: 'file',
}))[0];
check(loaded?.action === 'model_loaded', `the worker did not load the carrier: ${JSON.stringify(loaded)?.slice(0, 400)}`);
const caps = loaded?.capabilities ?? {};
check(caps.can_reply === true && caps.can_generate === true, 'the worker does not offer replies for the carrier');
check(caps.question_reader?.sha256 === cli.reader_sha256, 'the worker and the command line name different readers');
check(caps.parent_sha256 === sha256Hex(parentBytes), 'the worker names another parent');
check(String(caps.tokenizer_label).startsWith('stack-bound byte-bpe'), `the tokenizer did not bind to the parent: ${caps.tokenizer_label}`);

const tokenizer = await import(pathToFileURL(resolve(here, 'assets/js/uor_tokenizer_artifact.js')).href);
// "<|bos|>User:a\nAssistant:b<|eos|>\nUser:c\nAssistant:" -> the messages a chat page holds.
function messagesOf(promptIds) {
    const text = tokenizer.decodeTokenIdsWithArtifact(promptIds, tokenizerArtifact);
    if (!text.startsWith('<|bos|>') || !text.endsWith('\nAssistant:')) return null;
    const messages = [];
    for (const turn of text.slice('<|bos|>'.length).split('<|eos|>\n')) {
        const split = turn.indexOf('\nAssistant:');
        if (!turn.startsWith('User:') || split < 0) return null;
        messages.push({ role: 'user', content: turn.slice('User:'.length, split) });
        messages.push({ role: 'assistant', content: turn.slice(split + '\nAssistant:'.length) });
    }
    messages.pop();
    return messages;
}
const generated = async (messages, mode) => (await ask('generate', {
    messages,
    options: { max_new_tokens: limit, ...(mode ? { reader_mode: mode } : {}) },
})).find((m) => m.action === 'generate_complete' || m.action === 'generate_error');
// A live chat: every user turn is sent in order, as a person types them, and what the worker
// answered stays in the history the next turn is built from. The panel's history has an empty
// reply after each told turn, so this is a second measurement, in two modes:
//   chat  the worker's default: a turn the reader holds no question form for gets an empty
//         reply, as in the reader's training lines
//   raw   every reply is the engine's ids for the prompt, the ladder's continuation included,
//         and all of them stay in the history
const newLiveChat = () => ({
    told_turns: 0,
    told_turns_with_no_form: 0,
    told_turn_replies_empty: 0,
    last_turns_with_a_form: 0,
    last_replies_equal_to_reference: 0,
    asked_again_replies_equal_to_reference: 0,
    failed_rows: 0,
    row_0_replies: null,
});
const liveChat = { chat: newLiveChat(), raw: newLiveChat() };
async function liveChatRow(messages, reference, mode) {
    const tally = liveChat[mode];
    const history = [];
    const texts = [];
    let last = null;
    const users = messages.filter((m) => m.role === 'user');
    for (const [turn, message] of users.entries()) {
        history.push({ role: 'user', content: message.content });
        last = await generated(history, mode);
        if (last?.action !== 'generate_complete') {
            tally.failed_rows += 1;
            return;
        }
        history.push({ role: 'assistant', content: last.fullText });
        texts.push(last.fullText);
        if (turn < users.length - 1) {
            tally.told_turns += 1;
            tally.told_turns_with_no_form += last.formHeld ? 0 : 1;
            tally.told_turn_replies_empty += last.fullText === '' ? 1 : 0;
        }
    }
    tally.last_turns_with_a_form += last.formHeld ? 1 : 0;
    tally.last_replies_equal_to_reference += sameIds(last.tokenIds, reference) ? 1 : 0;
    tally.row_0_replies ??= texts;
    // The same question once more, with the first asking in the history.
    history.push({ role: 'user', content: users[users.length - 1].content });
    const again = await generated(history, mode);
    tally.asked_again_replies_equal_to_reference += again?.action === 'generate_complete' && sameIds(again.tokenIds, reference) ? 1 : 0;
}
const worker = replyStreamHasher();
const chat = replyStreamHasher();
let chatPromptsEqual = 0;
let chatUnparsed = 0;
for (const [i, row] of panel.entries()) {
    const byIds = (await ask('reply_discrete', { tokenIds: row.prompt, limit }))[0];
    if (byIds?.action !== 'discrete_reply_result') {
        check(false, `worker reply_discrete failed on row ${i}: ${byIds?.error}`);
        break;
    }
    worker.add(byIds.reply);
    const messages = messagesOf(row.prompt);
    if (!messages) {
        chatUnparsed += 1;
        continue;
    }
    const done = await generated(messages);
    if (done?.action !== 'generate_complete') {
        check(false, `worker generate failed on row ${i}: ${done?.error}`);
        break;
    }
    chatPromptsEqual += sameIds(done.promptTokenIds, row.prompt) ? 1 : 0;
    chat.add(done.tokenIds);
    if (i === 0) {
        check(done.fullText === tokenizer.decodeTokenIdsWithArtifact(row.reference.slice(0, -1), tokenizerArtifact),
            `the worker's text for row 0 is not the reference text: ${JSON.stringify(done.fullText)}`);
    }
    await liveChatRow(messages, row.reference, 'chat');
    await liveChatRow(messages, row.reference, 'raw');
}
const workerDone = worker.done();
const chatDone = chat.done();
check(workerDone.reply_ids_sha256 === cli.reply_ids_sha256,
    `Studio worker: reply ids ${workerDone.reply_ids_sha256} differ from the command line's ${cli.reply_ids_sha256}`);
check(chatUnparsed === 0, `${chatUnparsed} panel prompts are not in the User:/Assistant: lines`);
check(chatPromptsEqual === panel.length, `chat messages gave the panel's prompt ids on ${chatPromptsEqual} of ${panel.length} rows`);
check(chatDone.reply_ids_sha256 === cli.reply_ids_sha256, 'Studio worker: replies to the chat messages differ from the command line\'s');
check(liveChat.chat.last_replies_equal_to_reference === cli.replies_equal_to_reference,
    `live chat: ${liveChat.chat.last_replies_equal_to_reference} last replies equal the reference; the command line has ${cli.replies_equal_to_reference}`);

// The parent alone, through the worker: it loads, and neither action answers.
const plainLoaded = (await ask('load_model', { bytes: new Uint8Array(parentBytes), tokenizerArtifact, source: 'file' }))[0];
check(plainLoaded?.action === 'model_loaded' && plainLoaded.capabilities.can_reply === false,
    'the worker did not load the parent alone as a model without replies');
const plainAsk = (await ask('reply_discrete', { tokenIds: panel[0].prompt, limit }))[0];
const plainChat = (await ask('generate', { messages: [{ role: 'user', content: 'What is my current job?' }] }))[0];
check(plainAsk?.action === 'operation_error', 'the worker answered reply_discrete from the parent alone');
check(plainChat?.action === 'generate_error', 'the worker answered generate from the parent alone');
check(remoteRequests.length === 0, `remote requests were made: ${JSON.stringify(remoteRequests)}`);

// ---- 4. real browser (optional) and the recorded hash ------------------------------------
let browser = null;
if (args['browser-report']) {
    browser = JSON.parse(readFileSync(args['browser-report'], 'utf8'));
    check(browser.artifact_sha256 === cli.artifact_sha256, 'the browser read another artifact');
    check(browser.panel_sha256 === cli.panel_sha256, 'the browser read another panel');
    check(browser.limit === limit, 'the browser used another limit');
    check(browser.reply_ids_sha256 === cli.reply_ids_sha256,
        `browser: reply ids ${browser.reply_ids_sha256} differ from the command line's ${cli.reply_ids_sha256}`);
}
if (args.expect) {
    check(cli.reply_ids_sha256 === args.expect, `the command line's reply ids ${cli.reply_ids_sha256} are not the expected ${args.expect}`);
}

const report = {
    schema: 'uor-r4.reader-parity/1',
    verdict: failures.length === 0 ? 'equal' : 'differs',
    failures,
    limit,
    artifact: {
        bytes: artifactBytes.length,
        sha256: cli.artifact_sha256,
        schema: cli.artifact_schema,
        reader_sha256: cli.reader_sha256,
        parent_sha256: sha256Hex(parentBytes),
    },
    panel: { rows: panel.length, sha256: cli.panel_sha256 },
    tokenizer_sha256: sha256Hex(readFileSync(args.tokenizer)),
    wasm_sha256: sha256Hex(wasmBytes),
    worker_js_sha256: sha256Hex(readFileSync(workerFile)),
    expected_reply_ids_sha256: args.expect ?? null,
    hosts: {
        command_line: {
            target: cli.target,
            reply_ids: cli.reply_ids,
            reply_ids_sha256: cli.reply_ids_sha256,
            replies_equal_to_reference: cli.replies_equal_to_reference,
            served_words_sha256: cli.served_words_sha256,
        },
        engine_in_node: {
            node: process.version,
            ...directDone,
            replies_equal_to_reference: directEqual,
            prompts_with_a_form: directFormHeld,
            seconds: Number(directSeconds.toFixed(4)),
            reply_ids_per_second: Math.round(directDone.reply_ids / directSeconds),
        },
        studio_worker_in_node: {
            by_ids: workerDone,
            by_chat_messages: { ...chatDone, prompt_ids_equal_to_panel: chatPromptsEqual },
            by_live_chat: liveChat,
            remote_requests: remoteRequests.length,
        },
        browser,
    },
    controls: {
        changed_reader_byte_refused: readerByte,
        changed_parent_byte_refused: parentByte,
        parent_alone_reply_refused: plainReply,
        parent_alone_worker_reply: plainAsk?.error ?? null,
        parent_alone_worker_generate: plainChat?.error ?? null,
        id_past_vocabulary_refused: pastVocabulary,
        limit_two_is_a_prefix: sameIds(shortReply, directReplies[longRow].slice(0, 2)),
    },
};
const text = `${JSON.stringify(report, null, 2)}\n`;
if (args.out) writeFileSync(args.out, text);
process.stdout.write(text);
process.exit(failures.length === 0 ? 0 : 1);
