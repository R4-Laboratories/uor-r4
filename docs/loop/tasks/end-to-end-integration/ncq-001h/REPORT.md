# NCQ-001H: Native shared-row credit alignment and continuation interference

Status: **PASS_FROZEN_REPLAY_PARITY; PASS_NATIVE_COPY_ADJOINT_PARITY; PASS_FINITE_SHARED_ROW_CENSUS; SCORE_CALIBRATION_CONFLICT; NO_ACQUISITION_PROMOTED**.

Research date: 2026-11-30. Native CPU development on the owner's ARM64 Mac through Remote Desktop Commander.
Isolated worktree: `~/uor-r4-ncq-006b`, pinned base SHA `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Governed scope

Reviewed the actual `CHARTER.md` and `PLAN.md` (D84 and D94, no squashing, no dense matmul, one native integer model state). This is a read-only frozen-state gradient diagnostic, not owner-qualified GPU model training. All control samples are original Gate0c Pool B. No data augmentation, new learning mechanism, checkpoint write, GPU run or main-checkout edit.

Frozen checkpoint SHA-256:
`672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256:
`a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Dataset SHA-256:
`e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
Frozen replay digest:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.

## Actual native diagnostic

The same eight registered first-divergence / matched-success states as NCQ-001G were replayed on the frozen checkpoint:

- Success controls: 0 (powder notebook), 1 (sheep notebook), 49 (list spelling)
- Failures: 16 (hair spelling), 17 (safely spelling), 32 (decide notebook), 33 (agreed notebook), 48 (leave spelling)

The native `ButterflyV4Model::step` obtains the exact coarse score population. The prepared path `ncq_fine_scores` reconstructs the exact target-cell fine score population, with native `kv_mix` and the retained source copy gate. Existing `loss_and_grad_64` supplies the mixed-score gradient. The writer receives **`KvCopyGrad::mix_backward`'s copy-gate-scaled head-score gradient**, then the native Q15 + dimension-dependent fixed-point head-adjoint shift. This corrects the earlier preliminary measurement that had not yet applied the copy-gate backward scale.

The added test `ncq_copy_gate_adjoint_exact_parity` compared the native `KvCopyGrad::mix_backward` against the scalar rounded formula at six gate settings and nine incoming gradients (54 checks, including signed large and small values): PASS.

The added `ncq_correct_coarse_elections_have_opposed_calibration_credit` test verifies the signed target score gradients at the four observed notebook coarse scores under the actual native Hui–Belkin rescaled-square loss (`pos_weight_k=64`): PASS.

On the frozen eight documents, direct target-writer first-moment recurrence reachability after copy scaling and integer rounding is nonzero in **5,117 of 5,120** coordinates across the five failures, with cold integer moment state assumed zero. This is not a count of *full parameter optimizer updates*, not historical trained moments, and not all causal paths through the network.

## Crucial coarse-score calibration finding

All four notebook controls/failures already elect the correct coarse cell 0. Yet that cell's target scores straddle the loss's fixed Q15 target of 32,768:

| Doc | First-reply outcome | Coarse target score | Native mixed target score gradient `64*(score-32768)` |
|---:|---|---:|---:|
| 0 | correct powder reply | 32,060 | -45,312 |
| 1 | correct sheep reply | 32,174 | -38,016 |
| 32 | incomplete decide reply | 35,407 | +168,896 |
| 33 | incomplete agreed reply | 35,691 | +187,072 |

The loss requests *increasing* the first two scores and *decreasing* the latter two scores even though **all four correctly elect cell 0**. It is numerical score calibration rather than an error of coarse-cell classification. This is an actionable source of shared-row gradient competition, not yet proof that it caused acquisition failure or that zeroing correct-cell gradients is safe.

## Fixed-point shared-row sign census

At each of 1,024 target-row coordinates, gradients from original success cases were summed and compared with gradients from original failed cases addressing **the same persistent parameter row**. Pairwise sign groups were counted using exact integer addition and comparisons (no float, dot product or dense matmul). A zero means either aggregate is zero. Both coarse and fine levels were observed at every state, even when only the other level was mis-elected.

| Shared learned row | Success docs | Failed docs | Aligned coordinates | Opposed coordinates | Zero |
|---|---|---|---:|---:|---:|
| Notebook coarse row 0 | 0, 1 | 32, 33 | **215** | **809** | 0 |
| Notebook fine row 36 (` in`) | 0, 1 | 32, 33 | **814** | **210** | 0 |
| Spelling coarse row 1 | 49 | 16, 17, 48 | **803** | **221** | 0 |
| Spelling fine row 115 (` c`) | 49 | 16, 17, 48 | **813** | **211** | 0 |

The sharpest conflict is in **notebook coarse row 0**, where the observed held-success and held-failure gradient aggregates oppose one another on **809/1,024 coordinates (79.0%)**. This occurs while the actual notebook mistakes happen at the fine-election boundary.

For notebook fine row 36, the two groups' aggregate gradients agree in 814 coordinates and oppose in 210, so the direct fine writer credit is **mostly compatible**, not globally contradictory. Within the 210 opposing coordinates, the successful-gradient group's net sign wins 86 and the failure-gradient group's net sign wins 124. The coarse row 0 failure-group gradient L1 is 4,670,679 units against 1,095,021 for the success-group aggregate; these are not normalized by exposure or importance.

The spelling control and spelling failures also mostly align on their shared coarse row 1 and fine row 115 (803/1,024 and 813/1,024 respectively), but nonzero opposition exists.

**Interpretation:** the existing fixed-target squared loss produces *avoidable-looking* competition at a coarse layer already correctly elected, whereas the fine continuation problem has a different gradient-alignment profile. This suggests testing a separately registered criterion that distinguishes correct coarse election from unfinished fine continuation, without inventing a hard-coded token oracle at inference.

## Actual controls and evidence seals

The complete frozen 64-conversation replay with instrumentation exactly matched historical checksum and all serialized conversations: **59/64 exact first replies**, **64/64 partner replies**, **128/128 EOS**.

All **122/122 native-vector Rust tests passed**, including the two new diagnostic-only arithmetic tests. `git diff --check`: PASS. Model SHA-256: unchanged. Original `~/uor-r4` main checkout: clean and unchanged.

Private Mac evidence:
- `~/uor-r4-ncq-inputs/ncq001h-both.stderr` SHA-256 `bfd48ce3d751b0d84987d055c4e3e7803ba7539e37ed3c5474e028d4e84eeb77`
- `~/uor-r4-ncq-inputs/ncq001h-both.json` SHA-256 `89dd790a60d559f0175f805cc349509fad98ff0f86c166acb3732a61b8c7efd8`
- `~/uor-r4-ncq-inputs/ncq001h-pairs.json` SHA-256 `ec8e524dd03d747d791289c48c3c3e556458c1463a1be91cca459c90ece5c850`
- `~/uor-r4-ncq-inputs/ncq001h-pair-analysis.jq` SHA-256 `e89aeb699c6809ba394279ae53176982cc143279b5381b777d64ab3cb99cfe3b`
- `/tmp/ncq001h-final-native-tests.log`
- Isolated source diff SHA-256 including prior diagnostics and two new tests: `1e4da769a377d5bd1af27315e5e95eb9bbbea43f476a27bc137f59f1e259b68e`

There is a scope distinction between direct Q15 target-row parameter-gradient calculations and full model backward/optimizer updates. The former are qualified here; the latter require separate admitted study.

## Next registered experiment (NCQ-001I)

Develop a **named, separately scanned native diagnostic** for hierarchy-aware source-conditioned acquisition: compare an unchanged native-loss arm with a *coarse-credit masking* arm at positions where the supervised target coarse cell is already elected, while preserving fine loss, source provenance, all historical negative controls, and actual native inference. This rule may use supervised targets only during **training**, never as an inference-time oracle.

First run finite CPU development-gradient and optimizer-reachability tests with negative controls and no checkpoint mutation; only upon proper D84/D94 authorization should a shared-model acquisition update and full retained self-fed qualification proceed. Reject changes that damage existing correct fact, frame, copy or EOS behavior. GPU-first qualification remains authoritative.

No production change, architecture replacement, wide-corpus training, rented compute, code merge or checkpoint promotion is authorized by this study.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]