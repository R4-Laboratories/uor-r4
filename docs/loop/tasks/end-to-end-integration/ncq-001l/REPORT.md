# NCQ-001L: Native subsystem isolation of acquisition interference

Status: **PASS_NATIVE_SUBSYSTEM_ABLATION; PASS_RETAINED_CONTROL_REPRODUCTION; TRUNK_LAYER_INTERFERENCE_IDENTIFIED; NO_ACQUISITION_IMPROVEMENT**.

Executed 2026-12-01 on owner's ARM64 Mac using Remote Desktop Commander. Isolated research checkout `~/uor-r4-ncq-006b`, source pin `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Contract and inputs

- Strict integer geometry under `CHARTER.md` §3 and D84/D94. No transformers, softmax, matrix multiplication, external GPU, or production inference changes.
- Retained Gate0c checkpoint SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e` (verified unchanged).
- Tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
- Pool B dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
- Frozen 64-conversation reference: 59/64 exact facts, 64/64 partner replies, 128/128 natural EOS.

Every arm uses exactly the same 16 Pool A conversations registered in NCQ-001F, 292 supervised positions, **one** native `accumulate_sequence_grad` gradient accumulation on the frozen checkpoint, **one** integer AdamW step on an in-memory clone, zero-initialized optimizer moments, seed 20261130, weight-decay shift 20, epsilon 16, sparse skip and PKM key training. The gradient/loss and optimizer precede the subsystem selection and are identical for all arms at a given learning rate. **No optimizer-history reconstruction, extended training, checkpoint save, or GPU qualification was attempted.**

The diagnostic `R4_NCQ_SUBSYSTEM` constructs each selected model from the frozen checkpoint and copies *only the named parameter arrays* from its full native-updated clone. It retains the updated step counter consistently. This avoids modifying the optimizer itself and provides an interpretable parameter-family counterfactual. The original native checkpoint is not written or replaced.

## Registered parameter groups

- `read`: the entire `KvRead` subsystem (norm, projections Wq/Wk/Wv, output gain, pointer copy gate).
- `read_no_copy_gate`: all KV read parameters updated, original copy gate retained.
- `copy_gate_only`: original read except learned copy-gate weights/bias.
- `embeddings`: only token input embeddings.
- `trunk`: all geometric layers (carry/shift, rotor, query, FFN, PKM) **and** final normalization.
- `trunk_layers_only`: geometric layers, final normalization frozen.
- `final_norm_only`: final normalization, geometric layers frozen.
- `lookback`: conversation lookback embeddings only.
- `projections`: coarse and fine readout head projections, not their centroid/readout token weights.
- `embeddings_trunk`, `read_embeddings`, `read_trunk`, `embeddings_trunk_read`: combinations.
- `nonwriter`: read + embeddings + geometric layers + normalization + lookback + head projections, with the two writer arrays frozen.
- The NCQ-001F full model update and frozen checkpoint are historical matched controls.

## Full self-fed Pool B results: Q8 learning rate 8192

| Subsystem | Exact facts /64 | Exact partner replies /64 | EOS /128 | Previously correct first replies lost | Previously failed first replies repaired |
|---|---:|---:|---:|---|---:|
| Frozen checkpoint | 59 | 64 | 128 | — | — |
| KV read + copy | **59** | **64** | 128 | none | none |
| Read projections/values without copy gate | **59** | **64** | 128 | none | none |
| Copy gate only | **59** | **64** | 128 | none | none |
| Input embeddings | 57 | 64 | 128 | docs 0,49 | none |
| Geometric trunk + final norm | 57 | 61 | 128 | docs 0,49 | none |
| Geometric trunk layers only | **57** | **61** | 128 | docs 0,49 | none |
| Final norm only | 59 | 64 | 128 | none | none |
| Lookback embeddings only | 59 | 64 | 128 | none | none |
| Head projections only | 59 | 64 | 128 | none | none |
| Embeddings + trunk | **53** | **48** | 128 | docs 0,30,31,49,62,63 | none |
| KV read + embeddings | 57 | 64 | 128 | docs 0,49 | none |
| KV read + trunk | 57 | 61 | 128 | docs 0,49 | none |
| KV read + embeddings + trunk | **51** | **47** | 128 | docs 0,24,30,31,49,57,62,63 | none |
| All non-writer groups | **51** | **47** | 128 | docs 0,24,30,31,49,57,62,63 | none |
| Full native update | **50** | **46** | 128 | 9 previously correct docs | none |

The `nonwriter` arm exactly reproduced the previous NCQ-001F non-writer Q8 8192 replay, including its full `replay_digest` and every serialized conversation object. Independent repetition confirms this decomposition uses the original native weights, optimizer, and evaluator.

The high-rate read-only arm genuinely changed KV parameters and its copy gate; `read_no_copy_gate` changed KV but preserved the copy gate; `copy_gate_only` changed only the learned copy-gate parameters. All three preserved every measured fact and partner reply. Likewise, the harmful trunk behavior was reproduced with only geometric layer parameters updated, *not* the final normalization.

## Moderate learning-rate crosscheck (Q8 = 2048)

| Subsystem | Exact facts /64 | Partner /64 | EOS /128 |
|---|---:|---:|---:|
| Frozen | 59 | 64 | 128 |
| Read | 59 | 64 | 128 |
| Embeddings | 59 | 64 | 128 |
| Trunk | **58** | 64 | 128 |
| Embeddings + trunk | **58** | 64 | 128 |
| Read + embeddings + trunk | **58** | 64 | 128 |
| Full model historical NCQ-001F update | **58** | 64 | 128 |

At the moderate rate, embeddings did not independently damage held-out accuracy and adding embeddings/read to the trunk did not increase the aggregate count of failures. The strong non-additive interaction is consequently **learning-rate dependent**.

## Grounded causal interpretation

1. **KV read/copy is not the principal isolated high-rate source of this retained-panel regression.** It changes real parameters yet preserves original text under the tested single cold update; this does not establish global safety, nor acquisition.
2. **Geometric layer changes alone cause both fact and partner regression.** The final normalization-only update does not.
3. **Input embeddings alone cause fact regression but not partner regression** at Q8 8192.
4. **Combining embeddings and trunk is non-additively harmful:** 53 facts/48 partners versus 57/64 for embedding-only and 57/61 for trunk-only. Interacting shared representations amplify damage.
5. The KV read update can further interact with the already damaging embedding/trunk combination (51/47), despite preserving responses in isolation; global copy removal remains unjustified.
6. None of the tested subsystem updates recovered any of the five original fact-continuation failures.
7. All tested arms had 128/128 EOS. EOS rate alone does not qualify reply correctness.

These are bounded parameter-family causal interventions on a frozen held-out dataset, **not** a demonstration that specific tensor coordinates or hidden states caused the regression during original training. The original optimizer moments are unavailable, and the held-out 64 examples cannot establish frontier-language competence.

## Validation, preservation, evidence

Native CPU release compilation succeeded. The unchanged native-vector unit suite: **123/123 PASS**, no failures. `git diff --check`: PASS. Original retained checkpoint SHA-256 unchanged; original `~/uor-r4` checkout unchanged.

All reports are reproducible from private native replay JSON in `~/uor-r4-ncq-inputs/`:
`ncq001l-<subsystem><LR>.json`; each has `.stderr` with `NCQ_SHARED` identity, selected training docs, optimizer settings, updated model hash, parameter-family selection and movement counts. Available LRs 8192 for all isolated groups, 2048 for five registered groups. Supplemental `ncq001l-verify-<subsystem>.stderr` verifies which parameter fields really changed on a short self-fed replay.

Selected evidence SHA-256:
- `ncq001l-read8192.json`: `37e443195c1c2eb1322ff65d7b78969e2ae571dd0d9b0aec5dee62e0d5d01454`
- `ncq001l-embeddings8192.json`: `73be3882f7c2d3d382f594eea43932cbeeba84bcd9250b2ef1347a18ca88f7d2`
- `ncq001l-trunk8192.json`: `3965ce43670b534e01c76b441587892d75182456c3b3c08555709616a38adb29`
- `ncq001l-embeddings_trunk8192.json`: `2b458d9bb00327bc1143d30dcac674a6dc9f503c1f8cf804847fd9c85252c15a`
- `ncq001l-embeddings_trunk_read8192.json`: `8b375d5132be620425c037f5ff876f35dac040ffbb0e5842d7cc4d9c86644501`
- `ncq001l-nonwriter8192.json`: `4d0b86b06ced73e6d1c42c8bd449871ccf9273fe2a9ee9eb49c04e8f431fec76`
- Experimental isolated source diff SHA-256 after the verification logging: `4b2208fb0eae13b17c921a2c82032867705f92e4d76c806a70d5e36090ee4652` (verified at report seal).

## Next research decision: NCQ-001M

Inspect and isolate the original geometry-layer updates at their **internal pathway granularity** (8-tap causal shift-mix/carry, rotor/key/value/query butterflies, PKM routing/values, ReGLU FFN, layer norm/gates). Evaluate a small registered subset of actual native optimizer deltas with matched positive controls on the frozen Pool B corpus. In particular, determine whether carry/shift perturbations or PKM/rotor updates cause the first early regression. Before any further training, verify exact train/serve native forward operator parity on the selected intervention and negative controls, and retain D84/D94 governance.

No code promotion, checkpoint rewrite, GPU training, global masking, dense matmul or architecture replacement is supported.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]