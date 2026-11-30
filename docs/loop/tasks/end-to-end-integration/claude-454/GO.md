# Pre-run review and go decision (`claude-454`, the conversation look-back run)

- **Lab:** `claude`
- **Date:** 2026-11-30 (UTC)
- **Roadmap item:** `end-to-end-integration` (References #176, #24)
- **Decision:** **GO**, taken by the `[claude]` top session under CHARTER §5.1 and §5.10 after its own pre-run review and the non-author `TEST FITNESS: FIT` in [FIT.md](FIT.md). Logged for Casey, who can reverse it.
- **Owner's words in chat, verbatim:** "Yes, run it" (`2026-11-30T02:45:19Z`), in answer to "Run the look-back test as laid out — yes, or not yet?". On compute: "you may rent vast gpu's if you need as much as you need to complete this work".
- **The lab's reading, not the owner's words:** the yes releases this one run of this one test. It releases no Studio listing, no public hosting of a Butterfly file, no milestone change and no ruling on CHARTER §3.3.

## Pre-run checklist

1. **Whole-project chain.**
   - M2 counts complete correct replies on one saved model. Every finished arm of `claude-448` gives `0` of `256` told-fact replies.
   - [claude]'s diagnosis: the model keeps no record of the conversation. Two conversations that last differ `58` tokens before the reply get the same `48` reply tokens.
   - The free check cleared its bar: the read names the right next reply token, where saved `f0` picks wrong, on `22,358` per million reply targets against a bar of `20,000` ([evidence/lookback-count-f0.json](evidence/lookback-count-f0.json)).
   - This run asks one thing: when the model is handed that read at its input, does it learn to use it.
2. **Tools and inputs.**
   - **Code.** Library, trainer and both CUDA kernels at `c7d01437382434ed6986c49c3e10db0c5d4c761a`; one more test at `0aec49488f151da375a158718221e4e41112ced5`. Two fresh-context code reads: `PASS WITH LOW` each ([FIT.md](FIT.md)).
   - **Parity.** GPU against CPU on `40` finite runs, `20` of them with a non-zero table: `0` diffs ([evidence/finite-454.json](evidence/finite-454.json)). The run repeats this gate on the pod before any arm starts.
   - **Native space (D85).** One `i16` Q15 state and one set of operators for training and serving; the read is one function called by the trainer, the scorers and the serving session. Replay oracles in this run: the parity gate, the batch-`192` prefix against the saved control's log, the untrained arms printing equal losses, the CUDA-against-CPU replay fixture, and the client against the scored free-run path (I8).
   - **Inputs.** `STAGE_OK` on the pod at `2026-11-30T04:01:29Z`: the eleven files hash to the trainer's pins; the corpus folder holds exactly the seven named files; no `dev-test` name is on the pod. Sources: the seven corpus files and `heldout.u16` from Wick ZFS, `tokenizer.json` from Wick, the two `m2-fresh256` files from the project store.
3. **What a pass and a fail unlock.** [SHEET.md](SHEET.md) §4. A pass leads to one full-size build with the look-back, put forward for the Studio; a listing still needs the owner's word. Anything else leads to a stop: no further memory, band or window variant, the replies shown in words, and an account of what [claude] does not understand. Neither outcome leads to another run of this test.
4. **Non-author FIT.** `TEST FITNESS: FIT` and `SCRIPT VERDICT: PASS`. Two full reads said `NOT FIT`; every finding was applied; a third reader confirmed the last four fixes from the diff. The record is [FIT.md](FIT.md).
5. **Compute lease and caps.**
   - One Vast `2 x RTX 5090` pod, `vast-63260412`, Alberta, `$2.042/h`, created `2026-11-30T03:47:11Z` through `scripts/pod/uor-pod`.
   - Lease `claude/c454`, GPUs `0` and `1`, until `2026-11-30T15:47:11Z`.
   - `uor-pod status` at `04:00` UTC: `1` pod of `4`, `$2.04/h` of `$8.00/h`.
   - A completion watcher runs on the laptop. Results go pod to laptop to Wick with hashes compared; stage saves go to Wick only, so the laptop disk does not fill. The pod is deleted when the results are saved (L-004). A healthy run is not cancelled for time: the lease is renewed.

## Changes from the ORDER, each a decision review by the top [claude] session

- **Batch `170` for both arms** (ORDER Amendment 1).
- **A pass also needs the control to fail** (ORDER Amendment 2).
- **The host check runs beside the GPU run, not before it** (ORDER Amendment 4). It is not in the ORDER's cancel probe. The table's wiring is covered before any arm starts by the parity gate, the smoke and the equal untrained losses. The host check's reading is used when a result is classified.

## Open rule question

- The V4 head (`block_head_dots_64`) and its memory route (`block_pkm_head_route`) are hand-written dense loops. Whether they break CHARTER §3.3 is the owner's to rule, and the owner has not ruled.
- Every reading of this run is therefore **diagnostic only**. A full-size model that follows a pass is not called a milestone model while those loops are in it.

## On-pod pre-flight and launch

Written after the launch, in a later commit: the smoke's `SMOKE_OK` line, the launch commit, the start time and the first lines of both arms.
