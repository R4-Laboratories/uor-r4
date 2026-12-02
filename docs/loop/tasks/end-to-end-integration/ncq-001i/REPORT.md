# NCQ-001I: Hierarchy-aware coarse-credit masking finite diagnostic

Status: **PASS_FROZEN_REPLAY_PARITY; PASS_FINITE_HIERARCHY_MASK; NO_TRAINED_UPDATE; GPU_QUALIFICATION_OUTSTANDING**.

Executed 2026-12-01 on owner's ARM64 Mac through Remote Desktop Commander.
Isolated development checkout: `~/uor-r4-ncq-006b`; source pin `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Contract and provenance

Governance: `CHARTER.md` §3, D84/D94 geometry, no squashing/softmax, no dense GEMM, native persistent integer state, GPU-first qualification. This is a bounded **read-only CPU diagnostic**, *not a native optimizer change or training programme*. The target coarse cell is derived from the supervised next token in the original training objective (teacher-forced only); no target-token inference oracle is introduced.

Retained Gate0c checkpoint SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Original tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Original Gate0c dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
Frozen replay digest: `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.

## Registered rule under test

Given the existing native 64-way hierarchical mixed coarse scores `s_c`, native target coarse cell `c*` supplied **only in teacher-forced training**, and deterministic admissible greedy coarse election `c_hat`:

- **Control**: `dc = loss_and_grad_64(s_c,c*)` (unchanged).
- **Diagnostic mask**: if `c_hat == c*`, set `dc=0` across all 64 coarse scores. Otherwise leave `dc` unchanged.
- The 64-way **fine** score-gradient vector `df` is unaffected by this mask.
- Source selection, copy-gate values, persistent memory and forward serving are unchanged.
- This is a **score-gradient mask**, so the eventual production implementation would also have to account for all associated coarse-to-copy, coarse-to-head and coarse-to-trunk pathways. Merely zeroing a coarse centroid's parameter gradients is not equivalent. The current experiment does not implement or qualify those downstream effects.

The tested observability uses `ButterflyV4Prepared::ncq_coarse_scores`, `ncq_fine_scores`, the existing exact `loss_and_grad_64`, native `ButterflyV4Prepared::step_greedy`, and Q15 score-to-head gradient arithmetic on the frozen state.

## Matched frozen registered states

| Doc | Role | Expected continuation | Native token | Correct coarse? | Coarse L1 before | Coarse L1 masked | Fine L1 retained |
|---:|---|---|---|---|---:|---:|---:|
| 0 | Successful notebook control | ` in` | ` in` | yes | 100,023 | 0 | 950,328 |
| 1 | Successful notebook control | ` in` | ` in` | yes | 98,123 | 0 | 468,480 |
| 16 | Hair spelling failure | ` c` | `.` | no | 854,495 | 854,495 | 119,855 |
| 17 | Safely spelling failure | ` c` | `.` | no | 371,679 | 371,679 | 184,107 |
| 32 | Decide notebook failure | ` in` | `.` | yes | 231,627 | 0 | 934,675 |
| 33 | Agreed notebook failure | ` in` | `.` | yes | 227,508 | 0 | 991,720 |
| 48 | Leave spelling failure | ` c` | `.` | no | 756,201 | 756,201 | 65,994 |
| 49 | Successful spelling control | ` c` | ` c` | yes | 277,396 | 0 | 186,694 |

Aggregate at these registered teacher-forced positions:
- **8/8** exact finite rule evaluations.
- **5/8** already-correct coarse elections: coarse mixed-score gradients all masked, while fine gradients remain nonzero.
- **3/8** incorrect coarse elections: original coarse gradients preserved exactly, ensuring that the rule does not suppress the learning signal for the known coarse failures.
- Sum coarse mixed-score-gradient L1 removed: **934,677**.
- Sum original coarse mixed-score-gradient L1 retained where coarse failed: **1,982,375**.
- Sum fine mixed-score-gradient L1 retained: **3,901,853**.
- Direct target writer gradient counts: masked coarse 0 on the five correctly elected states, and unchanged nonzero on three coarse failures; fine target gradients remained nonzero on all eight.

## Controls, tests, and preservation

A new test `ncq_hierarchy_mask_finite_negative_controls` verifies correct-cell masking and, critically, **wrong-cell and deterministic tie-loser controls retain their original coarse gradients**. The prior tests `ncq_copy_gate_adjoint_exact_parity` and `ncq_correct_coarse_elections_have_opposed_calibration_credit` remain retained.

The complete 64-conversation held-out Pool B replay was executed with diagnostics enabled. Full exact replay digest and every serialized conversation object matched historical frozen baseline: **59/64 exact first replies, 64/64 partner replies, 128/128 natural EOS**. This confirms that instrumentation did not alter forward behavior; it is not an improvement claim.

Native-vector regression suite: **123/123 passed**, 0 failed; `git diff --check` passed.
Retained model hash matched and original `~/uor-r4` main checkout was clean and unchanged.

Private evidence on Mac:
- `~/uor-r4-ncq-inputs/ncq001i-mask.stderr` SHA-256 `9d3017bb98001b2d89d8b3eb41377cc88e7a519f53e7c39901fd586be7660ea7`.
- `~/uor-r4-ncq-inputs/ncq001i-mask.json` SHA-256 `80fe31d16d8c6317e43a875186fb18e6d616e19e06721b196f808bce70b63a54`.
- `/tmp/ncq001i-native-tests.log`.
- Uncommitted full isolated diagnostic source diff SHA-256 `e0471d4464cececcb3e2e83165b6c73386ec1b3e438168fef2e4a5623a2d3c90` at report creation.

## Research conclusion and the next qualification

This supports a **mechanism-localized candidate for redistributing training credit between the two levels of R4's existing hierarchical geometric writer**, rather than a new architecture or oracle at inference. It removes native square-loss score calibration credit only where the relevant coarse decision is already correct, while preserving the fine continuation learning signal.

It does **not** establish improvement in task acquisition, retained model accuracy, full reverse-mode gradient correctness, optimizer reachability, teacher-forced long-sequence behavior, or GPU parity. The gate must not be promoted on finite credit arithmetic alone.

**NCQ-001J**: first implement a separately scanned native research function to carry the gating through the *entire backward step*, including coarse copy-gate gradients, hidden-state transport and optimizer; compare original versus masked gradients on bounded matched success/failure fixtures, include wrong-coarse and tie-loser negatives, and verify finite differential parity before any training. Only afterward, under D84/D94, consider an owner-qualified disposable shared parameter update and frozen full-panel self-fed gate. Preserve all baseline negatives and never replace the geometry with dense neural components.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]