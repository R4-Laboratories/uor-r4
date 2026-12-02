# NCQ-001G: Native continuation-obligation gradient reachability

Status: **PASS_FROZEN_REPLAY_PARITY; PASS_FINITE_HEAD_CREDIT_REACHABILITY; NO_NEW_LEARNING_RULE; NO_GPU_QUALIFICATION**.

Date: 2026-11-30. Owner Mac ARM64, isolated development source `~/uor-r4-ncq-006b`. Source pin `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Sources and authority

Reopened and checked the current `CHARTER.md` (§3 geometry-only, no squashing or matmul, D84 CPU research separately authorized/scanned), `PLAN.md` (D94 Gate 0 and freeze, active), and the actual native `ButterflyV4Model::step`, `ButterflyV4Prepared::step_greedy`, `loss_and_grad_64`, and `gate0b-replay` implementations.

The retained Gate0c checkpoint remains the frozen training/serving baseline. This study performs **only a diagnostic read of its exact native hidden states and integer head gradients**. It does not update any model parameter, train, write a checkpoint, modify serving, use a GPU, or satisfy D94's GPU qualification bar.

Checkpoint SHA-256:
`672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256:
`a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Gate0c dataset SHA-256:
`e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.

## Registered states and task

The three existing successful controls: doc 0 powder notebook, doc 1 sheep notebook, doc 49 list spelling.
The five first-divergence failures: docs 16 hair, 17 safely, 32 decide, 33 agreed, 48 leave.

The expected continuation at the registered point is either ` in` (notebook) or ` c` (spelling). A teacher-forced original expected prefix replays the exact original native session to the first missing continuation token. The probe independently checks the native reference `ButterflyV4Model::step` and prepared fast-path scalar scores. The existing contextual read and copy gate are active, and the checkpoint is unchanged.

At a coarse mismatch, the exact mixed 64-way coarse score population is available directly from native `model.step`. At a fine mismatch or success, the diagnostic-only `ButterflyV4Prepared::ncq_fine_scores` reconstructs the 64 scores in the correct cell, using the same integer scalar head dot products and `kv_mix` copy mechanism. The native `loss_and_grad_64` returns integer target and winner score gradients. The read-only probe computes the direct target-head coefficient gradient product with the native fixed-point shift, counting nonzero versus rounded-away coordinates. These counts are **direct score-to-writer adjoint reachability**, not optimizer moment survival, multi-step BPTT, or a counterfactual update.

## Actual native observations

| Doc | Population | Election level | Required token | Current first token | Target vs winner score margin | Target score gradient | Winner score gradient | Nonzero direct head-gradient coordinates | Rounded-away direct coordinates |
|---:|---|---|---|---|---:|---:|---:|---:|---:|
| 0 | powder success | fine | ` in` | ` in` | 0 | -874624 | -874624 | 1024 | 0 |
| 1 | sheep success | fine | ` in` | ` in` | 0 | -400960 | -400960 | 1024 | 0 |
| 16 | hair failure | coarse | ` c` | `.` | -11493 | -781888 | 32044 | 1024 | 0 |
| 17 | safely failure | coarse | ` c` | `.` | -548 | -303424 | 28575 | 1024 | 0 |
| 32 | decide failure | fine | ` in` | `.` | -4987 | -868928 | 24178 | 1024 | 0 |
| 33 | agreed failure | fine | ` in` | `.` | -5424 | -928960 | 23677 | 1024 | 0 |
| 48 | leave failure | coarse | ` c` | `.` | -6733 | -671040 | 29016 | 1024 | 0 |
| 49 | list success | fine | ` c` | ` c` | 0 | -127552 | -127552 | 1024 | 0 |

All five failures exhibit `winner_score_gradient - target_score_gradient > 0`, the correct score-level sign for descent to close the required-vs-winner margin (holding the upstream state and competing score population fixed). All 5 × 1024 direct target coefficient products are nonzero after the native fixed-point shift. The same 1024/1024 nonzero count holds in each successful control. A successful control's target score gradient is **not zero**, so an indiscriminate target-support learning policy can move already correct logits.

A finite score-level gradient direction is **not** equivalent to a legal geometric acquisition update after mixed-head gradients, optimizer moments, clipping, and multi-token state interactions. The earlier NCQ-001F single cold optimizer update from 16 Pool A examples did not repair any of these five failures and regressed retained behavior at higher Q8 rates. This experiment does not overturn that negative result.

## Replay and verification

The original complete 64-conversation Pool B replay was executed with the observation gate `R4_NCQ_OBLIGATION=1` and no parameter updates. It yielded 59/64 exact fact replies, 128/128 natural EOS completions, and exact original replay digest:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.

The complete serialized conversation objects matched the original baseline. All **120/120 native-vector tests passed**, zero failed. `git diff --check` passed. Original checkpoint SHA-256 rechecked byte-identical; original `~/uor-r4` main checkout unchanged.

Private evidence:
- `~/uor-r4-ncq-inputs/ncq001g-signal.stderr`, SHA-256 `c469cfa81701c0298f57fadb6a01a3c87033c1d474d13eaad306335bf54e8ca5`
- `~/uor-r4-ncq-inputs/ncq001g-signal.json`, SHA-256 `d170e1aefa430a3d192ea8cf8000b5ed3bfa1bf5f9d1442f36b7e9bf2c4f0f9f`
- `/tmp/ncq001g-native-tests.log`
- Current isolated source diff SHA-256 `8cd4a4104f8396252b14d1a3296b079110c3150b02a397052d5776deb5d5cfe4` is **pre-final diagnostic amendments**, not a seal of final code.

## Conclusion and next constrained step

**The immediate absence of native score gradient or integer direct writer-credit survival is NOT the explanation for these five first-divergence failures.** The correct continuation is behind a negative coarse or fine margin, but native supervised loss already supplies nonzero score-gradient signals pointing in the correct direction. The open problem is **coordinating acquisition across contexts**, preserving already correct output and understanding interference through the input embedding, carry, read projections and copy gate.

Do not implement a new hand-coded continuation oracle. Before attempting more training, isolate the native positive/negative score-credit components and gate interactions on held-success and held-failure states; test a registered, task-conditioned *geometric* credit allocation that can be computed from available source/continuation state rather than from the known correct target token at inference. Verify its optimizer reachability and complete retained panels on disposable copies under D84/D94, including a negative control.

No production fix, architecture pivot, gradient replacement, checkpoint write, GPU training, PR code merge or promotion is authorized by this study.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]