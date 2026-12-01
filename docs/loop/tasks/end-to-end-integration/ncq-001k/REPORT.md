# NCQ-001K: Hierarchy-aware coarse-credit masking shared-update negative result

Status: **PASS_NATIVE_FINITE_EXECUTION; FAIL_MASKED_SHARED_ACQUISITION; FAIL_HIGH_RATE_RETENTION; NO_PROMOTION**.

Date: 2026-12-01. Owner ARM64 Mac, isolated worktree `~/uor-r4-ncq-006b`, source pin `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Mechanism and mathematical qualification

NCQ-001J demonstrated that one position-scoped coarse-adjoint mask propagates through native backward, carry, source/copy gate and optimizer while leaving incorrect coarse elections unchanged.

NCQ-001K extends the *same* registered conditional rule to every supervised position of a bounded training document via `ncq_accumulate_all_correct_coarse`: compute mixed coarse scores, elect the admissible coarse winner using the native deterministic integer tie rule, and, **if and only if** it equals the supervised target coarse cell, zero the full 64-entry coarse-score gradient. The fine-score gradient and its original native operator are not changed. The rule runs exclusively in training backward; serving sees no target oracle, modified router or masked scores.

**Mathematical limitation:** The intervention is a deliberately stopped-gradient, hierarchy-conditioned credit allocator. It does not equal the ordinary derivative of the original Hui–Belkin rescaled-square objective because the reported forward loss remains unchanged. Integrability of the resulting global vector field has **not been proved**. The sign-conditional switch is discontinuous at election boundaries, and the original loss calibration supplies nonzero gradients even for already-correct cells. Accordingly, this investigation qualifies only native computability and empirical single-step behavior, not a new lawful conservative loss or a globally integrable objective.

## Matched experimental contract

Exact Gate0c checkpoint SHA-256:
`672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256:
`a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Pool B data SHA-256:
`e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.

Both arms use exactly the same **16 selected Pool A training documents**, one native gradient accumulation, **292 supervised positions**, the original pretrained frozen checkpoint, a freshly zeroed integer AdamW state, fixed optimizer seed 20261130, WD shift 20, epsilon 16, sparse skip and PKM key learning enabled. Learning-rate Q8 arms `256`, `2048`, `8192`. The only changed dimension between native-control and masked arms is whether the coarse adjoint is stopped at already-correct coarse elections. This is a **single cold update**, not replication of the original historical optimizer moments, and gradients are not averaged over supervised tokens.

Each updated model remains a disposable in-memory clone. It is evaluated on **all 64 self-fed held-out Pool B conversations**, using the original client protocol and natural EOS. No original trained checkpoint is overwritten or promoted. Pool B targets are never used to compute the shared update.

## Actual held-out results

| Q8 LR | Native exact facts/64 | Mask exact facts/64 | Native partner/64 | Mask partner/64 | EOS both/128 | Previously failed facts recovered by mask | Previously correct facts lost by mask |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 256 | 59 | 59 | 64 | 64 | 128 | 0 | 0 |
| 2048 | 58 | **57** | 64 | 64 | 128 | 0 | 2 (docs 0, 49) |
| 8192 | 50 | **44** | 46 | **42** | 128 | 0 | 15 (docs 0,1,14,15,26,27,30,31,46,47,49,58,59,62,63) |

Frozen unmodified baseline: **59/64 exact facts, 64/64 partner answers, 128/128 natural EOS**.

The masked arm did **not** repair any of the five historical first-divergence failures at any learning rate. It worsened retention relative to both the baseline and the matched unchanged-native update at higher rates.

### Matched persistent-parameter effects

Same 292 supervised positions and same pre-update reported loss accumulator **621,662** across the arms, although the masked vector is not the original loss derivative.

- Q8 256: native coarse coefficients moved 44,990, masked coarse moved **0**; fine coefficients moved 160,907 in both; input embedding moves native 184,485 versus mask 169,235. The two updated model hashes differ.
- Q8 2048: native coarse moved 64,215, masked coarse moved **0**; fine moved 722,322 in both; embeddings native 226,209 versus mask 225,001.
- Q8 8192: native coarse moved 64,755, masked coarse moved **0**; fine moved 1,069,963 in both; embeddings native 227,155 versus mask 226,404.

The zero moved coarse coefficients indicate that the mask eliminated coarse-centroid updates for the supervised positions in this bounded Pool A sample. This is a significant mechanistic intervention, not a useful accuracy gain.

The original and masked updated checkpoint computations differ (distinct full replay digests and copy/gating measurements); **generated fact and partner text is identical between the two at Q8 256**. At higher rates, the masked arm changes text and damages additional existing successes.

## Verification and evidence

The native Rust release build passed, the full standard `uor-r4-native-vector` unit suite passed **123/123** with zero failures, and `git diff --check` passed.
Original `~/uor-r4` main checkout was clean and unchanged. Frozen checkpoint SHA-256 was reverified unchanged.

Private Mac evidence:
- `~/uor-r4-ncq-inputs/ncq001k-masked256.json` SHA-256 `8080aa8952627962017aa6a641ffb4426d27776c9fa91f6a85860f8488d65b75`
- `~/uor-r4-ncq-inputs/ncq001k-masked2048.json` SHA-256 `283a26ce75ba07350d32af5e133c9b63313cd0b2dd1e3a4fa4ca25bfefb18d81`
- `~/uor-r4-ncq-inputs/ncq001k-masked8192.json` SHA-256 `ee26e7f414723beafaeed07c2e4b933eabddfdba8ce0da7c11af23b8f057c191`
- Matched native Q8 LR control JSONs from NCQ-001F: `ncq001f-lr256.json`, `ncq001f-lr2048.json`, `ncq001f-lr8192.json`.
- `/tmp/ncq001k-native-tests.log`.
- Current isolated source diff SHA-256 `825a4f49d61907a7634a3da75e54ecb4f5cf99295e030b12a3b9f1b742aa1fba`.

No full-corpus training, rented compute, Wick GPU work, production source merge or model promotion occurred. This is a D84-style CPU development pilot, not D94 GPU qualification.

## Research conclusion and next decision

**The tested global coarse-credit masking rule is rejected as an acquisition fix in this configuration.** It does not recover missing continuation behavior and compromises retention at higher rates. The earlier NCQ-001H observation of coarse-calibration gradient conflict remains true, but removing that conflict by hard masking is not sufficient, and may erase useful coarse support / disrupt other shared-state learning.

The next scientifically informative target is to decompose **why full-model learning updates change the contextual representation in harmful ways while two-array writer-only updates preserve behavior yet make no progress**, particularly the attention read, source-key lookup, gate and recurrent carry. A useful narrow experiment would compare matched isolated optimizer updates for source-read/copy versus trunk/carry and input embeddings, retaining frozen Pool B self-fed scores. Do not repeat global mask sweeps without a new mathematical mechanism and registered negative controls. Train/serve operator parity and D84/D94 governance remain mandatory.

No model promotion, change to the geometric architecture, softmax, dense matmul or blanket copy suppression is authorized by this result.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]