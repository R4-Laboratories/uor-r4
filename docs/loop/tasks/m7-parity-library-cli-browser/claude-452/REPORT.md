# Report: release of the answering reader's artifact and its entry in the Studio (`claude-452`)

Lab: claude. Item: [m7-parity-library-cli-browser](../../../../roadmap/items/m7-parity-library-cli-browser.md). References #94 and #31. Order: [ORDER.md](ORDER.md). Model card as uploaded: [MODEL-CARD.md](MODEL-CARD.md).

Every claim below is [claude]'s. Counts are exact. A check that did not run is written `NOT_RUN`.

The owner's release, in the [claude] chat on 30 November 2026 at about 00:15 UTC. [claude] asked: "Do I have your words to host the reader's carrier publicly and publish the Studio with it — yes, release it, or not yet?" The owner's answer: "Yes, release it".

## What did not work

1. **The publish and the live check are not in this report.** The publisher needs a clean checkout of merged `main`, so the public Studio is published after this pull request merges. Until then the public Studio lists two Qwen3 packs and not the reader. ORDER's third Done-Check line is open at the merge. The publish result, the new `gh-pages` head, the rollback command and the live check go on pull request 237 as a comment and on the bench as a line.
2. **The model card had four errors before upload.** The draft gave the reader in this file the `m2-fresh256b` count of 124 of 128; that count belongs to a sibling reader file whose SHA-256 begins `9db7e834`. It gave the header as 256 bytes in the wrong order, where the file has an 8-byte magic, an 8-byte length and a 240-byte JSON header. It called the reader the project's first model that answers a question, with no record behind the claim. It swapped the 254 and the 36 of the two chat modes. A fresh reader and [claude]'s own check against the records found these. A second fresh reader found two more wordings: an overlap between training values and fresh panels stated as impossible where the record gives an estimate, and CPU and GPU steps worded unevenly. All were corrected before anything was uploaded. No third reader read the final card.
3. **The first fresh reader ran out of context** after checking 2 of 7 records, and its one high finding was a misreading. A second reader, given exact line ranges, finished.
4. **The Hugging Face repository holds a fifth file.** Hugging Face created `.gitattributes` when the repository was created. ORDER's stop list names four files. This unit did not upload the fifth and left it in place.
5. **No service worker controlled the page in the no-mirror browser check.** A plain static file server gave the built Studio to the laptop browser, and the service worker's registration did not complete there (console: "An unknown error occurred when fetching the script"). A probe on that page found `/sw.js` answering 200 and no worker in control, and the console has a second error, a 404. The probe itself asked for `service-worker.js` and got a 404, so that second error may be the probe's own request and not the page's. The cause of the failed registration was not found. So the public download was not tested with the service worker in control. By reading, the service worker passes a shell page's request to another origin straight to the network (`sw.template.js`, lines 240 to 242); that is a reading, not a measurement. The headless-Chrome Studio legs do run with the service worker active, and they read a mirror.
6. **The browser did not show the byte counts or hashes of the public download.** Resource timing reports 0 bytes for a response from another origin. That the bytes were checked in the browser rests on the runtime's own check, which refuses a file whose SHA-256 differs, and on the entry test. The hashes of the public files were measured by an anonymous `curl` download. This check also left no saved report: what is written here about it was copied by [claude] from the browser tool's output. The page, parity, Studio-8 and Studio-512 reports named in the checks list are files on Wick.
7. **The download starts with no consent question.** `ensureModelLoaded` and `generate` allow a download from another origin by default, and the Studio's three callers pass no override. The first message to the reader therefore downloads the tokenizer's 265,393 bytes and then the artifact's 122,111,038 without asking, as the Qwen3 packs do. The entry test covers the refusal for a caller that turns the default off; no Studio caller does. This unit did not change it.
8. **The whole Studio test folder fails 83 tests on Wick, with and without this change.** With the two changed files at their `origin/main` bytes: 507 tests, 424 pass, 83 fail. At this unit's bytes: 509 tests, 426 pass, 83 fail. The two lists of failing names are the same 83. The log at this unit's bytes has 54 errors for a missing file; 30 of them name `web/studio/foundry/.github/workflows/studio.yml`, which `origin/main` does not hold either. The Wick copy holds part of the repository, so files outside the copy account for some of the rest; they were not separated.
9. **Two Wick build starts failed** on path dependencies the source copy lacked: `third_party`, then `docs/labs/m1-d11-artifact-scorer/instrument`. Both were copied in and the third start built.
10. **The sources on Wick are a copy, not a checkout.** `git archive` of commit `78d6df2e84c7057d6f1e5fb057f14055fa0db397` for `crates`, `web`, `scripts`, `xtask`, `tools` and the manifests; the two folders of item 9 at `641a03740a54e2bff15ce87ec9492c79c713ce73`; and the two changed Studio files copied in at the bytes commit `9927986fc65498c058f909dc37e053d3b054ec3b` holds (SHA-256 beginning `03d103d3` and `c90b51a1`, equal on both machines). `web/README.md` there has the older text; it is not part of the built Studio.
11. **One conversation, not a panel, in the no-mirror check.** It sent three turns once.
12. **`NOT_RUN` in this unit.** `verify_foundry_studio.mjs` and the WebAssembly instruction audit on this build: the publisher runs both before it pushes, and this build's bundle has the SHA-256 that `claude-450` audited. Any browser but Chrome 156 on macOS and headless Chrome 157 on Linux. A phone. The registered M7 bar `m7-parity-prompts-v1`. An instruction count of the reply path, as in item 9 of the `claude-450` report.
13. **Slips while running.** Wick's `src` and `target` were removed minutes before the release was approved, which cost a rebuild. A detached build kept its `ssh` attached. A `cd` into the scratchpad reset the shell's folder once. An unquoted glob aborted two searches. The preview tool looked for its launch file in the main checkout, so the static server ran as a background command and was stopped by its process id. None changed a result.
14. **The reader answered a statement nobody asked about.** In the no-mirror conversation the second told statement, "I currently live in violet hillside.", got the reply "Your job is azure orchard.". On the 512 conversations of the built Studio, 512 of 1,024 told turns got an answer in place of the no-question notice. The model card says so under "What it does not do". This unit did not change it.
15. **The artifact's bytes come from a second host.** `huggingface.co` answers the artifact's address with a redirect to `us.aws.cdn.hf.co`. The runtime's consent record and its provenance name `huggingface.co`. The SHA-256 check is what ties the bytes to the entry.
16. **The guard for an entry with no source has no test now.** The shipped entry always has a source, so that branch cannot be reached through it, and the case that covered it is one of the two that were replaced.
17. **Two fresh readers read head `38a69a47c6dba66a6060fc3ba0bfd6fd81b987cd`.** The reader of the code approved, with 3 low findings and one note: items 15 and 16 are two of them and are left; the date in the runtime's comment is the UTC date and was left; the note asked for an anonymous download from the pinned address, which had been made. The reader of the records asked for changes, with 3 medium and 6 low findings, all in wording: a releases row that said the Studio reads the file before the public page is published, item 14 missing from this section, and no word that the no-mirror check left no saved report, then six smaller ones. All nine are corrected in the commit after that head.

## What changed

In the repository:

- `web/studio/foundry/studio/shell/uor-r4-runtime.mjs`: the reader entry's `artifact_url` and `tokenizer_url`, `null` before, now name the two public files. Both are built from one constant that holds the repository and one full commit hash, so a later commit there cannot change the bytes fetched. A same-origin or loopback mirror is still read in place of them when one is set. The entry stays `primary: false`. The message of the guard for an entry with no source was reworded.
- `web/studio/foundry/studio/tools/reader_model_entry.test.mjs`: two cases replaced by four, 15 tests in the file. The catalog lists the reader with both addresses pinned to one 40-character revision and fetches nothing. A mirror on this origin or on loopback is read in place of the public address, and a mirror elsewhere is never read. Without consent, a caller that turns the default off is refused by name before a byte is fetched. With no mirror the tokenizer and then the artifact are fetched from the public address, and nothing else from there.
- `web/README.md`: the reader is public; the Studio reads it from the pinned commit; the Chrome check of the Studio uses a mirror and does not test the public address.
- `docs/products/releases-and-artifacts.md`: one row for the new repository and one clause that points here.
- `docs/research/notebook/m4-serving.md`: one row.
- This folder: `ORDER.md`, `MODEL-CARD.md`, this report.

No Rust file changed. The `crates` tree at this branch is `origin/main`'s, `f1c4bd4f5023630551f5fe88b7a4d3f9dd7b67d4`, at `origin/main` `b78ef180fcd48ce53d16973105eec0d85b262491`.

Outside the repository: the public Hugging Face model repository [`caseyallard/uor-r4-m2-question-reader`](https://huggingface.co/caseyallard/uor-r4-m2-question-reader), MIT, created by this unit, at commit `ebe9540694a3297fb8a21de410d5b31925b21f05`. No artifact byte was changed and nothing was trained.

## Measurements

**The public files**, downloaded with no login from `https://huggingface.co/caseyallard/uor-r4-m2-question-reader/resolve/ebe9540694a3297fb8a21de410d5b31925b21f05/`:

| File | Bytes | SHA-256 | Against the record |
|---|---:|---|---|
| `m2-question-reader.d11` | 122,111,038 | `604fcd03da9aa400a28756037e11fc5dce7bc95400ccac5c68a733c8d1a7e4dd` | Equal to the carrier of `claude-450` |
| `tokenizer-seed-1.json` | 265,393 | `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377` | Equal to the tokenizer of `claude-450` |
| `README.md` | 9,149 | `1b2d74fd01f5d02ba0de49f42363e4734bcd3111d0e4b8d00d0eb72a828c4244` | Equal to `MODEL-CARD.md` at commit `641a03740a54e2bff15ce87ec9492c79c713ce73` |
| `SHA256SUMS` | 253 | `05faaec6a744bc62e97ec5b889f04329e67d622436f11776442ae37442a08aad` | `shasum -c` passes on the three files above |

The repository's public record, read with no login, says it is not private and not gated, with licence `mit`, at that commit. It lists five files: the four above and `.gitattributes` (item 4).

**Cross-origin headers**, asked with `Origin: https://r4-laboratories.github.io`:

| File | Hop | Status | `access-control-allow-origin` |
|---|---|---|---|
| Tokenizer | `huggingface.co` | 307 | the asking origin |
| Tokenizer | `huggingface.co`, cache path | 200 | the asking origin |
| Artifact | `huggingface.co` | 302 | the asking origin |
| Artifact | `us.aws.cdn.hf.co` | 200 | `*` |

**Build on Wick** (x86_64 Linux, CPU only):

| Output | Value | Against `claude-450` |
|---|---|---|
| `web/studio/pkg/uor_r4_integer_bg.wasm` | SHA-256 `9b49f92cf8cb4a30535c2261fc5615d74da5c76d6401910786c7e5add9d309e0` | Equal |
| `question-reader-d11` | SHA-256 `dd4fdf488e8b96880287d95c7f023537f34386f4af5d4a485dba68f2aa9fc8c5` | Equal |
| Built Studio | 488 files | Equal count |

**The entry test**, `reader_model_entry.test.mjs`:

| Where | Entry | Tests | Pass | Fail |
|---|---|---:|---:|---:|
| Laptop, Node 26.4.0 | At head `38a69a47c6dba66a6060fc3ba0bfd6fd81b987cd` | 15 | 15 | 0 |
| Laptop, Node 26.4.0 | The same head with the runtime's change set aside as a patch, then restored | 15 | 11 | 4 |
| Wick, Node 22.23.4 | The same code bytes | 15 | 15 | 0 |

The four that fail with the change set aside are the four new cases. The set-aside run was made on the laptop only.

**The `claude-450` checks on this build**, on the 512 rows of `m2-reply512` at a limit of 48, artifact read from a local copy:

| Check | Result |
|---|---|
| Parity page, headless Chrome 157 | 512 of 512 replies equal to the reference; 6,664 ids; stream SHA-256 `4554ffd949cfa82a4026619701d3f64e36b615f0aca5d05b383408d7ffe2a1f6`; 0 requests to another origin in 17 |
| Four hosts (command line, engine under Node, Studio worker under Node, that Chrome report) | Verdict `equal`, no failures, every host 6,664 ids with that stream hash |
| Live chat under Node, chat mode | Last reply equal to the reference on 512 of 512; the same question asked again, 254 of 512 |
| Live chat under Node, raw mode | 36 of 512 and 36 of 512 |
| Built Studio Home Chat, 8 conversations | 8 of 8 end in the reference reply; 0 requests to another origin in 617; service worker activated |
| Built Studio Home Chat, 512 conversations | 512 of 512 end in the reference reply; 512 of 1,024 told turns shown the no-question notice; 0 requests to another origin in 617; service worker activated |
| Models the built Studio lists | `uor-r4:qwen3-0.6b` (default), `uor-r4:qwen3-1.7b`, `uor-r4:m2-question-reader` |

Both Studio legs read the two files from a loopback mirror, so their zero says nothing about the public address.

**The public address in a real browser, no mirror.** The Wick-built Studio, served from a laptop folder at `http://127.0.0.1:4452/`, in Chrome 156.0.8078.100 on macOS (the Claude desktop app's browser pane). No mirror was set by address, by global or in storage.

| Step | Seen |
|---|---|
| Open the model list | Three models, the reader among them |
| Choose the reader | No request to `huggingface.co` |
| Send the first message | Two requests to `huggingface.co` at the pinned commit: `tokenizer-seed-1.json` first, status 200, 283 ms; then `m2-question-reader.d11`, status 200, 4,294 ms |
| "My current job is azure orchard." | The no-question notice |
| "I currently live in violet hillside." | "Your job is azure orchard." |
| "What is my current job?" | "Your job is azure orchard." |

The three replies are the three of the model card's recorded example, and the last is the reference reply of that panel row. The second turn is a told statement, and its reply is an answer nobody asked for (item 14). This check left no saved report (item 6).

## Checks run at the head

Code bytes as in commit `9927986fc65498c058f909dc37e053d3b054ec3b`; later commits of this branch change documents only.

- `node --test web/studio/foundry/studio/tools/reader_model_entry.test.mjs`: 15 of 15 on the laptop at `38a69a47c6dba66a6060fc3ba0bfd6fd81b987cd` and 15 of 15 on Wick at the same code bytes. On the laptop, with the runtime's change set aside as a patch and then restored, 11 of 15.
- `node --test` on every test file of `web/studio/foundry/studio/tools` on Wick: 509 tests, 426 pass, 83 fail; with the two changed files at `origin/main`, 507, 424 and 83, the same 83 names (item 8).
- `web/studio/build_foundry_studio.sh` and `cargo build --release --locked -p uor-r4-integer --features reader-serving --bin question-reader-d11` on Wick: both exit 0.
- `node web/studio/verify_reader_browser.mjs page`: exit 0, verdict `pass`. Report SHA-256 `e91dda9fd7ac3caa664d59b443acc2a97957bc4ba933c415dbeca86212d7d201`.
- `node web/studio/verify_reader_parity.mjs` with `--expect 4554ffd949cfa82a4026619701d3f64e36b615f0aca5d05b383408d7ffe2a1f6`: exit 0, verdict `equal`. Report SHA-256 `6f52b100ac46c835f7aca38c4283418b57f9784a4db766abd9d5df5203dd5de3`.
- `node web/studio/verify_reader_browser.mjs studio --rows 8`: exit 0. Report SHA-256 `c981e35a6f6556ba890927b04a4279cf5e52cb8f842caea6778f7b22ffeb972e`.
- `node web/studio/verify_reader_browser.mjs studio --rows 512`: exit 0. Report SHA-256 `81c03698791252c56a131435dc6765151c80d1439c5b52aede83a7adb293f600`.
- `node web/studio/verify_studio_worker.mjs`: exit 0, "ALL STUDIO WORKER CHECKS PASSED".
- Anonymous download of the four public files, `shasum -a 256` and `shasum -c SHA256SUMS`: equal and OK.
- The four check reports are on Wick under `~/work/claude/c452` and are not in the repository.
- `verify_foundry_studio.mjs` and `scripts/audit_zero_matmul_wasm.py`: `NOT_RUN` here (item 12).

## Skills used

None beyond the loop's own steps. No model state, training or artifact byte changed, so the native-space cycle had nothing to apply to.

## Still open

- **Publish and live check.** After the merge: a dry run of `scripts/studio/build-and-publish.sh` from clean `main`, its staged tree compared with the live one, the push, and one panel conversation on the live page. Recorded on pull request 237 (item 1).
- **A consent question before the 122 MB download** (item 7). It would change how the Qwen3 packs load as well, so it is its own unit.
- **The public download with the service worker in control**, which the live check is the first to exercise (item 5).
- **A second fresh panel in other wording, changed facts, another lab's check and other browsers**: all as the model card's "What it does not do" lists them. None was moved by this unit.
- **Instruction count of the reply path** and **the registered M7 protocol**: as in the `claude-450` report.
- **CI.** No job builds the Studio or runs the web checks.

## Plain summary

The model that answers told-fact questions is now public. Its file and its tokenizer are in a Hugging Face repository with a model card that says what was measured, on which file, and what the model does not do. A download with no login returns the recorded bytes. Two other addresses were tried and may read them: the project's public site, asked by header, and a local page in a browser.

The Studio's entry for this model now names those two public files by one fixed commit. In a real browser with no local copy set, the built Studio fetched the tokenizer and then the model from Hugging Face on the first message, and the three-turn test conversation ended in the expected answer. Its second turn was a statement, and the model answered it with a fact nobody had asked for; the model card says it does this on half of such turns. The earlier checks give the same reply ids as before on this build.

The public Studio page does not show the model yet. It is published from merged `main`, which is the step after this pull request. The M7 headline stays 0 and M2 is not closed.
