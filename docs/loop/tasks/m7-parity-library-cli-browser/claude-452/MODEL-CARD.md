---
license: mit
language:
  - en
tags:
  - uor-r4
  - geometric
  - integer-serving
  - m2
  - pre-alpha
library_name: uor-r4
---

# UOR-R4 M2 question reader, carried in the M1 seed-1 artifact

A research artifact of the [UOR-R4](https://github.com/R4-Laboratories/uor-r4) project, which builds a non-transformer language model from geometry and exact memory and serves it as an integer file. This file is the project's first model that answers a question: tell it two facts, ask about one, and it replies with the fact it was told.

It is pre-alpha and narrow. Read "What it does not do" before using it.

## What it is

- One `UORLUT01` file, schema `uor-r4.lut-discrete-question-reader/1`.
- Inside it, in this order: a 256-byte header, the saved question reader (`UORRDR04`, 35,574,650 bytes), and the M1 seed-1 artifact, unchanged (86,536,132 bytes).
- The header binds the reader and the M1 artifact by SHA-256. The engine checks both bindings when it loads the file.
- The reader is exact memory. A reply is a sequence of integer row reads; no float is needed to load the file or to reply.
- The M1 trunk takes no part in the read. The two share a file and a vocabulary, so this is **not yet one unified model**.

## Files

| File | Bytes | SHA-256 |
|---|---:|---|
| `m2-question-reader.d11` | 122,111,038 | `604fcd03da9aa400a28756037e11fc5dce7bc95400ccac5c68a733c8d1a7e4dd` |
| `tokenizer-seed-1.json` | 265,393 | `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377` |

`SHA256SUMS` lists both and this card. The tokenizer is the same file as `tokenizer-seed-1.json` in [`caseyallard/uor-r4-m1-model`](https://huggingface.co/caseyallard/uor-r4-m1-model).

| Part inside the artifact | SHA-256 |
|---|---|
| Question reader `UORRDR04` | `44574adb84fd0c4cd30e8c182cf0f835b5d0348618b6b248b23c2c5742972c3c` |
| M1 seed-1 artifact | `04652a3de8e966a23539b04fbd77c7d9872d9f13a541fcb224d48e766e2c147d` |

## How the reader was made

- **Data:** 20,000 synthetic conversations, seed 1, drawn by the project's `conjunction-probe m2-format` from one published wording family: four statement openings, twelve questions and two reply openings. SHA-256 of the training tokens: `bfbf581256a1ef332c005134cfaeefc3bcd0d9653281fa248cab84c0bc0bfc24`.
- **Values:** drawn from 2,534 whole-word tokens that no development case uses.
- **Training:** a count pass, with read choices `pair open precise,across`. The project's records say the CUDA kernels on an RTX 4090 and the host pass write the same reader bytes.
- **Not trained on the project's corpus.** Nothing here is evidence about a larger model.

## What was measured

| Measure | Result | Note |
|---|---|---|
| `m2-reply512`, replies equal to the reference token for token | 512 of 512 | Development panel, in the wording family the reader was trained on. Expected, and it says little by itself. |
| `m2-fresh256`, new values in the same wording, pairs both complete and distinct | 128 of 128 | One pre-registered read, from the reader file, before the artifact existed. |
| `m2-fresh256b`, a second draw with new values | 124 of 128 pairs | As the project's milestone registry records it for the readers trained on the GPU. |
| The same reply ids from four hosts on `m2-reply512` | 512 of 512 rows, 6,664 ids | Command line on x86_64 Linux, the `wasm32` engine under Node, the Studio worker, and headless Chrome 157. SHA-256 of the id stream: `4554ffd949cfa82a4026619701d3f64e36b615f0aca5d05b383408d7ffe2a1f6`. |

## What it does not do

- **It is not a chat model.** It was trained and scored on conversations of two told turns and one asked turn. Outside that shape its replies are not measured.
- **It answers when nobody asked.** A second told statement got an answer nobody asked for on 512 of 1,024 told turns.
- **It does not hold a conversation.** Fed its own earlier replies as history, it answered 36 of 512. The same question asked a second time was answered on 254 of 512.
- **Other wording is not shown.** Every measurement uses the wording family it was trained on. A question phrased another way is not measured.
- **Changed facts are not shown.** No panel tells a fact and then tells a new value for it.
- **The checks are one lab's.** The decision that selected this model and the serving checks were reviewed by fresh readers of the same lab, not by another lab.
- **One browser, one machine.** The browser result is headless Chrome 157 on Linux x86_64.
- **The reply path has no instruction count.** It was read by hand for dense multiplication. The project's WebAssembly instruction audit passes on the bundle and does not name the reply export.

## An example, as recorded

From the recorded Studio run. The second reply is one of the answers nobody asked for.

```text
You:    My current job is azure orchard.
Reader: (No question recognised in this turn. It stays in the chat as context for a later question.)
You:    I currently live in violet hillside.
Reader: Your job is azure orchard.
You:    What is my current job?
Reader: Your job is azure orchard.
```

## How to use it

- **In the browser:** open the [Studio](https://r4-laboratories.github.io/uor-r4/studio/) and choose "UOR-R4 M2 question reader (native)". Nothing downloads until you choose it. The Studio then fetches the two files, checks both hashes and replies on your machine.
- **From the command line**, with the project's `question-reader-d11` built from the repository:

```sh
question-reader-d11 words m2-question-reader.d11 panel.json 48
```

## Where the records are

All in the repository at commit `7f7e686205ae7642f4c3be097d213fa60a73adf1`:

- The decision that selected this model, with what it does not claim: [`claude-443/DECISION.md`](https://github.com/R4-Laboratories/uor-r4/blob/7f7e686205ae7642f4c3be097d213fa60a73adf1/docs/loop/tasks/m2-train-grounded-replies/claude-443/DECISION.md).
- The serving checks and their limits: [`claude-450/REPORT.md`](https://github.com/R4-Laboratories/uor-r4/blob/7f7e686205ae7642f4c3be097d213fa60a73adf1/docs/loop/tasks/m7-parity-library-cli-browser/claude-450/REPORT.md).
- The milestone registry: [`docs/harness/milestones.json`](https://github.com/R4-Laboratories/uor-r4/blob/7f7e686205ae7642f4c3be097d213fa60a73adf1/docs/harness/milestones.json).

## Status

Released on 30 November 2026 on the project owner's word. A research artifact, MIT licensed. It is not a product release, and the project's M2 milestone is not closed.
