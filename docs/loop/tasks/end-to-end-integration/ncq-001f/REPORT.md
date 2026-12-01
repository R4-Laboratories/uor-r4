# NCQ-001F: Shared native geometric update and retained-panel interference

Status: **PASS_NATIVE_FINITE_EXECUTION; FAIL_SHARED_ACQUISITION; NONWRITER_INTERFERENCE_LOCALIZED; NO_MODEL_PROMOTION**.

Executed 2026-11-30 on the owner's ARM64 Mac through Desktop Commander. Isolated development checkout `~/uor-r4-ncq-006b`, source pin `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Frozen experiment identity

- Retained Gate0c checkpoint SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
- Original tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
- Gate0c dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
- Frozen reference replay digest: `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
- Historical held-out Pool B: 64 first-turn facts, 64 second-turn frame answers, 128 natural EOS completions; original exact fact 59/64 and partner 64/64.

## One shared native update

A diagnostic-only environment gate `R4_NCQ_SHARED_UPDATE=1` in the isolated `gate0b-replay` source performs exactly **one** native `ButterflyV4Model::apply_adamw_step` on a disposable in-memory model loaded from the retained checkpoint. No checkpoint is overwritten or serialized as an output artifact.

The gradient is aggregated using the actual `accumulate_sequence_grad` on **16 distinct Pool A training conversations**, evenly indexed across Pool A's 1,652 conversations to cover multiple templates. The deterministic selected IDs were:
`A-notebook-0000`, `A-redbox-0055`, `A-keytag-0110`, `A-puzzle-0165`, `A-card-0220`, `A-sign-0275`, `A-horse-0330`, `A-shed-0385`, `A-spelling-0440`, `A-clue-0495`, `A-straycat-0550`, `A-secret-0605`, `A-codeword-0660`, `A-network-0715`, `A-boat-0770`, `A-song-0825`.

Aggregate: **292 supervised positions**, pre-update native loss accumulator **621,662**. The original Pool A and held-out Pool B have recorded zero fact-token overlap, but Pool A is not a novel-training split for this previously trained checkpoint.

Optimizer: fresh **zero-initialized integer AdamW moments**, learning-rate Q8 in `{256,2048,8192}`, weight-decay shift 20, epsilon 16, sparse skip enabled, PKM key updates enabled, seed 20261130. This is a *cold single update* and **does not reproduce the historical training optimizer's moment trajectory**. Gradient sum is not divided by supervised-token count before applying the native update; rates should not be compared to an exposure-normalized recipe.

The saved model remains unchanged. The updated state is assessed by actual full **self-fed native Pool B replay**. No target-token oracle, manual coordinate edits, B-label gradients, tensor GEMM or softmax.

## Three matched update and ablation families

**Full-model**: the complete native optimizer update.

**Writer-only** (`R4_NCQ_HEAD_ONLY=1`): run the same optimizer update, then restore every model parameter from the frozen checkpoint *except* `coarse_centroids` and `readout_emb`. Note that other learned head projections are restored, so this is a narrow two-array writer-only ablation, not every possible writer parameter.

**Non-writer-only** (`R4_NCQ_NONHEAD_ONLY=1`): run the optimizer update, then restore only `coarse_centroids` and `readout_emb`, retaining changes to embeddings, trunk, projections, memory read and gate parameters. This is the complement of the two-array writer ablation, including head projection changes.

### Complete Pool B results

| Arm | Q8 LR | Exact first replies /64 | Exact partner replies /64 | Natural EOS /128 | Previously correct first replies lost | Previously failed first replies repaired |
|---|---:|---:|---:|---:|---:|---:|
| Frozen baseline | n/a | 59 | 64 | 128 | n/a | n/a |
| Full update | 256 | 59 | 64 | 128 | 0 | 0 |
| Full update | 2048 | **58** | 64 | 128 | 1 (doc 0) | 0 |
| Full update | 8192 | **50** | **46** | 128 | 9 (docs 0,24,25,30,31,49,57,62,63) | 0 |
| Two-array writer-only | 256 | 59 | 64 | 128 | 0 | 0 |
| Two-array writer-only | 2048 | 59 | 64 | 128 | 0 | 0 |
| Two-array writer-only | 8192 | 59 | 64 | 128 | 0 | 0 |
| Complementary non-writer-only | 8192 | **51** | **47** | 128 | 8 (docs 0,24,30,31,49,57,62,63) | 0 |

Every updated arm changed the serialized model computation identity; none recovered any of the five historical first-turn failures. At Q8 8192 the non-writer-only arm accounts for most observed accuracy loss; combining writer changes with other updates produces one further lost fact reply and one further lost partner reply. This isolates dominant interference outside the two arrays, not necessarily to a specific trunk or gate parameter.

### Parameter movement controls

Full Q8 256: 44,990 coarse-centroid coefficients; 160,907 fine-readout coefficients; 184,485 input embeddings changed.
Full Q8 2048: 64,215 coarse; 722,322 fine; 226,209 input embeddings changed.
Full Q8 8192: 64,755 coarse; 1,069,963 fine; 227,155 input embeddings changed.
Writer-only arms changed the same coarse/fine counts and **zero input embedding coefficients**.
Non-writer Q8 8192: **zero coarse/fine coefficients changed**, 227,155 input embeddings changed.
These counts are not a complete census of all parameters, but demonstrate that the interventions were genuine and isolated as registered.

### Critical causal interpretation

1. **Optimizer reachability is demonstrated**: the native integer update changes persistent model parameters when applied to the actual retained state.
2. **Acquisition fails**: zero of five historical first-reply failures are repaired by any of the seven finite shared-update arms.
3. **Interference is observed**: the larger full-model update reduces existing fact and partner accuracy, despite unchanged natural EOS rate.
4. **The two-array writer-only restriction retains all tested responses** at every registered rate but still acquires no missing continuation.
5. **Most high-rate regression lies outside those two writer arrays**, as shown by the complementary non-writer ablation, with a smaller interaction effect. This does not establish which non-writer mechanism causes the loss.
6. Integer Q18 credit preservation and per-example oracle-selected geometric margin moves from earlier experiments are separate findings; neither has established a successful generic learned acquisition signal.

## Native verification and evidence

Mac CPU release build succeeded. All **120/120** `uor-r4-native-vector` unit tests passed, zero failures (23.15 seconds). `git diff --check` passed. Local original checkpoint hash reverified unchanged.

Private evidence: `~/uor-r4-ncq-inputs/`, named `ncq001f-lr{256,2048,8192}.{json,stdout,stderr}`, `ncq001f-head-lr{256,2048,8192}.{json,stdout,stderr}`, `ncq001f-nonhead-lr8192.{json,stdout,stderr}`.
JSON evidence SHA-256:
- full256: `01734cdebf231be266f1e67ab62c3f5b244054c8dc3178498af871dfbf5f8174`
- full2048: `49d58d80cf2eb82a6ebb76af6919083bc47098dabccb3f81bc77cbe457d2bad2`
- full8192: `815e4bdbafcdb94a8490ac4c57e64aa6a15bf6263d1989676c7b4004cfe808eb`
- writer256: `83c4450acc0a16f3813968acb63ed41d0265a66d37968dc041baad83fdab0804`
- writer2048: `84049fca79a5dc6fe239deb85d8486bbeb86dfe0ec0c827ae2b41399caceb7d4`
- writer8192: `c3964ea181ea9f7684b254a3b3f048a083cc3f30baf0af46e237f7eb41992395`
- nonwriter8192: `7f4c2daea0856f64c8121bd18fe1e4f21506a00dbd731888de15f3e7c20d19b4`

Full experimental uncommitted source diff SHA-256 at the time of evidence sealing:
`9a841cddd8a66d0ae75669faa40aec564f2916110eb3ad3cd1c0d90d3ad2c7f0` (before the additional non-writer-only control was added). The latest code has not been separately sealed in this report.

## Governance, restrictions, and next decision

This is **exploratory development**, not admitted D94 GPU qualification, not an owner-approved extended CPU training programme, and not an independently reviewed/scanned dedicated D84 training module. One disposable parameter update was executed per arm, but no extended training, GPU run, rented compute, production inference modification, checkpoint promotion or source merge occurred. The tests do not qualify any variant for production or distribution.

The original `~/uor-r4` main checkout and historical Gate0c artifact are unchanged. The diagnostic code remains uncommitted in the isolated worktree; only this research report is proposed for merge-queue review.

**Next: NCQ-001G.** Before further optimizer sweeps, design a *specific, source-conditioned geometric continuation-obligation learning signal* and verify its one-step gradient reachability on frozen success/failure pairs, including the safe `list correctly` control. Isolate input-embedding / carry / readout projection and copy-gate interactions to explain the non-writer interference. Use a named, separately scanned native diagnostic module, follow D84/D94 authority, and retain all established negative controls. Only then attempt another disposable shared-parameter acquisition and full retained self-fed evaluation. Do not revert to an unconstrained architecture pivot or corpus training.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]