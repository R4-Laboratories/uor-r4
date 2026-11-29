# Foundry Web Studio (`web/studio`) — UOR-R4 + RV64IMAC MVM

The [public Studio](https://r4-laboratories.github.io/uor-r4/studio/) hosts the `R4-Laboratories/foundry` browser Studio GUI (`web/studio/foundry/`, imported from upstream commit `ea917b8d92974c3d78ebd213eaa1c21fd47666bf`), powered by:

1. **Built-in browser chat models.** [codex] The public Studio catalog offers Qwen3-0.6B by default and Qwen3-1.7B as an option. The runtime loads their SHA-pinned `UORR4V13` packs in the V13 Web Worker. D90 and D91 authorize these external models for Studio while the native UOR-R4 model develops toward M4. [Live catalog](https://r4-laboratories.github.io/uor-r4/studio/models.json) · [Runtime](foundry/studio/shell/uor-r4-runtime.mjs) · [Worker](foundry/studio/shell/uor-v13-worker.mjs) · [Decisions](../../docs/integration/DECISIONS.md)
   - [codex] The Model Picker also supports a custom AI API endpoint. The older `UORLUT01` loader remains available for compatibility tests. Native `UORBFY04` checkpoints currently run in Chrome through a separately built Rust/WASI research client. Loading one through the Studio selector requires a native runtime integration. [Selector checks](verify_studio_worker.mjs) · [Compatibility worker](assets/js/uor_model_worker.js) · [Native browser replay](../../docs/loop/tasks/end-to-end-integration/codex-4411/browser/README.md)
2. **RV64IMAC MVM Micro-Linux Interactive Terminal (`crates/uor-r4-mvm`, `--features wasm`)** via [`mvm-worker.mjs`](foundry/studio/shell/mvm-worker.mjs) and [`mvm-host.mjs`](foundry/studio/shell/mvm-host.mjs):
   - Boots `WasmMvmSandbox` inside a dedicated Web Worker with persistent Copy-on-Write filesystem snapshots stored in OPFS (IndexedDB fallback), wired to Foundry's **Terminal** tab (`PreviewToolbar` / `PreviewPanel` / `TerminalPanel`) and `/mvm` + `<tool_call>`/`<tool_response>` harness in [`r4-agent-loop.mjs`](foundry/studio/shell/r4-agent-loop.mjs).
3. **Locked Upstream Assets & Zero Committed Binaries:**
   - Only text Foundry sources are committed under `web/studio/foundry/`. The 51 upstream locked assets (fonts, backdrops, wallpapers, `kernel.holo`, Lean kernel, `holospaces_web.js` + `holospaces_web_bg.wasm`) are pinned by SHA-256 in [`foundry-assets.lock.json`](foundry-assets.lock.json) and fetched on build by [`fetch-foundry-assets.mjs`](../../scripts/studio/fetch-foundry-assets.mjs).
   - Retired Preact/desktop-scaffold frontend files from the previous `web/studio/` UI are preserved byte-identical under [`archive/web-studio-preact-2026-11/`](../../archive/web-studio-preact-2026-11/README.md). The Tauri desktop client (`src-tauri/`) stays paused while the Foundry web workbench is stabilized.

## Build, Verify, and Publish

```sh
# Build UOR-R4 WASM, MVM WASM, Foundry core.wasm, Vite renderer, host bundle & dist/
bash web/studio/build_foundry_studio.sh

# Run worker traps and real headless Chrome CDP E2E tests
node web/studio/verify_studio_worker.mjs
node web/studio/verify_foundry_studio.mjs web/studio/dist

# Dry-run or publish to gh-pages /studio/ (from clean main after review)
bash scripts/studio/build-and-publish.sh --target gh-pages --trained-manifest scripts/studio/public-m1.json
```

## The frame host

The Studio bundles its Prism frame (`foundry/frame/`) but fetches the frame's nine built-in backdrop photos from the canonical frame host, `https://r4-laboratories.github.io/template/frame/` ([`appearance.js`](foundry/studio/shell/appearance.js), [`panels.mjs`](foundry/frame/panels.mjs)). That host is the `R4-Laboratories/template` Pages site; until 28 Nov 2026 it was `uor-foundation.github.io/template/frame/`. The template's own `main` stopped publishing the frame on 22 Nov 2026, so it is published from this vendored copy: fetch the locked backdrops, run `node web/studio/foundry/frame/publish.mjs <out> <uor-r4 commit>` with terser 5.51.2 (the version upstream Foundry pins), and serve `<out>` as `frame/` on the template's Pages site.

`FRAME_HOST` in `frame.mjs`, `panels.mjs` and `appearance.js`, and `PUBLISHED_HOST` in `publish.mjs` and `identity/dev.mjs`, must name the same URL: the publisher rebases the frame by finding that exact string.
