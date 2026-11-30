# Prep sheet: the frame-keyed reader C, its D11 artifact and its three controls on wick's 4090, development panels (m2-train-grounded-replies, claude-451, 29 Nov 2026)

Lab: claude. Machine: wick, Casey's own RTX 4090, bare metal. No rental. Milestone: M2 (#2030). No milestone number moves on this sheet. Plan, guesses and host results: [PROBE.md](../../loop/tasks/m2-train-grounded-replies/claude-451/PROBE.md); order: [ORDER.md](../../loop/tasks/m2-train-grounded-replies/claude-451/ORDER.md), step 3.

## The question

C is a reader with no key by token id and none by trunk address: every key is read from the three trunk tables of the M1 seed-1 artifact. On the host it answers `400` of `512` on `m2-reply512`, and packed into a D11 artifact it serves the host's words. Before a fresh panel is drawn for it:

- Do the CUDA TRAIN kernels write C's bytes, and the bytes of its no-memory control N?
- Does the CUDA read kernel, given the reader and the trunk tables cut from the artifact file, give the words the artifact serves, on eight development panels?
- What do the three controls give: every trunk table turned, the step table alone turned, and N?

What this sheet does not claim, whatever the result:

- No milestone number. Every panel here is a development panel, read many times; `dev-e` is the reader author's own draw.
- Nothing about a blind draw, reworded questions or open conversation.
- No timing: the card is shared with the owner's own server.

## Base artifact

- **Source.** This branch at `c29d3038063e75deab86d9931a2ec1543da27cc3`: the code of `main` at `b78ef180f` plus twelve report lines in `reader-gpu`. Built on wick with real nvcc (`compute_89`).
- **Binaries.** `conjunction-probe-c451b` `7efb8d6f04d3c54052a498b74c8e62b04c93952e3fb4c298fbe84291c2e6e080`; `question-reader-d11-c451a` `dd4fdf488e8b96880287d95c7f023537f34386f4af5d4a485dba68f2aa9fc8c5`; the panel instrument `080d442bb84a4a6e1196c52bea190201e5e584fe486f5304c09316ac202d7918`.
- **Trunk.** M1 seed 1, D11 `04652a3de8e966a23539b04fbd77c7d9872d9f13a541fcb224d48e766e2c147d`. Its tables `roots`, `steps`, `compose` as `seed1-trunk-key.json` `05df76adf8827f0861af6fb47df6f59dce12c77aac4b0166888f776c755af6c4`.
- **C.** `reader-save T M OUT 4096 192 48 0 1 8 - 1 - pair open precise,across frame+frame/htwsp:K`. File `afcc43d150b6d28b891797a6daf0f4dc6fe87913e095e44c074eee362bd5a67f`, `7,687,066` bytes, key marks `87`. Question form and reply so far: the frame transported over their tokens. Tail, a pointer's word, a pointer's stand, the pair rows: the frame of one token. A slot's token stays a token id (the output).
- **The artifact.** `a8d765df33295f8a0bc684b13834a41d8674cb227ca92564b2ae2ee8f5a40799`, `94,223,453` bytes: an 8-byte mark, a header length, a `239`-byte header, C's file, then the parent's bytes unchanged.
- **N, the no-memory control.** The same command with WINDOW `16` in place of `192`. A read reaches at most 16 tokens back; the asked turn is 16 to 23 tokens in TRAIN and in every panel here, so no read reaches a told turn. File `47e0d8aab830e6670d7ed965b8293401a0a0f08cc850a6bfb30c3ea6926fc761`. It trains: `776,810` held rows.
- **Controls inside `reader-gpu`** (`conjunction-probe.rs`, lines 2270 to 2320): the *table control* reads with `steps` and every code table turned by one id; the *frame control* reads with `steps` alone turned, every code table as it was. The second breaks the form and the reply so far, and nothing else.
- Grammar `90429301dccbf2e1b9c1594fb9869c7b285e61f137beffe6008392e5a4ba32c4`; tokenizer `d36d3e8700a123e620012df77de195f244fbdb4d05d9e1aa7e77fa9407590f89`.

## Data split

- **TRAIN.** M2's stream, seed 1: 20,000 cases, tokens `bfbf581256a1ef33…`, mask `89e0732b5858363e…`. Unchanged since reader A.
- **Panels, all development**, each pinned by SHA-256 in the script: `m2-reply512`; `reword-blind` and `reword-third`, panels `same`, `untold`, `swapped` (512 rows each, `claude-447`); `dev-e` (256 rows, the registered construction over 34 literals I wrote, panel `eaba054c4bdeb8ea…`).
- **Not read.** `m2-fresh256`, `m2-fresh256b`, `m2-fresh256c` (spent). `m2-fresh256d` does not exist yet. `dev-test.*` is not opened.
- Every panel here has already been read by C and N on the host; those counts are the Expected column below.

## Steps

One script on wick, `~/work/claude/c451/dev1-run.sh`, SHA-256 `8d4d4fd71fd9d690ac103fac375657be8478cc1ef1b78bca1ac9b92e0a5ac45e` (laptop copy `local/c451/dev1-run.sh`). It writes a new folder `runs/dev1` and refuses an existing one.

1. **Pins.** 18 files by SHA-256; one difference stops the run.
2. **Host, from the artifact file.** `question-reader-d11 trunk-key` writes its trunk tables. The reader is cut from the file by the header's own lengths and must be C's bytes; the three tables must equal the saved key's.
3. **CUDA TRAIN.** `reader-gpu-train` for C (window `192`) and N (window `16`), `inorder`, against the host files. Each command trains on the GPU three times: the file, a second run, and a control that writes replies last first.
4. **CUDA reads**, for each of the eight panels: the artifact's host-served words (`question-reader-d11 words`); `reader-gpu` for C on the reader and tables of step 2; `reader-gpu` for N on its file.
5. **Grades of `dev-e`**, host, by the registered instrument: C, C with pairs swapped, the two controls' replies taken from C's `dev-e` report, and N.

Steps 3 and 4 hold the labs' GPU lock. Before each kernel command the script requires no compute process but the owner's server and `8,000` MiB free; otherwise that command is not run and the line says so. A failed command is logged and the run goes on.

## Bar (pre-registered)

PASS, all of:

- **(a) TRAIN.** For C and for N: `equal` true; the GPU's bytes are the host file; the same on a second run; the control's bytes differ.
- **(b) C's reads, each of eight panels.** `equal` true; `0` prompts read on the GPU that differ; the report's reader is C; the host words and the kernel's words both hash to the artifact's served words; kernel exact, host exact and artifact exact are one number, the Expected one.
- **(c)** C on `m2-reply512` at `256` or more.
- **(d)** C on `dev-e`, graded: `52` pairs and `104` rows or more.
- **(e) Controls on `dev-e`, graded,** each under `13` of `128` pairs: tables turned, step table alone turned, N, and C with pairs swapped.
- **(f) N's reads.** `equal` true on each of eight panels.

| Panel | C exact, expected (host) | N exact, expected |
|---|---|---|
| `m2-reply512` | `400` | `0` |
| blind `same`, third `same` | `512`, `512` | `0`, `0` |
| blind and third `untold` | `0`, `0` | `0`, `0` |
| blind and third `swapped` | `0`, `0` (it answers the told value, not the reference) | `0`, `0` |
| `dev-e` | `248`; graded `120` pairs, `248` rows | `0`; graded `0` pairs |

Written before the run, for the controls:

- **Table control:** `0` exact on every panel; `claude-447` saw the end mark alone.
- **Frame control:** I do not know. `claude-447`'s `hwarq` kept `34` of `512` on `m2-reply512` with the step table alone turned. C's ladder is keyed by a token's frame, which this control leaves alone, so some prompts may be answered from the ladder. My guess: `0` to `40` rows on `m2-reply512`, under `13` pairs on `dev-e`.

Outcomes other than PASS:

- **(a) or (b) or (f) fails:** the kernels do not write or read this key set or this window as the host does. Source work in this unit's scope, a new build and a new sheet. No draw.
- **(e), frame control at `13` pairs or more:** C's replies do not need the transported frame. No draw for C as it stands; a notebook row; what the ladder is keyed by is the next question.
- **(e), N at `13` or more:** the window cut does not take memory away. Another control is designed. No draw.
- **(e), table control or swapped pairs at `13` or more:** the control or the grader is not what I think it is. Resolved before any sheet.
- **(c) or (d) fails with (b) holding:** cannot happen unless a host count above is wrong; treated as a tooling stop.

## Minimum test power

- (a), (b), (f) are exact comparisons of bytes and of raw `u32` words; one difference fails. No noise.
- `dev-e`: 128 pairs in 16 blocks. The instrument's cluster-adjusted standard error at the bar is `4.32` pairs; C's host count is `120` and the control threshold is `13`.
- **No power** on a blind draw (these panels were read before), on a second TRAIN seed or a second trunk seed, or on timing.

## Cost

- **Host.** Seconds: one table extract, eight served-word reads, five grades.
- **GPU.** Two `reader-gpu-train` commands and sixteen reads. `claude-447`'s train of a like reader took `3.5` s of kernel time. Under 15 minutes of the shared 4090, `$0`, no rental, no lease.
- **Memory.** Not measured for these commands. The discrete suite's kernel tests peaked at `5,722` MiB; `15,246` MiB were free when this was written; the start bar is `8,000` MiB free. The script samples the card each second and prints the peak.

## Stop rule

One pass. A tooling stop gives no count for the rows it touches. It may be repaired without changing source, readers or panels, and the whole script run again in a new folder `runs/dev1b`; every run and its outcome is recorded. A change to source, a reader, the panel set or the bar needs a new sheet.

What each outcome unlocks:

- **PASS.** The candidate's hashes are committed (ORDER step 4), then the brief for `m2-fresh256d`, then the draw, then sheet 2 for the one gate read.
- **Any other outcome:** as listed under the bar. None of them draws a panel.

Fitness read. Pending.

TEST FITNESS: PENDING - no read yet.
