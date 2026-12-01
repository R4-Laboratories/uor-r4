# NCQ-001M: Native geometric trunk decomposition and layer-0 attention freeze

Status: **PASS_NATIVE_TRUNK_DECOMPOSITION; RETAINED_PANEL_60_OF_64_DISCOVERY; PASS_REGISTERED_NATIVE_PARITY; FAIL_INDEPENDENT_TRANSFER; NO_MODEL_PROMOTION**.

Research executed 2026-12-01 on owner's ARM64 Mac through Desktop Commander in isolated checkout `~/uor-r4-ncq-006b`. Native source base SHA: `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Objective and restrictions

Follow NCQ-001L's measured high-rate interference from geometric trunk layers without changing the UOR-R4 charter. The experiment decomposes the actual integer geometric trunk and tests whether trained attention and FFN parameter deltas can repair the five known first-turn Gate0c continuation failures while preserving correct facts, partner replies, natural EOS and model/operator parity.

All trial updates are disposable parameter-family *grafts* from a **single native integer AdamW step** applied to a clone of the frozen checkpoint. The original trained model, optimizer implementation, token addresses, KV copy read, serving implementation, GPU workloads and original `main` are unchanged. No dense GEMM, softmax, transformer or inference-time target-token oracle was introduced.

### Frozen identity and protocol

- Gate0c retained model SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
- ByteBPE tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
- Gate0c Pool A training and original Pool B evaluator data SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
- Independent supplemental Gate0d dataset SHA-256: `71c43cef32dfa01ff2f53e186d551d3e7514f49e4c9cba726ae9405abdbe8d96`.
- The frozen Gate0c self-fed reference is **59/64 exact fact replies, 64/64 partner replies, 128/128 natural EOS** and replay digest `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.

The matched native gradient was computed from the **same 16 original Gate0c Pool A documents, 292 supervised targets** from NCQ-001F, with `ButterflyV4Model::accumulate_sequence_grad`; a fresh zero-initialized native AdamW state was updated *once*, seed 20261130, WD shift 20, epsilon 16, sparse skip and PKM key updates enabled. Primary Q8 learning rate 8192. Q8 2048 and 256 are separate lower-rate controls. The optimizer moments are **not** the historical checkpoint's unknown training moments; gradient accumulation is not normalized by supervised-token count.

Every parameter-family arm starts as a clone of the frozen model, receives only the named learned parameter arrays from this *same* updated clone, and self-feeds the entire 64-conversation Gate0c Pool B through the unchanged prepared client. This is a native CPU development experiment under D84, **not D94 GPU qualification**.

## First native trunk-family screen, Q8 LR 8192

| Parameter family grafted from the identical native update | Exact facts /64 | Partner replies /64 | EOS /128 | Fact replies gained/lost |
|---|---:|---:|---:|---|
| Frozen checkpoint | 59 | 64 | 128 | — |
| 8-tap causal shift-mix | 59 | 64 | 128 | none |
| Complete attention projection/rotor family | 59 | 64 | 128 | gained doc 17, lost doc 0 |
| Quaternion rotor only | 59 | 64 | 128 | none |
| Key + query projections | 59 | 64 | 128 | none |
| Value projection only | 59 | 64 | 128 | none |
| Sparse multihead PKM | 59 | 64 | 128 | none |
| Full ReGLU FFN family | **58** | 64 | 128 | lost doc 0 |
| Layer norms + S³ gate biases | 59 | 64 | 128 | none |
| All trunk-layer parameters (NCQ-001L reference) | **57** | **61** | 128 | lost docs 0 and 49 |

The full attention arm's flat aggregate result concealed a real recovery: doc 17 first reply changed from `Milo spelled safely.` to `Milo spelled safely correctly.`, while doc 0 `powder` regressed. This is a **shared native gradient parameter update**, not token forcing or a hard-coded inference repair.

The FFN is independently damaging at high rate, but its four smaller components (shared FFN input butterfly, up projection, gate projection, output projection), when grafted **one family at a time**, each kept 59/64 facts and 64/64 partner replies. Likewise, the combined attention input/output update changed doc 0 and doc 17, but attention input alone lost doc 0 without a recovery, and attention outputs alone made no exact reply changes. These are non-additive parameter-family interactions.

At Q8 LR 2048, the complete attention, attention-input, attention-output and complete FFN arms all preserved 59/64 facts, 64/64 partners and 128/128 EOS, with no changed fact replies.

## Six-layer causal isolation and retained-panel discovery

The frozen checkpoint has **six attention layers** (indices 0–5). The candidate selector `attention_layer_i` changes just the shared attention input butterfly and rotor/key/value/query outputs in one layer; **all six single-layer arms** retained all 64 factual reply texts exactly.

The complementary `attention_except_layer_i` selector changes all attention parameters **except** those in layer `i`.

| Attention layer omitted from the one-step update | Facts /64 | Repaired failures | Lost successes | Partner /64 | EOS /128 |
|---:|---:|---|---|---:|---:|
| **0** | **60** | **17** | **none** | **64** | 128 |
| 1 | 59 | 17 | 0 | 64 | 128 |
| 2 | 59 | 17 | 0 | 64 | 128 |
| 3 | 59 | 17 | 0 | 64 | 128 |
| 4 | 59 | 17 | 0 | 64 | 128 |
| 5 | **58** | none | 0 | 64 | 128 |

Thus freezing attention layer 0 while updating layers 1–5 preserves the already correct `powder` reply and recovers the previously failed `safely correctly.` suffix, with no other changed Gate0c fact reply text. Removing layer 5 from the same coordinated update loses that recovery while doc 0 still regresses. No individual attention layer update repaired the failure. This demonstrates **parameter interaction** across layers in the frozen Gate0c system; it does not identify a general learning policy.

The candidate's updated trained model hash (in-memory, no saved artifact): `fc69a2e311b68a1edf8b5626614f79d5ab526ce87b0f3a1c0bcff98185745cc5`. The final diagnostic verified actual updated attention-layer indices exactly **[1,2,3,4,5]**, and the model update originated solely from the original Pool A gradient. Re-running with parity instrumentation reproduced the *entire* earlier candidate replay digest and serialized conversation records exactly.

**Critical selection caveat:** the layer-0 exclusion candidate was discovered by searching parameter families against the already inspected **Gate0c Pool B** evaluation. Its 60/64 result is therefore a *post-selection retained-panel observation*, not a prospective unbiased improvement or generalization qualification. No inference-time oracle was used, but the manual parameter-family selection used Pool B outcomes.

### Learning-rate control for the candidate

The same layer-0 exclusion at Q8 256 and Q8 2048 retained **59/64** exact facts, 64/64 partners, 128/128 EOS, with no repaired or lost first replies. The 60/64 improvement is present at Q8 8192 only in this finite sweep. We do not know whether it is stable under any historical optimizer moment state or longer training run.

## Additional Gate0d held-out transfer evaluation

After the Gate0c candidate selection, the project-owned Gate0d evaluation splits were opened and assessed as additional independent **candidate-selection** controls. Training continued to use *only* the same 16 Gate0c Pool A examples via `R4_NCQ_TRAIN_DATA`; no Gate0d label influenced model parameters or the earlier layer choice. All three split populations have 64 original/edit conversations each. P uses different prose templates; M includes novel word values; W contains multiword values.

| Gate0d split | Frozen exact facts | Candidate exact facts | Frozen partner replies | Candidate partner replies | EOS in both |
|---|---:|---:|---:|---:|---:|
| P | **0/64** | **0/64** | 0/64 | 0/64 | 128/128 |
| M | **0/64** | **0/64** | 64/64 | 64/64 | 128/128 |
| W | **0/64** | **0/64** | 64/64 | 64/64 | 128/128 |

The candidate did change generated fact texts in P (9), M (4), W (4), and partner texts in P (20), but **none became exact matches**. It did not improve any Gate0d accuracy metric. Thus the Gate0c 60/64 observation **fails the independent transfer gate**. The original checkpoint itself shows a substantial generalization gap on these more demanding held-out populations. Do not advertise this candidate as a transferable language acquisition breakthrough.

## Native model/serving parity

A diagnostic `ncq_verify_reply_parity` replayed the self-fed first and second turns of Gate0c docs 0, 17 and 49 in fresh sessions using both `ButterflyV4Model::step` and `ButterflyV4Prepared::step_greedy`. For all **444 processing steps**, next tokens, all 64 mixed coarse scores and all 64 selected-cell fine scores were exactly equal across implementations. The final candidate output matched the earlier run's digest and every conversation object. This is a **registered three-document parity subset**, not full 64-conversation reference parity or CUDA GPU qualification.

## Native execution, preservation and evidence

Release native compilation PASS. Native-vector Rust suite **123/123 PASS**. `git diff --check` PASS. Retained checkpoint original SHA-256 unchanged; the original `~/uor-r4` main checkout remained clean. No checkpoint promotion, GPU experiment, user GPU job termination, production code merge, softmax, matmul or charter pivot.

Private owner Mac artifacts under `~/uor-r4-ncq-inputs`:
- `ncq001m-final-candidate.json`, SHA-256 `b16d52c8d7a4dec74514cfacff77454af3f861d6e88c81958c60ab9232e25916`.
- `ncq001m-final-candidate.stderr`, SHA-256 `2acfb697119f10e9db0db8c35e1176dd29aa525d06190a26997efe958808052b`.
- Additional candidate M/W/P replay JSON SHA-256 respectively `20fa8ca12e21635702b2052bc0a98c5a2215d378f8239eb39793b0f664a90e7f`, `58fd178f24c29b8eee7b28babdee74808a870d216c0c051d3652a73eb7ffe126`, `f0786c6e85c97afe5538dea4286f316e84085874b22f75dbfd755622c1e256e2`.
- Complete finer and leave-one-layer-out results: `ncq001m-<subsystem>8192.json`, `ncq001m-attention_layer_<0..5>8192.json`, `ncq001m-attention_except_layer_<0..5>8192.json`, and matched `.stderr` files.
- Tests: `/tmp/ncq001m-native-tests.log`.
- Isolated source diff SHA-256 after final parity and parameter-graft logging: `4275621f556b1e85c0fe89e30628b0eb3890a1a9150658b8025ac46129da37a2`. This includes earlier uncommitted diagnostics and is not intended as a production patch.

## Next scientific decision: NCQ-001N

Treat the **layer-0-frozen attention update as a finite, Gate0c-selected diagnostic candidate**, not a trained winner. The next objective is to design independent train/validation/test tasks for **novel prose and multiword retrieval** that are not repeatedly used to choose parameter families; improve the source-conditioned geometric representation/carry mechanism rather than merely nudging a previously seen reply boundary. First investigate why Gate0d P/M/W had zero exact facts on the retained model while simple Gate0c retrieval stayed strong, and preserve exact opponent controls, copy provenance, EOS and original selected examples. Separately, use frozen native paired-state score margins to understand how layer 0's learned attention deltas cause the `powder` regression while layer 5 contributes to the `safely` recovery.

No production promotion is supported until D84/D94 review, native GPU parity, and **prospective independently held-out transfer improvement**.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]