#!/usr/bin/env node
// The real-browser legs of the question-reader parity gate, run in headless Chrome over the
// DevTools protocol. The artifact, panel and tokenizer are served by this script's own loopback
// server on the page's origin, so the page reads nothing from anywhere else.
//
//   page    `reader_parity.html` answers every panel row through the Studio worker. Its report
//           is written to --out, ready for `verify_reader_parity.mjs --browser-report`.
//   studio  the built Foundry Studio (`web/studio/dist`) lists the reader from a same-origin
//           mirror, loads it, and holds the first --rows panel conversations in Home Chat: each
//           user turn is sent on its own through `home-chat:send`, the handler the composer
//           calls, and the last reply is compared with the panel's reference text.
//
// Usage:
//   node web/studio/verify_reader_browser.mjs page   --artifact A.d11 --panel panel.json \
//        --tokenizer tokenizer.json [--limit 48] [--out report.json]
//   node web/studio/verify_reader_browser.mjs studio --artifact A.d11 --panel panel.json \
//        --tokenizer tokenizer.json [--dist web/studio/dist] [--rows 8] [--out report.json]
//
// CHROME names the browser binary when it is not in a usual place.

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const READER_MODEL = 'uor-r4:m2-question-reader';
const MIRROR = 'reader-files';
const ARTIFACT_NAME = 'm2-question-reader.d11';
const TOKENIZER_NAME = 'tokenizer-seed-1.json';
const EOS_ID = 1;

const failures = [];
function check(cond, message) {
    if (!cond) failures.push(message);
    return Boolean(cond);
}
const sha256Hex = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function parseArgs(argv) {
    const leg = argv[0];
    if (leg !== 'page' && leg !== 'studio') throw new Error('usage: the first argument is page or studio');
    const args = { leg };
    for (let i = 1; i < argv.length; i += 2) {
        const key = argv[i];
        if (!key.startsWith('--') || argv[i + 1] === undefined) {
            throw new Error(`usage: every argument after the leg is --name VALUE (at ${key})`);
        }
        args[key.slice(2)] = argv[i + 1];
    }
    for (const required of ['artifact', 'panel', 'tokenizer']) {
        if (!args[required]) throw new Error(`--${required} is required`);
    }
    return args;
}

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.wasm': 'application/wasm',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
};

// Serves `root`, and each `/reader-files/<name>` from the file `named` gives for it.
async function startServer(root, named) {
    const server = createServer((req, res) => {
        try {
            let path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
            let full = null;
            if (path.startsWith(`/${MIRROR}/`)) {
                full = named[path.slice(MIRROR.length + 2)] ?? null;
            } else {
                if (path.endsWith('/')) path += 'index.html';
                full = resolve(root, normalize(path).replace(/^[/\\]+/, ''));
                if (full !== root && !full.startsWith(root + sep)) full = null;
            }
            if (!full || !existsSync(full) || statSync(full).isDirectory()) {
                res.writeHead(404, { 'content-type': 'text/plain' });
                res.end('not found');
                return;
            }
            res.writeHead(200, {
                'content-type': MIME[extname(full).toLowerCase()] || 'application/octet-stream',
                'content-length': statSync(full).size,
                'cache-control': 'no-store',
            });
            createReadStream(full).pipe(res);
        } catch (error) {
            res.writeHead(500);
            res.end(String(error));
        }
    });
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

function chromeBinary() {
    const candidates = [
        process.env.CHROME || '',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
    ];
    const found = candidates.find((candidate) => candidate && existsSync(candidate));
    if (!found) throw new Error('No Chrome or Chromium found (set CHROME)');
    return found;
}

async function launchChrome(profileDir) {
    const child = spawn(chromeBinary(), [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--disable-component-update',
        '--disable-sync',
        '--disable-extensions',
        '--mute-audio',
        '--remote-debugging-port=0',
        `--user-data-dir=${profileDir}`,
        'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    const wsUrl = await new Promise((ready, failed) => {
        const timer = setTimeout(() => failed(new Error(`Chrome gave no DevTools address: ${stderr.slice(-400)}`)), 30000);
        child.stderr.on('data', (chunk) => {
            stderr += chunk.toString();
            const match = stderr.match(/DevTools listening on (ws:[^\s]+)/);
            if (match) {
                clearTimeout(timer);
                ready(match[1]);
            }
        });
        child.on('exit', (code) => {
            clearTimeout(timer);
            failed(new Error(`Chrome left early (${code}): ${stderr.slice(-400)}`));
        });
    });
    return { child, wsUrl };
}

// One DevTools connection. Every request any attached page or worker makes is kept in `requests`.
async function connect(wsUrl) {
    const ws = new WebSocket(wsUrl);
    await new Promise((open, failed) => {
        ws.addEventListener('open', open, { once: true });
        ws.addEventListener('error', () => failed(new Error('DevTools connection failed')), { once: true });
    });
    const pending = new Map();
    const requests = [];
    const pageErrors = [];
    let nextId = 1;
    const send = (method, params = {}, sessionId) => new Promise((done, failed) => {
        const id = nextId++;
        pending.set(id, { done, failed, method });
        ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (message.id) {
            const entry = pending.get(message.id);
            pending.delete(message.id);
            if (!entry) return;
            if (message.error) entry.failed(new Error(`${entry.method}: ${message.error.message}`));
            else entry.done(message.result);
            return;
        }
        if (message.method === 'Network.requestWillBeSent') {
            requests.push(message.params.request.url);
        } else if (message.method === 'Runtime.exceptionThrown') {
            const details = message.params.exceptionDetails;
            pageErrors.push(details.exception?.description || details.text);
        } else if (message.method === 'Target.attachedToTarget') {
            // A worker or frame of the page: watch its requests too.
            const child = message.params.sessionId;
            void send('Network.enable', {}, child).catch(() => {});
            void send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, child).catch(() => {});
        }
    });
    return { send, requests, pageErrors, close: () => ws.close() };
}

async function openPage(cdp, url) {
    const target = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
    await cdp.send('Network.enable', {}, sessionId);
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, sessionId);
    await cdp.send('Page.navigate', { url }, sessionId);
    // `body` is the body of an async function run in the page; its return value comes back.
    const run = async (body) => {
        const result = await cdp.send('Runtime.evaluate', {
            expression: `(async () => { ${body} })()`,
            awaitPromise: true,
            returnByValue: true,
        }, sessionId);
        if (result.exceptionDetails) {
            throw new Error(`the page threw: ${result.exceptionDetails.exception?.description || result.exceptionDetails.text}`);
        }
        return result.result?.value;
    };
    const until = async (body, seconds, what) => {
        const deadline = Date.now() + seconds * 1000;
        for (;;) {
            const value = await run(body).catch(() => null);
            if (value) return value;
            if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
            await sleep(200);
        }
    };
    return { run, until };
}

// Requests that left the page's own origin. `data:`, `blob:` and `about:` name no server.
function offOrigin(requests, origin) {
    return requests.filter((url) => /^(https?|wss?):/i.test(url) && new URL(url).origin !== origin);
}

async function pageLeg(args, cdp, origin) {
    const limit = Number(args.limit ?? 48);
    const query = new URLSearchParams({
        artifact: `${MIRROR}/${ARTIFACT_NAME}`,
        panel: `${MIRROR}/panel.json`,
        tokenizer: `${MIRROR}/${TOKENIZER_NAME}`,
        limit: String(limit),
    });
    const page = await openPage(cdp, `${origin}/reader_parity.html?${query}`);
    // The page opens titled "reader-parity: waiting" and retitles itself when it has finished.
    const title = await page.until(
        `return document.title.startsWith('reader-parity:') && document.title !== 'reader-parity: waiting' ? document.title : null;`,
        600,
        'the parity page to finish',
    );
    const text = await page.run(`return document.getElementById('report').textContent;`);
    if (title === 'reader-parity: failed') throw new Error(`the parity page failed: ${text.slice(0, 600)}`);
    const report = JSON.parse(text);
    check(report.artifact_sha256 === sha256Hex(readFileSync(args.artifact)), 'the page hashed another artifact than the file given');
    check(report.panel_sha256 === sha256Hex(readFileSync(args.panel)), 'the page hashed another panel than the file given');
    check(report.replies_equal_to_reference === report.prompts, `${report.replies_equal_to_reference} of ${report.prompts} replies equal the reference`);
    return { ...report, page_title: title };
}

async function studioLeg(args, cdp, origin) {
    const rows = Number(args.rows ?? 8);
    const panel = JSON.parse(readFileSync(args.panel, 'utf8'));
    const tokenizerArtifact = JSON.parse(readFileSync(args.tokenizer, 'utf8'));
    const tokenizer = await import(pathToFileURL(resolve(here, 'assets/js/uor_tokenizer_artifact.js')).href);
    const textOf = (ids) => tokenizer.decodeTokenIdsWithArtifact(ids, tokenizerArtifact);
    // "<|bos|>User:a\nAssistant:<|eos|>\nUser:b\nAssistant:" -> the sentences a person types.
    const userTurns = (promptIds) => {
        const text = textOf(promptIds);
        if (!text.startsWith('<|bos|>') || !text.endsWith('\nAssistant:')) return null;
        const turns = [];
        for (const turn of text.slice('<|bos|>'.length).split('<|eos|>\n')) {
            const split = turn.indexOf('\nAssistant:');
            if (!turn.startsWith('User:') || split < 0) return null;
            turns.push(turn.slice('User:'.length, split));
        }
        return turns;
    };
    const referenceText = (ids) => textOf(ids.at(-1) === EOS_ID ? ids.slice(0, -1) : ids).trim();

    const page = await openPage(cdp, `${origin}/index.html?readerMirror=${MIRROR}/`);
    await page.until(`return Boolean(window.electron && window.__host && window.__uorR4 && document.querySelector('#root')?.children.length > 0);`, 60, 'the Studio to mount');
    const invoke = (channel, payload) => page.run(`return await window.electron.ipcRenderer.invoke(${JSON.stringify(channel)}, ${JSON.stringify(payload ?? null)} ?? undefined);`);

    const models = await invoke('get-language-models', { providerId: 'uor-r4' });
    const names = models.map((m) => m.apiName);
    check(names.includes(READER_MODEL), `the Studio does not list ${READER_MODEL}: ${JSON.stringify(names)}`);
    check(names.includes('uor-r4:qwen3-0.6b') && names.includes('uor-r4:qwen3-1.7b'), `a Qwen3 entry is gone: ${JSON.stringify(names)}`);
    const defaultModel = (await invoke('get-user-settings'))?.selectedModel ?? null;
    check(defaultModel?.name === 'uor-r4:qwen3-0.6b', `the default model changed: ${JSON.stringify(defaultModel)}`);

    const loadStarted = Date.now();
    const loaded = await invoke('uor-r4:select-model', { modelId: READER_MODEL });
    const loadSeconds = (Date.now() - loadStarted) / 1000;
    check(loaded?.modelId === READER_MODEL, `select-model answered ${JSON.stringify(loaded)?.slice(0, 300)}`);
    check(loaded?.sha256 === sha256Hex(readFileSync(args.artifact)), 'the Studio loaded another artifact than the file given');
    const status = (await invoke('uor-r4:status'))?.status ?? {};
    check(status.loadedModelId === READER_MODEL && status.weightsMatched === true, `status after the load: ${JSON.stringify({ loadedModelId: status.loadedModelId, weightsMatched: status.weightsMatched })}`);

    const conversations = [];
    let equal = 0;
    let toldTurns = 0;
    let toldNotices = 0;
    let sendMs = 0;
    for (const row of panel.slice(0, rows)) {
        const turns = userTurns(row.prompt);
        if (!turns) {
            failures.push('a panel prompt is not in the chat format');
            continue;
        }
        await invoke('home-chat:clear');
        const replies = [];
        for (const sentence of turns) {
            const started = Date.now();
            const sent = await invoke('home-chat:send', { prompt: sentence, modelId: READER_MODEL, provider: 'uor-r4' });
            sendMs += Date.now() - started;
            if (sent?.outcome !== 'completed') {
                failures.push(`home-chat:send ended ${sent?.outcome}: ${sent?.error ?? ''}`);
                break;
            }
            const last = sent.messages.at(-1);
            check(last.role === 'assistant' && last.model === READER_MODEL, `the reply is marked ${last.role} / ${last.model}`);
            replies.push(String(last.content));
        }
        const expected = referenceText(row.reference);
        const same = replies.length === turns.length && replies.at(-1) === expected;
        equal += same ? 1 : 0;
        toldTurns += turns.length - 1;
        toldNotices += replies.slice(0, -1).filter((reply) => reply.startsWith('(No question recognised')).length;
        conversations.push({ user_turns: turns, replies, reference: expected, last_reply_equals_reference: same });
    }
    check(equal === conversations.length && equal > 0, `${equal} of ${conversations.length} Home Chat conversations ended in the reference reply`);
    // What the thread on screen shows for the last conversation.
    const onScreen = await page.run(`return document.querySelector('[data-testid="home-chat-thread"]')?.innerText ?? null;`);
    return {
        schema: 'uor-r4.reader-studio-chat/1',
        models_listed: names,
        default_model: defaultModel,
        loaded: { model: loaded?.modelId ?? null, sha256: loaded?.sha256 ?? null, bytes: loaded?.bytes ?? null, seconds: Number(loadSeconds.toFixed(3)) },
        engine: status.engine ?? null,
        question_reader_sha256: status.capabilities?.question_reader_sha256 ?? null,
        hydration: status.hydrationProvenance ?? null,
        conversations_run: conversations.length,
        last_replies_equal_to_reference: equal,
        told_turns: toldTurns,
        told_turns_shown_the_no_question_notice: toldNotices,
        user_turns_sent: conversations.reduce((n, c) => n + c.replies.length, 0),
        mean_send_ms: conversations.length ? Math.round(sendMs / Math.max(1, conversations.reduce((n, c) => n + c.replies.length, 0))) : null,
        home_chat_thread_on_screen: onScreen,
        conversations,
    };
}

const args = parseArgs(process.argv.slice(2));
const root = args.leg === 'page' ? here : resolve(args.dist ?? join(here, 'dist'));
const needed = args.leg === 'page' ? ['reader_parity.html', 'pkg/uor_r4_integer.js', 'pkg/uor_r4_integer_bg.wasm'] : ['index.html', 'host.bundle.js', 'uor/js/uor_model_worker.js', 'pkg/uor_r4_integer_bg.wasm'];
for (const file of needed) {
    if (!existsSync(join(root, file))) throw new Error(`${join(root, file)} is missing: build the Studio first`);
}
const { server, origin } = await startServer(root, {
    [ARTIFACT_NAME]: resolve(args.artifact),
    [TOKENIZER_NAME]: resolve(args.tokenizer),
    'panel.json': resolve(args.panel),
});
const profileDir = await mkdtemp(join(tmpdir(), 'uor-reader-browser-'));
let chrome = null;
let cdp = null;
let result = null;
let version = {};
try {
    chrome = await launchChrome(profileDir);
    cdp = await connect(chrome.wsUrl);
    version = await cdp.send('Browser.getVersion');
    result = args.leg === 'page' ? await pageLeg(args, cdp, origin) : await studioLeg(args, cdp, origin);
} catch (error) {
    failures.push(String(error?.message || error));
} finally {
    const away = cdp ? offOrigin(cdp.requests, origin) : [];
    if (args.leg === 'page') check(away.length === 0, `the page made requests to another origin: ${JSON.stringify(away.slice(0, 8))}`);
    const report = {
        ...(result ?? {}),
        leg: args.leg,
        verdict: failures.length === 0 ? 'pass' : 'fail',
        failures,
        browser_product: version.product ?? null,
        browser_user_agent: version.userAgent ?? null,
        headless: true,
        wasm_sha256: sha256Hex(readFileSync(join(root, 'pkg/uor_r4_integer_bg.wasm'))),
        requests_seen: cdp?.requests.length ?? 0,
        off_origin_requests: away.length,
        off_origin_request_origins: [...new Set(away.map((url) => new URL(url).origin))],
        page_errors: cdp?.pageErrors.slice(0, 10) ?? [],
    };
    const text = `${JSON.stringify(report, null, 2)}\n`;
    if (args.out) writeFileSync(args.out, text);
    process.stdout.write(text);
    cdp?.close();
    if (chrome) {
        chrome.child.kill('SIGTERM');
        await new Promise((gone) => chrome.child.once('exit', gone));
    }
    await new Promise((closed) => server.close(closed));
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
}
process.exit(failures.length === 0 ? 0 : 1);
