# Report: the answering model in the browser Studio, with CLI-against-browser reply parity (`claude-450`)

Lab: claude. Item: [m7-parity-library-cli-browser](../../../../roadmap/items/m7-parity-library-cli-browser.md). References #94 and #31. Order: [ORDER.md](ORDER.md). Native-space items: [NATIVE-SPACE.md](NATIVE-SPACE.md).

Every claim below is [claude]'s. Counts are exact. A check that did not run is written `NOT_RUN`.

## What did not work

1. **The M7 headline stays `0`.** The unit's gate was reply parity on the reader carrier over `m2-reply512`, and that gate is met. The registered M7 bar is a different protocol on a different artifact: `m7-parity-prompts-v1`, eight prompts, 48 tokens, a fresh-process save and restore, on the accepted `UORLUT01` file. It was `NOT_RUN` here and the item's accepted-model count stays `0/8`. No decision card was written, because no bar, status, scope or stop rule changed.
2. **The published Studio does not list the reader.** The carrier has no public address. The Studio lists the entry only when a same-origin or loopback folder serves the two files. Hosting the carrier in public is a model release and needs the owner's words (ORDER, stop list). Nothing was uploaded and the Studio was not published.
3. **No host test of the reply export.** ORDER step 3 and the second Done-Check line asked for `cargo test` cases of `wasm_discrete_reply`. `wasm_serve` compiles only for `wasm32`, so a native test of the export could not be compiled, and commit `46d27a38483b72dcb12900aa3abdc6d2a5492f68` removed it. The export is exercised by the Node and Chrome runs (512 rows and six controls), not by `cargo test`.
4. **The reader is not a conversational model.** Fed its own earlier replies as history, it answers `36` of `512` rows. The Studio's chat path therefore writes every earlier turn with an empty reply, which is the shape of the TRAIN conversations. That rule is a serving choice, not something the reader learned.
5. **Told turns get wrong output in a live chat.** With the chat rule, each row's two told statements were sent as their own turns: `1,024` told turns. On `512` the reader holds no form and the Studio shows a notice. On the other `512` (each row's second statement) it answers a question nobody asked, for example "Your job is azure orchard." after "I currently live in violet hillside." This was seen in the built Studio in Chrome too.
6. **The same question asked a second time: `254` of `512`.** Measured through the worker under Node in chat mode. In raw mode it is `36` of `512`.
7. **`form_held` does not tell a statement from a question.** It is false on a row's first told turn and true on its second told turn and on every asked turn. The first history rule built on it was wrong: it gave `0` of `512` and then `146` of `512` before the TRAIN-format rule replaced it.
8. **The export computes each reply twice.** `wasm_discrete_reply` calls `question_reply` and then `Asked::reply` again to get the flag, and refuses if the two differ. The ids are the first call's.
9. **The reply path has no instruction count.** `scripts/audit_zero_matmul_wasm.py` passes `7` of `7` on the bundle, and all seven are stack symbols. It does not name `replyDiscrete`, and a symbol it names but cannot find fails the audit, so adding the row would fail every bundle built without `reader-serving`. That script is outside this unit's scope. The reader's reply path has the source read below and `NOT_RUN` for instruction classes, and the Studio shows no `float_ops` or `dense_matmul_ops` figure for the reader.
10. **One browser on one machine.** Headless Chrome 157.0.8103.38 on Linux x86_64 (Wick). No visible window, no macOS, no Safari, no Firefox, no phone.
11. **The bundle changed during the unit.** The first Node runs used a bundle built by hand, SHA-256 beginning `f07209ea`. The Studio build script produces a different file. Every number in this report is from the build-script bundle, `f59c5d56dd544a600cbaf5a07fc16e62f2f921c80f3d19bf87117150d6f56000`.
12. **The Studio unit test does not load the real artifact.** Its worker is a stand-in, and its two positive loads check the SHA-256 of the test's own tokenizer bytes, because the listed tokenizer is not in the repository. The real load is covered only by the Chrome runs.
13. **Nothing here runs in CI.** No workflow builds the Studio or runs its Node tests. On Wick two of the seven Studio test files each have one failing test, both for a file that is not in the repository at `origin/main` either: `web/studio/foundry/.github/workflows/studio.yml`.
14. **48 host tests fail on Wick, none in code this unit changed.** `cargo test` on the integer crate fails 48 tests in 12 targets there, the same 48 with and without the reader feature. 46 report a missing file: bundles read by an absolute laptop path, and fixtures outside the part of the tree copied to Wick. 2 fail a disassembly check of the stack's step on that x86_64 host. The two Rust files this unit changed compile only for `wasm32`, so no native test compiles a changed line. The same tests were not run at `origin/main` on Wick for comparison, and the first run stopped at the first failing target and had to be repeated with `--no-fail-fast`.
15. **Tokens per second is not a throughput claim.** The engine-only figure in Chrome covers `6,664` ids in `0.0326` s. A reply is at most 48 table reads, and the span is too short to carry a rate.
16. **Loading Qwen3 after the reader drops the reader first.** The reader's worker is released before the Qwen3 load is known to succeed, so a failed Qwen3 load leaves no model loaded. The raw reader mode is not offered in the Studio.
17. **Slips while running.** The first Chrome wait accepted the page's opening title and read an empty report. A detached build kept its `ssh` attached. One `rsync` listing was cut short by `head`. `wasm-pack` was not on the non-interactive `PATH` on Wick. Each was fixed and re-run; none changed a result.

## What changed

Eight commits on `claude/450-studio-answering-model` before this report, the last `6eb04c80e1187861a710fe6043dc21d8c1eb8ddb`.

- **Engine.** `crates/uor-r4-integer/src/wasm_serve.rs`: `wasm_discrete_reply` behind `reader-serving`; `wasm_discrete_info` reports the reader's SHA-256. `wasm_bindgen_exports.rs`: the `replyDiscrete` export. `web/studio/build_serve_wasm.sh` and `verify_studio_worker.mjs` build the bundle with `reader-serving`.
- **Worker.** `web/studio/assets/js/uor_model_worker.js`: it admits the carrier's schema; a `reply` action takes ids and returns ids; on a reader-carrying artifact `generate` builds the `User:` / `Assistant:` prompt with empty earlier replies, returns an empty reply with `stoppedBy: 'no-question'` when no form is held, and keeps the ladder's continuation as `fallbackText`. `reader_mode: 'raw'` and a prompt given as ids keep the engine's raw behaviour.
- **Parity gate.** `web/studio/verify_reader_parity.mjs` runs the command line, the engine under Node and the worker under Node, takes a browser report, and fails on any differing id. `web/studio/reader_parity.html` with `assets/js/reader_parity_page.js` is the browser page. `web/studio/verify_reader_browser.mjs` serves the page or the built Studio on a loopback port, drives headless Chrome over the DevTools protocol and counts the requests that leave the origin.
- **Studio.** `foundry/studio/shell/uor-r4-runtime.mjs`: one entry, `uor-r4:m2-question-reader`, listed only with a same-origin or loopback mirror; the load checks the tokenizer's hash before fetching the artifact, the artifact's length and hash, and the reader, parent and tokenizer the engine reports; replies go through the worker. `chat-model-route.mjs` admits the name. `r4-agent-loop.mjs` gives the reader the bare user sentence, with no grounding text, system prompt or tool round. `tools/reader_model_entry.test.mjs` holds ten tests. The two Qwen3 entries are unchanged and Qwen3 stays the default.
- **Records.** This report, [NATIVE-SPACE.md](NATIVE-SPACE.md), one row in `docs/research/notebook/m4-serving.md`, one dated paragraph in the roadmap item, and a section in `web/README.md`.

No artifact byte changed. Nothing was trained. No model file is committed. `dev-test.*` was not opened.

## Measurements

Inputs, all on Wick:

| File | SHA-256 | Bytes |
|---|---|---|
| Carrier | `604fcd03da9aa400a28756037e11fc5dce7bc95400ccac5c68a733c8d1a7e4dd` | 122,111,038 |
| Reader file | `44574adb84fd0c4cd30e8c182cf0f835b5d0348618b6b248b23c2c5742972c3c` | 35,574,650 |
| Parent, M1 seed-1 | `04652a3de8e966a23539b04fbd77c7d9872d9f13a541fcb224d48e766e2c147d` | 86,536,132 |
| Tokenizer | `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377` | 265,393 |
| Panel `m2-reply512` | `40e12f873873313bf3fe3bfb2bd25dade49a9040ed8ae11e481b61e7ec297f2e` | 512 rows |
| WASM bundle | `f59c5d56dd544a600cbaf5a07fc16e62f2f921c80f3d19bf87117150d6f56000` | built at `5ff6496c2b3eb9bb370b248fbf26fb7e886a2c4f` |
| Worker script | `44273c803e75b5c41223d5ca7e8e6facc12304f959f4c73c99595ea239e74eec` | |
| Command-line binary | `a3037880935ab99a5151ae3fac8f02e80ca53dc720dadbe369986c8bb729c3f7` | |

The rebuilt carrier's hash is the one in the claude-443 decision card.

**Reply parity, limit 48, 512 rows.** The stream hashed is, for each row, the reply length as a little-endian `u64` and then each id as a little-endian `u32`.

| Host | Rows equal to the reference | Reply ids | SHA-256 of the stream |
|---|---|---|---|
| Command line, x86_64 Linux | 512 of 512 | 6,664 | `4554ffd949cfa82a4026619701d3f64e36b615f0aca5d05b383408d7ffe2a1f6` |
| Engine under Node | 512 of 512 | 6,664 | the same |
| Studio worker under Node, by ids | 512 of 512 | 6,664 | the same |
| Studio worker under Node, by chat messages | 512 of 512; prompt ids equal to the panel's on 512 of 512 | 6,664 | the same |
| Headless Chrome 157, parity page | 512 of 512 | 6,664 | the same |

The command line's served-words hash is `440d7cd0df34c1553fc72dab09030f88a1275f4a94d007f45200f121a46923de`, the value claude-443 recorded for this reader.

**Controls**, each refused as expected: one changed reader byte; one changed parent byte; a reply asked of the parent alone, by the engine and by the worker; generation asked of the parent alone; a prompt id past the vocabulary. A limit of two gives a prefix of the limit-48 reply.

**Live chat through the worker under Node**, 512 rows, each row's turns sent one at a time:

| Mode | Last reply equal to the reference | Told turns with no form | Same question asked again |
|---|---|---|---|
| Chat (earlier replies written empty) | 512 of 512 | 512 of 1,024 | 254 of 512 |
| Raw (earlier replies fed back) | 36 of 512 | 512 of 1,024 | 36 of 512 |

**Headless Chrome, parity page.** Artifact load 1.649 s. The 512 rows took 0.229 s of wall time with worker round trips and 0.0326 s inside the engine. 9 requests, 0 to another origin, 0 page errors.

**Headless Chrome, the built Foundry Studio (488 files), Home Chat.** Models listed: `uor-r4:qwen3-0.6b`, `uor-r4:qwen3-1.7b`, `uor-r4:m2-question-reader`; the default is still `uor-r4:qwen3-0.6b`. The reader loaded 122,111,038 bytes in 1.807 s with its hash verified. 512 of 512 conversations ended in the reference reply. 1,536 user turns were sent, mean 10 ms a send. 613 requests, 0 to another origin, 0 page errors.

**Source read against §3.3**, at `6eb04c80e1187861a710fe6043dc21d8c1eb8ddb`, of `crates/uor-r4-discrete/src/conjunction.rs` before its test module and of `conjunction/{told,saved,route,kin,trunk_key,bind}.rs`:

- No `f32` or `f64` token in those files, in `wasm_serve.rs`, in `wasm_bindgen_exports.rs` or in `question-reader-d11.rs`.
- Every product of two values is one of four kinds: a prime-pair address (`primes[a] * primes[b]`), a cross-multiplied comparison of two ratios, index arithmetic (`frame * kept + turn`), or a shift amount.
- The octonion `product` in `bind.rs` is called when a bind table is built from a codebook and by a census. At load the table's words are read from the file and checked. A reply calls `BindTable::address`, which is a table read.
- No sum over products of two vectors and no row-by-column loop was found. This is a reading by the author, not a measurement.

## Checks run at the head

Run on Wick unless stated. The Rust and JavaScript sources at this report's head are those of `6eb04c80e1187861a710fe6043dc21d8c1eb8ddb`; the commits after it change documents only.

- `verify_reader_parity.mjs` with the Chrome report: verdict `equal`, no failure, exit 0.
- `verify_reader_browser.mjs page`: pass. `verify_reader_browser.mjs studio --rows 8`: pass, 8 of 8. `--rows 512`: pass, 512 of 512.
- `build_foundry_studio.sh` at `5ff6496c2b3eb9bb370b248fbf26fb7e886a2c4f`: exit 0, 488 files.
- `node --test` on seven Studio test files: 49 tests, 47 pass, 2 fail (item 13). `reader_model_entry.test.mjs`: 10 of 10. With the runtime and loop changes set aside, 9 of those 10 fail.
- `cargo test --no-fail-fast -p uor-r4-integer --features reader-serving`: 85 test targets, 1,026 passed, 48 failed, 10 ignored. With `--features serving-wasm` and no reader: 84 targets, 1,024 passed, 48 failed, 10 ignored. The 48 failing tests have the same names in both runs and sit in 12 targets (item 14). The second Done-Check line, "host tests pass", is therefore not shown on Wick; CI runs the crate's tests on a full checkout.
- `cargo test -p uor-r4-reader-runtime`: 105 passed, 0 failed.
- `cargo check -p uor-r4-integer --target wasm32-unknown-unknown --features reader-serving --lib`: exit 0.
- `scripts/audit_zero_matmul_wasm.py --serving --call-graph` on the bundle: 7 of 7 pass, float 0 and unclassified 0 on each; `step` counts 152 integer multiplies and 24 integer divides, which D80 and D81 allow. `replyDiscrete`: `NOT_RUN` (item 9).
- `node --check` on the three new scripts: exit 0.

## Skills used

`.agents/skills/native-space-cycle/SKILL.md`, for the five items in [NATIVE-SPACE.md](NATIVE-SPACE.md). None beyond that and the loop's own steps.

## Still open

- **Release.** The owner's words on hosting the carrier and its tokenizer in public. With them, the entry's two addresses are set and the Studio is published from clean `main`.
- **Instruction count of the reply path.** A row for `replyDiscrete` in the WASM audit, selected by its own flag so that bundles built without the reader still pass.
- **The registered M7 protocol.** Untouched by this unit: it still needs the accepted `UORLUT01` artifact.
- **A reader that keeps told turns.** A later development reader, SHA-256 beginning `5aa32190`, is not what this unit serves. Whether it removes items 5 and 6 is unmeasured.
- **Other browsers and machines**, and a visible window.
- **CI.** No job builds the Studio or runs the web checks; six host tests read laptop paths; `studio.yml` is missing from the Foundry folder.

## Plain summary

The model that answers questions now runs in the browser Studio. On 512 test conversations the browser gives exactly the reply the command line gives, token for token, and the built Studio's chat ends all 512 in the expected answer without contacting any other site. It answers the kind of question it was trained on and nothing else: a second statement gets an answer nobody asked for, and a repeated question is right about half the time. It is not on the public Studio, because putting the model file online is a release that waits for the owner. The M7 milestone count does not move.
