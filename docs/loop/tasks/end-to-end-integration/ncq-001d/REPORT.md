# NCQ-001D: native writer/copy margins and bounded geometric moves

Status: **PASS_NATIVE_MARGIN_CENSUS; PASS_FINITE_COORDINATE_SCREEN; NO_LEARNED_FIX**.
Date: 2026-11-30. ARM64 owner Mac; isolated checkout `~/uor-r4-ncq-006b` pinned to `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Fixed source and baseline

Retained Gate0c pointer checkpoint SHA-256:
`672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256:
`a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Pool B dataset SHA-256:
`e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
Frozen replay digest:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
All 64 fact replies and 128 EOS decisions preserved (59/64 exact facts, 128/128 natural EOS) while diagnostics are enabled. Entire serialized conversation array identical to original baseline.

## Native election margins

At each first-divergence or matched-success position, the exact native scalar Q15 head-dot and `kv_mix` operator were applied to the frozen prepared hidden state. Target-vs-winner margins are signed in native integer score units. Copy contribution is the difference between mixed and raw margins, not an independent raw copy score.

| Doc | Case | Level | Raw margin | Copy contribution | Mixed margin |
|---:|---|---|---:|---:|---:|
| 0 | powder notebook, success | fine | 0 | 0 | 0 |
| 1 | sheep notebook, success | fine | 0 | 0 | 0 |
| 16 | hair spelling, failure | coarse | -78,124 | +66,631 | **-11,493** |
| 17 | safely spelling, failure | coarse | -59,641 | +59,093 | **-548** |
| 32 | decide notebook, failure | fine | -13,386 | +8,399 | **-4,987** |
| 33 | agreed notebook, failure | fine | -15,111 | +9,687 | **-5,424** |
| 48 | leave spelling, failure | coarse | -57,818 | +51,085 | **-6,733** |
| 49 | list spelling, success | fine | 0 | 0 | 0 |

Copy helps all five failing continuations but leaves target losing. Earlier NCQ-001C showed disabling copy at one election recovers none of five and breaks the successful `list correctly` control. Do not globally suppress copy.

## Bounded existing-parameter coordinate experiment

For each of eight states, screened the 1,024-dimensional target coarse-centroid row or fine-readout token row through a single coordinate modification on a disposable *model clone*. Tested magnitudes ±{1,16,256,4096,32767}, clamped to i16. Evaluated actual prepared integer scores after each changed candidate; 10,240 evaluated candidates per state, 81,920 total. This is *not* optimizer training, a retained model write, a proof of globally best move, nor a source-conditioned generalizable policy. The search explicitly knows the expected token.

| Doc | Level | Initial margin | Best improvement | Resulting margin | Best index/delta |
|---:|---|---:|---:|---:|---|
| 0 | fine | 0 | 0 | 0 | 0/-1 |
| 1 | fine | 0 | 0 | 0 | 0/-1 |
| 16 | coarse | -11493 | +4318 | -7175 | 675/+32767 |
| 17 | coarse | -548 | +548 | 0 | 7/-32767 |
| 32 | fine | -4987 | +3841 | -1146 | 675/+32767 |
| 33 | fine | -5424 | +3339 | -2085 | 675/+32767 |
| 48 | coarse | -6733 | +3705 | -3028 | 675/+32767 |
| 49 | fine | 0 | 0 | 0 | 0/-1 |

A zero margin remains subject to deterministic tie order. No actual output change was measured for a proposed parameter move, and no new full-panel updated-checkpoint replay was executed. Consequently even doc 17 is not qualified as a recovered reply. Four of five failures cannot be fixed by any single tested coordinate move because the best remaining margins stay negative.

The repeated best coordinate index 675 for several cases suggests correlated high-gain coordinates in the frozen target head, but does not demonstrate the feasibility, safety or training accessibility of a joint update. Do not assume a multi-coordinate combination passes the retained qualification gates.

## Execution and preservation

Release native replay and each candidate projection were run on the owner Mac. No Wick GPU used. Native regression: **120/120 passed**, zero failures. `git diff --check` passed.
Evidence remains outside Git in `~/uor-r4-ncq-inputs/`:
- `ncq001d.stderr`, `ncq001d.json` for score-margin census
- `ncq001d-moves2.stderr`, `ncq001d-moves2.json` for the coordinate experiment
- release build log `/tmp/ncq001d-moves-build2.log`
- regression log `/tmp/ncq001d-regression.log`

Original `main` and retained checkpoint unchanged. Source diagnostics remain uncommitted in the isolated checkout. Do not promote experimental code to production.

## Consequence and next step

**NCQ-001E: bounded, coordinated geometric margin acquisition** using the actual native head arithmetic and source state. Evaluate small joint sparse moves with paired successful controls, identify if a *shared* update rather than an oracle target-specific adjustment can restore first-divergence behavior, and run complete frozen retained panels on a disposable model copy. Test native optimizer reachability, exact integer displacement, and whether context/continuation obligations are actually learned. Preserve no-matmul/no-squash and existing D94 frozen qualification gates.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]