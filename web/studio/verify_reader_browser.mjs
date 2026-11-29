#!/usr/bin/env node
// The real-browser legs of the question-reader parity gate, run in headless Chrome over the
// DevTools protocol. The artifact, panel and tokenizer are served by this script's own loopback
// server on the page's origin, so the page reads nothing from anywhere else.
//
// Two instruments watch for a request to anywhere else. The page runs in a browser context of
// its own, whose proxy for every address that is not loopback is this script's file server: such
// a request from the page, a frame or any kind of worker is written down there and not
// forwarded. The DevTools request log covers the page, its frames and its dedicated workers (each
// held at its start until the log is on), and is the one that sees a request to another loopback
// port. Before either is believed, a page in that context asks for an address that is not
// loopback and both must have it.
//
// What Chrome asks for on its own account (time, sign-in, update checks) goes to a second
// listener, the proxy the browser is launched with. It is counted apart and forwarded nowhere.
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

const KNOWN_ARGS = ['artifact', 'panel', 'tokenizer', 'limit', 'dist', 'rows', 'out'];

function parseArgs(argv) {
    const leg = argv[0];
    if (leg !== 'page' && leg !== 'studio') throw new Error('usage: the first argument is page or studio');
    const args = { leg };
    for (let i = 1; i < argv.length; i += 2) {
        const key = argv[i];
        if (!key.startsWith('--') || argv[i + 1] === undefined) {
            throw new Error(`usage: every argument after the leg is --name VALUE (at ${key})`);
        }
        if (!KNOWN_ARGS.includes(key.slice(2))) {
            throw new Error(`unknown argument ${key}; the names are ${KNOWN_ARGS.map((name) => `--${name}`).join(' ')}`);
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

// The proxy Chrome is launched with. The page's browser context has the file server below as its
// proxy, so what arrives here was asked for by the browser on its own account. It is kept in
// `asked` and answered here. Nothing is forwarded.
async function startBrowserSink() {
    const asked = [];
    const server = createServer((req, res) => {
        asked.push(req.url);
        res.writeHead(502, { 'content-type': 'text/plain' });
        res.end('this harness forwards nothing');
    });
    server.on('connect', (req, socket) => {
        asked.push(`CONNECT ${req.url}`);
        socket.on('error', () => {});
        socket.end('HTTP/1.1 502 Bad Gateway\r\nconnection: close\r\n\r\n');
    });
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    return { server, asked, address: `http://127.0.0.1:${server.address().port}` };
}

// The host a proxied request names: `CONNECT host:port`, or a full address on the request line.
function hostOf(target) {
    if (target.startsWith('CONNECT ')) return target.slice('CONNECT '.length).replace(/:\d+$/, '');
    try {
        return new URL(target).hostname;
    } catch {
        return target;
    }
}

// Serves `root`, and each `/reader-files/<name>` from the file `named` gives for it. It is also
// the proxy of the page's browser context for every address that is not loopback: such a request
// arrives with a full address on its request line, or as CONNECT, is kept in `proxied` and is
// answered here. Nothing is forwarded.
async function startServer(root, named) {
    const proxied = [];
    const server = createServer((req, res) => {
        try {
            if (/^[a-z][a-z0-9+.-]*:\/\//i.test(req.url)) {
                proxied.push(req.url);
                res.writeHead(502, { 'content-type': 'text/plain' });
                res.end('this harness forwards nothing');
                return;
            }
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
    server.on('connect', (req, socket) => {
        proxied.push(`CONNECT ${req.url}`);
        socket.on('error', () => {});
        socket.end('HTTP/1.1 502 Bad Gateway\r\nconnection: close\r\n\r\n');
    });
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    return { server, proxied, origin: `http://127.0.0.1:${server.address().port}` };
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

// Stops the Chrome this script started, by its own process handle. One that does not leave on
// SIGTERM within five seconds is killed.
async function stopChrome(child) {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const gone = new Promise((left) => child.once('exit', left));
    child.kill('SIGTERM');
    const timer = setTimeout(() => child.kill('SIGKILL'), 5000);
    await gone;
    clearTimeout(timer);
}

// `proxy` is the browser's own sink: what Chrome asks for on its own account goes there.
async function launchChrome(profileDir, proxy) {
    const child = spawn(chromeBinary(), [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--disable-component-update',
        '--disable-sync',
        '--disable-extensions',
        '--disable-default-apps',
        '--disable-domain-reliability',
        '--disable-client-side-phishing-detection',
        '--no-pings',
        '--metrics-recording-only',
        // Three things Chrome does for every profile, the page's browser context included, would
        // be counted as the page's. It keeps a connection to the default search engine open; it
        // asks that engine whether the profile may use AI Mode (`/async/folae`); and it sends the
        // shape of a page's form fields to its autofill server
        // (`content-autofill.googleapis.com`). Each was named by the proxy's list or by a Chrome
        // network log (`--log-net-log`) of a run of this script, and is off here. One this list
        // misses fails the run and is named in `proxy_request_targets`.
        '--disable-features=PreconnectToSearch,PreconnectToSearchDesktop,SearchEnginePreconnect2,AimServerEligibilityEnabled,AimServerRequestOnStartupEnabled,AutofillServerCommunication',
        '--mute-audio',
        `--proxy-server=${proxy}`,
        '--remote-debugging-port=0',
        `--user-data-dir=${profileDir}`,
        'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    try {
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
    } catch (error) {
        // No address came: the browser is not left running over a profile about to be removed.
        await stopChrome(child);
        throw error;
    }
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
    let closed = false;
    // A browser that went away answers nothing: what was asked of it fails at once.
    ws.addEventListener('close', () => {
        closed = true;
        for (const entry of pending.values()) entry.failed(new Error(`${entry.method}: the DevTools connection closed`));
        pending.clear();
    });
    const send = (method, params = {}, sessionId) => new Promise((done, failed) => {
        if (closed) {
            failed(new Error(`${method}: the DevTools connection is closed`));
            return;
        }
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
        } else if (message.method === 'Network.webSocketCreated') {
            // A WebSocket raises its own event and no `requestWillBeSent`.
            requests.push(message.params.url);
        } else if (message.method === 'Runtime.exceptionThrown') {
            const details = message.params.exceptionDetails;
            pageErrors.push(details.exception?.description || details.text);
        } else if (message.method === 'Target.attachedToTarget') {
            // A worker or frame of the page, held at its start. The three commands go out together
            // and are taken in order, so its requests are being recorded before it runs and its
            // first fetch is in the log too. Waiting for each answer in turn left the Studio's
            // service worker held for good: it gave no answer until it was let go.
            const child = message.params.sessionId;
            send('Network.enable', {}, child).catch(() => {});
            send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, child).catch(() => {});
            send('Runtime.runIfWaitingForDebugger', {}, child).catch(() => {});
        }
    });
    return { send, requests, pageErrors, isClosed: () => closed, close: () => ws.close() };
}

// Opens `url` in the browser context `contextId`, the one whose proxy is the file server.
async function openPage(cdp, contextId, url) {
    const target = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId: contextId });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
    await cdp.send('Network.enable', {}, sessionId);
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, sessionId);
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
            if (cdp.isClosed()) throw new Error(`the browser went away while waiting for ${what}`);
            if (Date.now() > deadline) throw new Error(`timed out waiting for ${what}`);
            await sleep(200);
        }
    };
    const close = () => cdp.send('Target.closeTarget', { targetId: target.targetId }).catch(() => {});
    return { run, until, close };
}

// Requests that left the page's own origin. `data:`, `blob:` and `about:` name no server.
function offOrigin(requests, origin) {
    return requests.filter((url) => /^(https?|wss?):/i.test(url) && new URL(url).origin !== origin);
}

// A count of zero is believed only from an instrument shown to count. A page on the origin, in
// the same browser context as the leg, asks for an address that is not loopback: the context's
// proxy and the request log must each have that request. `.invalid` never resolves, so without
// the proxy the request reaches nothing and the check fails.
async function proveInstruments(cdp, contextId, origin, proxied) {
    const url = `http://uor-reader-instrument-probe.invalid/${Date.now().toString(36)}`;
    const page = await openPage(cdp, contextId, `${origin}/instrument-probe`);
    await page.until(`return location.origin === ${JSON.stringify(origin)};`, 30, 'the probe page to open');
    await page.run(`await fetch(${JSON.stringify(url)}, { mode: 'no-cors', cache: 'no-store' }).catch(() => null); return true;`);
    await page.close();
    const probe = {
        url,
        seen_at_the_proxy: proxied.includes(url),
        seen_in_the_request_log: cdp.requests.includes(url),
    };
    check(probe.seen_at_the_proxy, 'the page context\'s proxy did not see the probe request: its count of zero means nothing');
    check(probe.seen_in_the_request_log, 'the DevTools request log did not see the probe request: its count of zero means nothing');
    return probe;
}

async function pageLeg(args, cdp, contextId, origin, root) {
    const limit = Number(args.limit ?? 48);
    const panel = JSON.parse(readFileSync(args.panel, 'utf8'));
    // An empty panel would give "0 of 0 equal", which is not a pass.
    if (!Array.isArray(panel) || panel.length === 0) throw new Error('the panel has no rows');
    const query = new URLSearchParams({
        artifact: `${MIRROR}/${ARTIFACT_NAME}`,
        panel: `${MIRROR}/panel.json`,
        tokenizer: `${MIRROR}/${TOKENIZER_NAME}`,
        limit: String(limit),
    });
    const page = await openPage(cdp, contextId, `${origin}/reader_parity.html?${query}`);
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
    // Counted against the panel file itself: a report with no counts, or with fewer rows than the
    // panel, is not a pass.
    check(Number.isInteger(report.prompts) && report.prompts === panel.length,
        `the page answered ${report.prompts} rows; the panel has ${panel.length}`);
    check(Number.isInteger(report.replies_equal_to_reference) && report.replies_equal_to_reference === panel.length,
        `${report.replies_equal_to_reference} of ${panel.length} replies equal the reference`);
    check(report.limit === limit, `the page used limit ${report.limit}, not ${limit}`);
    for (const [name, file] of [
        ['wasm_sha256', 'pkg/uor_r4_integer_bg.wasm'],
        ['glue_js_sha256', 'pkg/uor_r4_integer.js'],
        ['worker_js_sha256', 'assets/js/uor_model_worker.js'],
    ]) {
        check(report[name] === sha256Hex(readFileSync(join(root, file))), `the page was served another ${file} than the one on disk`);
    }
    return { ...report, page_title: title };
}

async function studioLeg(args, cdp, contextId, origin) {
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

    const page = await openPage(cdp, contextId, `${origin}/index.html?readerMirror=${MIRROR}/`);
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
    // The Studio's service worker keeps a copy of the whole shell. Its requests are among those
    // counted only if it ran: a worker left held at its start asks for nothing.
    const serviceWorker = await page.until(
        `const active = (await navigator.serviceWorker.getRegistrations()).map((r) => r.active).find((w) => w?.state === 'activated');
         return active ? { state: active.state, script: new URL(active.scriptURL).pathname, caches: (await caches.keys()).length } : null;`,
        60,
        "the Studio's service worker to be active",
    ).catch((error) => {
        failures.push(String(error.message));
        return null;
    });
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
        service_worker: serviceWorker,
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
const { server, proxied, origin } = await startServer(root, {
    [ARTIFACT_NAME]: resolve(args.artifact),
    [TOKENIZER_NAME]: resolve(args.tokenizer),
    'panel.json': resolve(args.panel),
});
const sink = await startBrowserSink();
const profileDir = await mkdtemp(join(tmpdir(), 'uor-reader-browser-'));
let chrome = null;
let cdp = null;
let result = null;
let version = {};
let probe = null;
try {
    chrome = await launchChrome(profileDir, sink.address);
    cdp = await connect(chrome.wsUrl);
    version = await cdp.send('Browser.getVersion');
    // The page's own browser context. Its proxy is the file server, so a request it makes to an
    // address that is not loopback is told apart from what the browser asks for itself.
    const { browserContextId } = await cdp.send('Target.createBrowserContext', { proxyServer: origin });
    probe = await proveInstruments(cdp, browserContextId, origin, proxied);
    result = args.leg === 'page'
        ? await pageLeg(args, cdp, browserContextId, origin, root)
        : await studioLeg(args, cdp, browserContextId, origin);
} catch (error) {
    failures.push(String(error?.message || error));
} finally {
    // The browser, the servers and the profile go whatever happened above; the report comes after.
    cdp?.close();
    if (chrome) await stopChrome(chrome.child);
    for (const listener of [server, sink.server]) {
        listener.closeAllConnections();
        await new Promise((closed) => listener.close(closed));
    }
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
}
// The probe is the one request both instruments were meant to see; it is not the page's.
check(probe !== null, 'the instruments were not shown to count: no probe was made');
const away = cdp ? offOrigin(cdp.requests, origin).filter((url) => url !== probe?.url) : [];
const reached = proxied.filter((target) => target !== probe?.url);
check(away.length === 0, `requests to another origin were seen: ${JSON.stringify(away.slice(0, 8))}`);
check(reached.length === 0, `the page's browser context asked for an address that is not loopback: ${JSON.stringify(reached.slice(0, 8))}`);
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
    requests_refused_at_the_proxy: reached.length,
    proxy_request_targets: [...new Set(reached)].slice(0, 20),
    instrument_probe: probe ? { seen_at_the_proxy: probe.seen_at_the_proxy, seen_in_the_request_log: probe.seen_in_the_request_log } : null,
    browser_own_requests_refused: sink.asked.length,
    browser_own_request_hosts: [...new Set(sink.asked.map(hostOf))].slice(0, 20),
    page_errors: cdp?.pageErrors.slice(0, 10) ?? [],
};
if (args.out) {
    try {
        writeFileSync(args.out, `${JSON.stringify(report, null, 2)}\n`);
    } catch (error) {
        report.verdict = 'fail';
        report.failures.push(`the report could not be written to ${args.out}: ${error.message}`);
    }
}
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exit(report.failures.length === 0 ? 0 : 1);
