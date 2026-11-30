# Report: the trained Butterfly V4 model `c0` in the Studio, with reply parity against `uor-chat` (`claude-460`)

Lab: claude. Item: [m7-parity-library-cli-browser](../../../../roadmap/items/m7-parity-library-cli-browser.md). [ORDER](ORDER.md). No milestone or headline field moves.

**Result [claude]:** the Studio runs `v4k_d1024_l6_h8sk16_lookback0.uorbfy04` (sha256 `2167738513deb29b499f84ea00197b7c5153a1d6efa09e69c2594f48540a6b5a`) in the browser, and its replies equal `uor-chat --butterfly-v4`'s byte for byte, id for id and stop for stop on the `15` conversations of `claude-454`'s [side-by-side.txt](../../end-to-end-integration/claude-454/evidence/run2/talk/side-by-side.txt), on five hosts. A checkpoint or tokenizer with one byte changed is refused. The model still does not answer.

## What did not work

- **The model does not answer questions.** This unit changes no reply. It serves the file `claude-454` trained, which gave `0` of `256` told-fact replies. In the Studio it gives the same short stock replies: "What is the capital of France?" gets " The day after Sunday is Monday."; "My current job is azure orchard. What is my current job?" gets " I'm a helpful assistant that runs on your computer." Of the 15 conversations, 15 end by themselves (`eos`), and none answers its question. Typed into the local preview as a second turn after the France question, "What is 2 + 2?" got a loop of digits (" 4, 5, 5, 6, 6, 2, 5, 5, 5, 5, 1, 5, 5, 5, 5, 1,") cut at the 48-token cap. `uor-chat` on the same three turns gives the same text, whether or not the stored reply keeps its leading space. The listing says what the model does in its own words.
- **The public Studio does not list it.** The entry appears only where a same-origin or loopback mirror holds the two files (`?butterflyMirror=`). The `c0` file is on no public host, and this unit publishes nothing (ORDER stop list). Without a mirror, the built Studio lists the same three models as before (`verify_foundry_studio.mjs`, below). Listing it publicly needs the owner's yes and a public host for a `21,734,468`-byte file.
- **Five of the fifteen conversations were not typed into Home Chat.** `05-told-three-turns`, `a1-far-azure`, `a2-far-crimson` (5 turns each), `d1-far-volcano` and `d2-far-cats` (3 turns each) carry fixed assistant turns ("Okay.") that Home Chat cannot hold, because there the model writes every assistant turn. Those five were sent through `window.__uorR4.generate` in the built page with the exact messages: the same runtime call Home Chat makes, but not Home Chat. The ten one-turn conversations went through both, and Home Chat showed the same text. A typed two-turn conversation in the preview (above), where Home Chat feeds back the model's own reply, matched `uor-chat` on shown text; its ids were not compared.
- **Home Chat names the reply's author "UOR-R4 Foundry"**, not the model. The model chip under the input does name it.
- **An empty assistant turn stops the conversation.** The runtime sends the whole history, and the engine refuses a turn with no content, as `uor-chat` refuses the same messages file. A reply that is only `<|eos|>` would leave such a turn in Home Chat, and the next message there would get an error instead of a reply. None of the 15 replies is empty, and this case was not run in the page.
- **The browser is slower than the command line.** The Studio stepped `765.1` prompt and reply tokens per second in headless Chrome (single thread, WASM), and the engine under Node `800.4`, on an idle laptop; the run kept as evidence gave `697.6` and `756.6` while the publisher dry run was using the machine. `claude-454` measured `1,923` tok/s for `c0` in the native client on an M1 core. The two are counted the same way (one step per prompt or reply token), on different hosts and builds.
- **The zero-matmul WASM audit was not extended.** `scripts/audit_zero_matmul_wasm.py` checks a named list of serving symbols; the three new exports are not on it, and it was not run in this unit. The reply loop they call, `ButterflyV4Prepared::step_greedy`, is the one `uor-chat --butterfly-v4` already runs.

## What changed

- `crates/uor-r4-integer/src/butterfly_v4_chat.rs` (new): `ChatModel::load` binds the checkpoint and the tokenizer to their SHA-256 pins (size limits `128 MiB` and `16 MiB`, vocab `2..=4096`, BOS `0` and EOS `1` checked), `encode` builds the dialogue-protocol-2 prompt with `ordinary_p4::encode_discrete_messages_with_source` over `DialogueProtocol::literal_roles_v2`, `reply` decodes greedily with `step_greedy` to `<|eos|>`, `<|bos|>` or the cap (`1..=1024`), and `decode` is the tokenizer's own `decode_bytes`. This is the plain path of `uor-chat --butterfly-v4`, with no copy or learned source. Four host tests on a toy model: protocol-2 encoding and a capped reply, token-for-token agreement with a hand-stepped reference, the EOS stop without the EOS id, and refusals (wrong pins, bad messages, bad caps).
- `crates/uor-r4-integer/Cargo.toml`: feature `butterfly-v4-serving` (`serving-wasm` plus `uor-r4-native-vector/butterfly-research`). `native_geometry.rs` builds the module under that feature or `butterfly-v4-client`.
- `wasm_serve.rs`, `wasm_bindgen_exports.rs`: `loadButterflyV4`, `replyButterflyV4` (JSON with `prompt_ids`, `ids`, `stop`, `bytes`) and `releaseButterflyV4`.
- `web/studio/assets/js/butterfly_v4_worker.js` (new): a worker of its own, with no network calls and no reply logic. The reader's worker (`uor_model_worker.js`) is not touched.
- `web/studio/foundry/studio/shell/uor-r4-runtime.mjs`: the entry `uor-r4:butterfly-v4-c0` ("UOR-R4 Butterfly V4 c0 (native, trained 30 Nov)"), its mirror lookup, load and reply. Dispatch lines release one worker when the other model loads. The one line added inside the reader's dispatch branch is `releaseButterflyV4Worker()` before `loadReaderEntry`; the reader's load and reply functions are unchanged. `chat-model-route.mjs` and `r4-agent-loop.mjs` route the new id, which, like the reader, gets no tool or grounding parsing.
- `build_serve_wasm.sh`, `verify_studio_worker.mjs`: build with `reader-serving,butterfly-v4-serving`. `build_foundry_studio.sh` and `scripts/studio/build-and-publish.sh` carry the new worker.
- `web/studio/verify_butterfly_v4_parity.mjs` (new): the parity gate, and a `--serve` mode for a local preview.

## Measurements

One run of `verify_butterfly_v4_parity.mjs` on the laptop (macOS, Node `v26.4.0`, Google Chrome `158.0.8127.38` headless), cap `48`. The `record` host is `uor-chat` run on Wick in `claude-454`; each of its `30` files hashes to the committed [receipts.sha256](../../end-to-end-integration/claude-454/evidence/run2/talk/receipts.sha256). The full output is [evidence/parity.json](evidence/parity.json).

| | |
|---|---|
| Checkpoint | `2167738513deb29b499f84ea00197b7c5153a1d6efa09e69c2594f48540a6b5a`, `21,734,468` bytes, read from Wick, never changed |
| Tokenizer | `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377` |
| Engine | `uor_r4_integer_bg.wasm` `71f83d8e15991a550eb72a782c9f68adc785a0db282d32e020ebb146f5dc0f1e`, `1,895,800` bytes |
| Hosts | `cli` (laptop `uor-chat`, now), `record` (Wick), `engine` (Node), `worker` (Node), `studio` (headless Chrome) |
| Equal on every host (bytes, content ids, stop, prompt ids) | **15 of 15** |
| Controls | one changed checkpoint byte: refused; one changed tokenizer byte: refused |
| Studio | lists 4 models with the mirror; load `0.415` s; `697.6` steps/s (Node `756.6`; `765.1` and `800.4` on an idle machine); `0` requests to another origin |
| Home Chat | 10 of 10 one-turn conversations show the reply text |
| Negative check | the same script at cap `8` against the cap-`48` record: fails on the conversations whose replies are longer than 8 tokens |

| Conversation | Turns | Stop | Reply (all hosts) |
|---|---|---|---|
| 01-hello | 1 | eos | " Got it, you love green." |
| 02-arith | 1 | eos | " 4 plus 1." |
| 03-qa | 1 | eos | " The day after Sunday is Monday." |
| 04-told-one-turn | 1 | eos | " I'm a helpful assistant that runs on your computer." |
| 05-told-three-turns | 5 | eos | " I'm a helpful assistant that runs on your computer." |
| 06-rust | 1 | eos | " Got it, you love green." |
| 07-story | 1 | eos | " A new phone! That sounds wonderful." |
| a1-far-azure | 5 | eos | " I'm a helpful assistant that runs on your computer." |
| a2-far-crimson | 5 | eos | " I'm a helpful assistant that runs on your computer." |
| b1-mid-azure | 1 | eos | " I'm a helpful assistant that runs on your computer." |
| b2-mid-crimson | 1 | eos | " It's 2511." |
| c1-near-job | 1 | eos | " It's 2511." |
| c2-near-city | 1 | eos | " It's 196." |
| d1-far-volcano | 3 | eos | " 12 is a bammatics, and the code word." |
| d2-far-cats | 3 | eos | " 12 is a bammatics, and the code word." |

## Checks run at the head

Run on the laptop. The code at this report's head is that of `68eb2d9e60d80faa72f3028a5a3d6267f369d9b9`; the commits after it change only this folder, the notebook row and the roadmap note.

- `cargo test -p uor-r4-integer --features butterfly-v4-serving --lib butterfly_v4_chat`: 4 passed. `cargo test -p uor-r4-integer --features reader-serving --lib`: 769 passed, 1 ignored, 0 failed.
- `build_foundry_studio.sh`: exit 0, 489 files; `uor/js/butterfly_v4_worker.js` among them.
- `verify_butterfly_v4_parity.mjs` (all five hosts, receipts, both controls) at `68eb2d9e`: `PASS`, 15 of 15, output [evidence/parity.json](evidence/parity.json). The same at `9b84064ca0089b9d0c704730913389eac5a2969f` (before the `--serve` mode): `PASS`, 15 of 15. At cap `8` against the cap-`48` record: fails, as it must.
- `verify_studio_worker.mjs`: `ALL STUDIO WORKER CHECKS PASSED`, `remoteRequests` 0. `verify_foundry_studio.mjs web/studio/dist` (no mirror): `ALL FOUNDRY STUDIO CDP CHECKS PASSED`; models listed at `/` and at `/uor-r4/studio/`: `qwen3-0.6b`, `qwen3-1.7b`, `m2-question-reader`, the same three as before.
- `scripts/studio/build-and-publish.sh --no-build --stage-dir …` (dry run): exit 0, "DRY RUN: nothing pushed"; 489 staged files, the new worker among them, no `.uorbfy04` file, `models.json` names no Butterfly entry.
- Local preview, `verify_butterfly_v4_parity.mjs --serve 4480`: the model picked from the Home Chat menu and two typed turns, each reply equal in text to `uor-chat`'s. A screenshot was sent to the owner in the [claude] session; the owner has not yet replied to it.


## Skills used

- `native-space-cycle`: the ORDER's D85 block. One integer state, the `UORBFY04` bytes unchanged; the shared operators are the command line's; the replay oracle is the parity gate; no gradient and no new serialization.

## Still open

- A public listing: the owner's yes, then a public host for the file and a `models.json` entry. Not done here.
- Home Chat's author label, and a reply that is only `<|eos|>` (see the negatives).
- The three new exports on the zero-matmul audit list.
- The model itself: `claude-454` closed this configuration with no variant proposed. Making it answer is training work, under D94.

## Plain summary

The Butterfly V4 model trained on 30 November now runs inside the Studio in the browser, picked from the model menu when its files are served from the same machine. Its replies match the command line's exactly on all fifteen test conversations, on five hosts. It still does not answer questions: it gives short stock replies, as it did on the command line. The public Studio is unchanged until the owner says to publish.
