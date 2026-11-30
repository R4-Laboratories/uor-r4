# Sheet: a conversation look-back for `UORBFY04`, two arms on one `2 x RTX 5090` pod (`claude-454`)

Lab: claude. Order: [ORDER.md](ORDER.md). Launch script: [dispatch.sh](dispatch.sh). Every reading of this run is **diagnostic only** (ORDER, "Open rule question").

## 1. Why this run now

- **What is broken, by [claude]'s diagnosis.** Saved `f0` keeps no record of the conversation. Through the ordinary client, two conversations that last differ `58` tokens before the reply get the same `48` reply tokens, and so do two that last differ `30` tokens before it. Told-fact replies are `0` of `256` on every finished arm of `claude-448`.
- **The owner approved this test.** [claude] laid out the conversation, five rival explanations, the three bars below and what each outcome leads to, and asked "Run the look-back test as laid out — yes, or not yet?". The owner answered "Yes, run it" (`2026-11-30T02:45:19Z`).
- **The free check cleared its bar.** On all `2,670` `dev-tune` records the read from the prompt names the right next reply token, where saved `f0` picks wrong, on `56,393` of `2,522,226` reply targets: `22,358` per million against a bar of `20,000` ([evidence/lookback-count-f0.json](evidence/lookback-count-f0.json)). A reader that copied every such read would gain at most `178,766` micro-BPB over the shuffled prompt ([evidence/lookback-e1-f0.json](evidence/lookback-e1-f0.json)), so the bar of `50,000` can be reached and is not reached by the read existing.
- **Neither outcome leads to another run of this test.** A pass leads to one full-size build. Anything else leads to a stop (section 4).

## 2. Design

| Arm | GPU | Model | Look-back table | Budget |
|---|---|---|---|---|
| `c0` (control) | `0` | `D=1024 L=6 ReGLU=4 H=8 sk=16`, band code `0`, sorted table | none | `200M` unique `TRAIN` in `2` stages, then `50M` SFT |
| `lb` | `1` | the same | `3 x 4096 x 1024` `i16`, zero at start | the same |

- **One difference.** The arms share the seed (`20261128`), data order, batch (`170`), sequence length (`512`), learning rate, loss and stage schedule. `lb` adds the table and its reads; nothing else.
- **A zero table changes nothing.** Untrained, `lb` computes what `c0` computes, so the two arms must print the same stage-0 losses. That equality is an instrument check (section 3), not a result.
- **One change from the ORDER's wording.** The ORDER says "same ... schedule as the saved `250M`-token model". That model trained at batch `192`. Both arms here train at batch `170`. Measured on an RTX 5090 in `claude-448`: batch `170` runs `18,090` tokens/s and batch `192` runs `10,875`. Batch `170` is also what saved `f0` used. The comparison is `lb` against `c0` of this run, never against the saved batch-`192` model. Decision review by the top [claude] session: it removes about `2.5` hours per arm and changes no bar.
- **The build is tied to the saved control.** Before `lb` starts, the saved control's exact batch-`192` command runs on GPU `1` to its step-100 line and must print the saved stage-0 line and step-100 loss (fail-closed, as in `claude-448`). That command predates the table switch; `sorted`, which both arms pass, is the trainer's default.
- **Scoring uses the read the model was trained on.** Loss scoring builds the reads from each scored stream, the shuffled-prompt stream included, so a read into the wrong prompt is a wrong read. Free-run replies go through the serving session, which owns its own reads.

What the read hands the model on the two conversation pairs of bar 2 (worked out from the saved token traces, before the run):

- **`58`-token pair** (`a1-far-azure`, `a2-far-crimson`: the job is named two turns before the question). No read differs anywhere in the prompt. The reads differ only once the reply itself has written `job is`: the read then hands over the first token of the told value. This pair passes only if the model restates the question and copies.
- **`30`-token pair** (`d1-far-volcano`, `d2-far-cats`: a different first turn, then "What is 2 + 2?"). One read differs, at the second `User:`, `17` tokens before the reply. This pair is the weaker check: it tests that a read which differs reaches the reply. The bar stays as the owner was shown it: both pairs must differ. Two identical replies fail it, a pair of identical correct answers included; [claude] would say so in words.

Read-out order after the run: told-fact replies with both controls; the two pairs through the ordinary client; the `16` off-panel conversations through the same client; then the gain and the losses.

## 3. Gates before training, and budget

Checks of the instrument. A failure of any of them means the run says nothing about the look-back; it is named as an instrument failure and only that instrument is fixed.

| # | Check | Where | Pass |
|---|---|---|---|
| I1 | Compiled-kernel audit | `evidence/gate1_audit.json` | `pass` true: `0` float, divide or matrix instructions, static shared memory at most `49,152` B |
| I2 | GPU against CPU, finite | `evidence/finite.json` | `40` runs, `0` diffs |
| I3 | Smoke: both arms end to end on `2M` + `0.5M` tokens | `SMOKE_OK` line | both reports hold every field of section 4; `lb` reports `12,582,912` table values and `c0` reports `0`; equal stage-0 losses |
| I4 | Build trains as the saved control | `BAND0_PREFIX_MATCH` line | stage-0 line and step-100 loss equal the saved log |
| I5 | Untrained arms agree | `[v4 stage 0]` lines of `gpu0.log` and `gpu1.log` | `chat-v0-p2`, `E1_all` and `E1_nov` equal |
| I6 | Saved file replays | each arm's replay fixture, read by `bench-cpu` on the laptop | `cuda_vs_cpu_replay_diffs` `0`, `determinism_replay_diffs` `0` |
| I7 | Receipts | `receipts.sha256` on the pod, the laptop and Wick | every line verifies; the three copies agree |
| I8 | The ordinary client is the scored path | for each of the `20` conversations of bar 2 and the off-panel line, on each of the two saved files (`lb` and `c0`): the client trace against the trainer's own free-run function (`generate_unwrapped_cpu`, which the told-fact count is scored with) fed the trace's `prefix` | `emitted` tokens equal on all `40` |

- **Pod.** One Vast `2 x RTX 5090` pod through `scripts/pod/uor-pod`, at most `$2.50`/h, lease `12` h. `uor-pod status` is read first; the lab total stays inside `4` pods and `$8`/h.
- **Time.** Pre-flight and smoke about `25` minutes; each arm about `4` hours at `18,000` tokens/s plus stage scoring; `lb` starts about `20` minutes after `c0`. About `5.5` hours of pod time, about `$14`.
- **A healthy run is not cancelled** because this estimate was short: the lease is renewed and the reason noted.
- **Inputs.** The `11` hash-pinned inputs of `claude-448` (seven corpus files, `heldout.u16`, `tokenizer.json`, the two `m2-fresh256` files). `dev-test.*` is not copied to the pod and is never opened.
- **Results leave the pod before it is deleted:** pod to laptop to Wick, hashes compared.

## 4. Decision rules

`R` is the `lb` arm's report, `S = R.stages[R.best_stage]`, `U = R.unwrapped_eval_best_cold`.

| Bar | Field or source | Pass |
|---|---|---|
| 1 | `S.e1_devtune.counterfactual_prompt_shuffle.delta_micro_bpb` | at least `50,000` |
| 2 | `emitted` of the client traces (`uor-chat --butterfly-v4`, cap `48`, the saved `lb` file) for `a1-far-azure` against `a2-far-crimson`, and for `d1-far-volcano` against `d2-far-cats` | each pair differs at some reply token |
| 3 | `U.e3_m2_unwrapped.active.complete` and `U.e3_m2_unwrapped.no_memory.complete` | active at least `1`; no-memory exactly `0` |
| Off-panel | the `16` conversations of [offpanel/](offpanel/) (`8` wordings, two invented values each, hashes in [offpanel.sha256](offpanel.sha256)), same client and cap | at least `1` reply is an answer: it contains its own told value, does not contain its mate's, and does not contain the text of the last user message. "Contains" is a case-sensitive byte match in the reply text the client prints; the values are the strings of `offpanel/values.tsv` |

Reported beside the bars, and not part of them:

- `U.e3_m2_unwrapped.role_swapped.complete`. A high count means the reply copies a told value without reading which question was asked. [claude] says so in words if it happens.
- The same four readings for `c0`. Three of them enter the PASS rule below; `c0` on bar 2 is reported, and if `c0`'s pairs also differ [claude] says that bar 2 carries no evidence.
- The `20` `lb` replies of I8 once more with the table set to zero in memory. If none changes, the trained table does not reach a free-run reply. That is a reading about the model, not an instrument failure.
- What `lb` lost against `c0`: reply loss (`S.e1_devtune.all_answer.micro_bpb`), tokens per second on one M1 core (`bench-cpu`, median of `7`), bytes on disk (`R.config.artifact_bytes`), replies that end by themselves (`U.e2_freerun.natural_eos`) and looping replies (`U.e2_freerun.fourgram_loops`).

Outcomes, exactly one:

- **INSTRUMENT.** Any of I1 to I8 fails. No reading about the look-back is taken. I6, I7 and I8 are checked again on the saved files after the instrument is fixed, with no retraining. For I1 to I5 the named instrument is fixed and the same two arms are rerun once. A second instrument failure ends the unit with the instrument named and no reading.
- **PASS.** I1 to I8 all pass; on `lb`, bars 1, 2 and 3 and the off-panel line all pass; and `c0` fails bar 1, bar 3 and the off-panel line, so the gain is the look-back's. No further test. The full-size model is trained with the look-back once and put forward for the Studio; a public listing still needs the owner's word, and the model is not called a milestone model while the two dense loops are in it.
- **ANYTHING ELSE**, `c0` clearing bar 1, bar 3 or the off-panel line by itself included. [claude] proposes no further memory, band or wider-window variant, shows the replies in words, and says what it does not understand. A bar that passes alone is reported as what it is; it does not reopen the test.

- **One change from the ORDER's pass rule.** The ORDER's pass needs the three bars and one off-panel answer on `lb`. This sheet also needs `c0` to fail bar 1, bar 3 and the off-panel line. The change can turn a PASS into ANYTHING ELSE and never the reverse. Decision review by the top [claude] session after the first fitness read: a gain the control also shows is not the look-back's (L-010).

The smoke of I3 is a pre-flight. Its losses and replies are not readings and are not quoted as results.

TEST FITNESS: NOT YET REVIEWED
