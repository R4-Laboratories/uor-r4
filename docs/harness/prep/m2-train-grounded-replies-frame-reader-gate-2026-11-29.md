# Prep sheet: the one read of panel `m2-fresh256d` by reader C from its D11 artifact, with its controls, on wick's 4090 (m2-train-grounded-replies, claude-451, 29 Nov 2026)

Lab: claude. Machine: wick, Casey's own RTX 4090, bare metal. No rental. Milestone: M2 (#2030). This is the fresh-panel part of gate G1 in [ORDER.md](../../loop/tasks/m2-train-grounded-replies/claude-451/ORDER.md), step 6. This sheet changes no milestone field: a PASS only allows a decision card to be put to the top session.

## The question

C is fixed. On values it has never met, written by an author who was told nothing of it:

- Does the D11 artifact that carries C answer the question asked, complete and correct, on at least `52` of `128` pairs and `104` of `256` rows?
- Do the table control, the frame control, the no-memory control N and the swapped-pair check each stay under `13` of `128` pairs?
- Are the kernel's replies the artifact's own served replies, word for word?

What this sheet does not claim, whatever the result:

- Nothing about reworded questions: the panel uses the registered wording, the wording of TRAIN.
- Nothing about open conversation, a second TRAIN seed, a second trunk seed, or timing.
- No other lab has drawn, read or checked anything here. The author is a fresh-context agent of this lab; it could see the project's standing instructions, and was told to open nothing.

## Base artifact

- **The candidate and every tool**, as fixed in [RESULTS.md](../../loop/tasks/m2-train-grounded-replies/claude-451/RESULTS.md) ("The candidate, fixed before the draw") at commit `a3b2a05e35f1f7845b141af557cf1c047b0f463d`, before the author started. Reader C `afcc43d150b6d28b891797a6daf0f4dc6fe87913e095e44c074eee362bd5a67f`; the artifact `a8d765df33295f8a0bc684b13834a41d8674cb227ca92564b2ae2ee8f5a40799`; N `47e0d8aab830e6670d7ed965b8293401a0a0f08cc850a6bfb30c3ea6926fc761`; `conjunction-probe` `7efb8d6f04d3c54052a498b74c8e62b04c93952e3fb4c298fbe84291c2e6e080`; `question-reader-d11` `dd4fdf488e8b96880287d95c7f023537f34386f4af5d4a485dba68f2aa9fc8c5`; the instrument `080d442bb84a4a6e1196c52bea190201e5e584fe486f5304c09316ac202d7918`; the saved trunk key `05df76adf8827f0861af6fb47df6f59dce12c77aac4b0166888f776c755af6c4`.
- **What C's keys are and what each control turns:** [sheet 1](m2-train-grounded-replies-frame-reader-development-2026-11-29.md), "Base artifact". Nothing of that changes here.
- **The table control and the frame control** are read from C's own `reader-gpu` report (`trunk_keys`), as in sheet 1. **N** is read from its file. **Swapped pairs** is the instrument's `--swap-pairs` on C's report.
- **The instrument's four heuristic replies** (copy the first stated value, copy the last, the other role's value, the best constant reply) are scored by the panel's own audit before any read, and each scores `0` hits on this panel (`copy_first_stated_hits`, `copy_last_stated_hits`, `role_swap_distractor_hits`, `best_constant_reply_hits`).
- On development panels this reader gave `400` of `512` on `m2-reply512` and `120` of `128` pairs on `dev-e`, kernel, host and artifact alike (sheet 1's result, RESULTS.md).

## Data split

- **TRAIN.** M2's stream, seed 1, unchanged since reader A. C and N were trained before the panel existed.
- **The panel `m2-fresh256d`.** The registered construction of `m2-fresh256` (16 blocks, 128 pairs, 256 rows; registered wording) over 34 literals written on wick by a fresh-context author under [DRAW-BRIEF.md](../../loop/tasks/m2-train-grounded-replies/claude-451/fresh-d/DRAW-BRIEF.md), committed before it started.
  - Literals SHA-256 `f3d1a3d61d8be4ab425913b48d23c80fd60b541e48d38c310bd70df6a46f065c`; audit `3d6e2a4aa5ef2d70d3bbb43d4b07553cbb67b05af3f66d8a0594af072cc7e04f`; sealed inputs `b89fae09dc69a663c7c30b0e269c442b9a679d364814ff90ed17bb3669d0b6ee`; sealed labels `215df9146f7ad08b1fa59f7512f152a912746751d2046fe2b34dbf93fc89fb3b`; the formatted panel `96e78db019fc3e4f550f53f6b7c3a922628d0d1653295f380c880f66a77717c4`.
  - The audit, numbers only: `256` rows, `128` histories, `16` blocks, `32` ordered banks; `148` words, all different; against the `74` older literals the generator reads from disk, `0` exact overlaps, `0` n-gram overlaps and `0` content-word overlaps; the least edit distance in a stratum is `8`, the generator's own floor; `0` cases outside the reader grammar; `0` leaks of unscored inputs; role and first-position balance both true. Its longest target is `18` tokens, its longest turn `25`, its longest replay `100`; on `dev-e` these were `14`, `21` and `90`.
  - The author's report, checked against wick by hash: five runs of its checker and four refusals. Three came before the generator ran, each for words an older panel already holds (`73` words, then `7`, then `1`). One came from the generator, an edit distance of `7` under the floor of `8`; the author then changed the three literals the checker's hint named.
  - **Limits the author stated.** After the first refusal it chose plainer, everyday words on purpose, since so many of its first words were already taken. After the edit-distance refusal it gave three literals a longer first word. So the draw is blind to the reader, but not to the panels before it. I cannot say which way this moves the count.
  - **A slip of mine in the brief.** It said the checker keeps each refusal's reason in `attempts.txt`. The checker keeps only the generator's refusals: the file holds `1` line for four refusals.
- **What I have seen of it.** Hashes, the audit's numbers, the count of words, and lengths: `256` rows; each asked turn `16` to `23` tokens; prompts `61` to `87` tokens and references `7` to `21` (on `dev-e`, `65` to `86` and `9` to `17`). I have not opened the literals, the sealed files, the formatted panel or the author's transcript. I ran `--emit-dir` and `m2-format` on wick and printed their hashes and counts only. No reader has read the panel.
- **Not read.** `m2-fresh256`, `m2-fresh256b`, `m2-fresh256c` (spent). `dev-test.*` is not opened.

## Steps

One script on wick, `~/work/claude/c451/gate-run.sh`, SHA-256 `4de8816909bd8f016ccf101c775c86ceb03234f786a8fbb3ea04373308812260` (laptop copy `local/c451/gate-run.sh`), with two modes. Each writes a new folder and refuses an existing one.

- **Rehearsal** (`gate-run.sh rehearse`, folder `runs/gate0`): every step below on the development panel `dev-e`, which sheet 1 already read. It tests the script, not the reader.
- **The gate** (`gate-run.sh gate`, folder `runs/gate1`), only after the rehearsal gives sheet 1's numbers:
  1. **Pins.** Ten files by SHA-256: three binaries, the key, N, the artifact, the literals, the sealed inputs, the sealed labels, the formatted panel. One difference stops the run.
  2. **Host, no reply made.** The reader and the trunk tables are cut from the artifact file as in sheet 1; the reader must be C's bytes and the tables the saved key's. The panel must hold 256 rows and no asked turn under 16 tokens.
  3. **The reads.** The script takes the labs' GPU lock and requires no compute process but the owner's server and `8,000` MiB free. Only then does it write the mark `panel-read` in its folder, and after it: the artifact's host-served words (`question-reader-d11 words`); `reader-gpu` for C on the reader and tables of step 2; `reader-gpu` for N on its file. The card is checked again before each kernel command.
  4. **Grades**, host, by the registered instrument: C, C with pairs swapped, the two controls' replies taken from C's report, and N. A report that does not hold 256 replies is not graded. Each grade prints whether it used the pinned literals, inputs, labels and panel.

**From the mark `panel-read` in the gate mode the panel is spent** for this reader line, whatever happens next. The script enforces it: the gate mode refuses to start once any `runs/gate1*` folder holds that mark.

## Bar (pre-registered)

PASS, all of:

- **(a) Rehearsal.** On `dev-e` the script gives sheet 1's numbers: C `248` exact with `equal` true, graded `120` pairs and `248` rows; table control `0` pairs and `0` rows; frame control `0` pairs and `64` rows; N `0` and `0`; swapped `0` and `0`; every line of (b) holds.
- **(b) The read is the artifact's.** For C: `equal` true; `0` prompts read on the GPU that differ; the report's reader is C and its panel is the pinned one; the host words and the kernel's words both hash to the artifact's served words; the kernel's reply ids hash to the artifact's served reply ids; the artifact's forced steps differ on `0`; the artifact read is of the pinned file; `trunk_keys` as sheet 1's bar (b) writes it, with `5` tables turned. For N: `equal` true and the report's reader is N. Every grade is on the pinned literals, inputs, labels and panel.
- **(c) C, graded:** `52` of `128` pairs and `104` of `256` complete rows, or more (the instrument's `bar_met`; the bar the owner registered on #2030).
- **(d) Each under `13` of `128` pairs, graded:** the table control, the frame control, N, and C with pairs swapped.

The other part of G1, `256` or more of `512` on `m2-reply512` from the same artifact by the same kernel, was measured in sheet 1: `400`.

Written before the read:

- **C.** I cannot guess it well. C loses every row of a literal that holds a token whose frame its stop row's key shares: one literal of 34 on `dev-e` (`8` rows of `256`), and `112` rows of `512` on `m2-reply512`. This panel's targets run longer than `dev-e`'s (`18` tokens against `14`), which gives more tokens that can hit that key. My guess: `200` to `256` rows and `77` to `128` pairs.
- **Table control:** `0` pairs, `0` rows. **N:** `0` and `0`. **Swapped:** `0` pairs.
- **Frame control:** `0` pairs; `48` to `80` rows, as the ladder alone answers one question of each pair.

Outcomes other than PASS. Each is a result; none changes M2:

- **(a) fails:** the script is wrong. The gate mode is not run. The script is repaired, its new SHA-256 written here, and the rehearsal run again in a new folder; the bar and the panel do not change. The panel is not spent.
- **(c) fails with (b) and (d) holding:** a negative for this configuration on new values. No card. The lost rows are read by cause, without a second read.
- **(b) fails:** the kernel, the host and the artifact do not agree on new values. No count is claimed for the artifact. The difference is traced on development panels.
- **(d), the frame control at `13` pairs or more:** G1 is not passed as written. The card is not put forward; what the reader does without the form's frame is reported.
- **(d), N at `13` pairs or more:** no memory claim (L-010). G1 is not passed.
- **(d), the table control or the swapped pairs at `13` or more:** the control or the grader is not what I think it is. G1 is not passed.
- **A stop, crash or refusal after the mark `panel-read`:** no result for the read concerned. For C that is `0` pairs and `0` rows against bar (c). For a control it is no control, so bar (d) is not met for it. It is recorded as an instrument stop beside any count that was produced.

## Minimum test power

- (b) is exact: raw `u32` words and reply ids by hash, prompt for prompt. One difference fails.
- (c) and (d): 128 pairs in 16 blocks. The panel's own measurement puts the cluster-adjusted standard error at the bar at `4.32` pairs; the bar of `52` stands 9 standard errors above the control threshold of `13`.
- One draw and one read. **No power** on reworded questions, on a second TRAIN or trunk seed, or on timing. A PASS is a count on this draw.

## Cost

- **Host.** Seconds: one table extract, one served-word read, five grades, in each mode.
- **GPU.** Two `reader-gpu` commands in each mode. In sheet 1 the sixteen reads and two trainings took under 8 minutes and peaked at `2,530` MiB. Under 5 minutes of the shared 4090, `$0`, no rental, no lease.

## Stop rule

One read. From the mark `panel-read` in the gate mode there is no repeat: a stop there or later is the result, and no sheet reads `m2-fresh256d` again with this reader line, with or without a repair. A change to the reader after this read is judged on a newly drawn panel.

Before the mark the panel is not spent. Steps 1 and 2 and the rehearsal may be repaired and repeated without changing source, readers, the panel or the bar; a repeat takes a new folder (`gate-run.sh gate b` writes `runs/gate1-b`) and is recorded here. The script checks the card before it writes the mark, so a busy card stops the run with the panel unread.

What each outcome unlocks:

- **PASS.** The decision card: the final text of `claude-447`'s draft with this unit's numbers, a fresh-context decision review, then the top session's approval. Until it is approved no field of `milestones.json` changes.
- **Any other outcome:** the REPORT states it against the M2 headline, which stays as it is, and names the next configuration. A further fresh read needs a new panel.

## Fitness reads

Pending.

TEST FITNESS: PENDING - no read yet.
