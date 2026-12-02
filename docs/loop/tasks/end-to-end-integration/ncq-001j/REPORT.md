# NCQ-001J: Position-scoped full native backward hierarchy mask

Status: **PASS_FULL_NATIVE_BACKWARD_DIFFERENTIAL; PASS_INCORRECT_COARSE_NEGATIVES; PASS_FROZEN_SERVING_PARITY; NO_ACQUISITION_CLAIM**.

Date: 2026-12-01. Owner ARM64 Mac CPU development under D84, not D94 GPU qualification.
Isolated checkout: `~/uor-r4-ncq-006b`, source base `e6b4cab2c3a079368466d0499a919d96900ea7fb`.

## Retained sources

Checkpoint SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Pool B dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
Frozen replay digest: `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.

## Native experimental design

The original `ButterflyV4Model::accumulate_sequence_grad_with_state_lookback` now delegates to an internal integer implementation with an optional *input index* `ncq_mask_at`, and passes `None` by default. `ncq_accumulate_sequence_grad(tokens, mask, grad, Some(t))` runs the same complete native BPTT on the exact model state but applies one conditional intervention: after calculating the original 64-way mixed coarse score gradient for supervised target token `tokens[t+1]`, it zeroes that complete coarse gradient **only at t and only if the actual deterministic admissible coarse winner is the target cell**.

The intervention occurs before the existing `KvCopyGrad::mix_backward` for the coarse head, and thus affects coarse read-copy gradient, copy gate, hidden state, head projection, carry, input embeddings, PKM and downstream BPTT as the native math dictates. Fine score gradients remain untouched. It is not simply zeroing the final centroid gradient. Training target tokens are used only in the backward diagnostic, never at inference.

Both control and intervention are evaluated on the **same frozen checkpoint, original full two-turn native training document and identical supervised mask**. The registered index is mapped from the original client's first-turn prefix and the expected continuation token. This prevents conflating the registered correction with other correctly elected coarse positions in the document.

Each arm computes its complete `ButterflyV4Grad` and then performs one cloned, cold-start **native integer AdamW** step (Q8 LR 2048, WD shift 20, epsilon 16, sparse skip and PKM keys enabled, fixed seed 20261201). The cloned model is never written or promoted. The original optimizer moments are unavailable, so these are matched disposable **cold-state** optimizer effects, not the historical training trajectory.

## Registered differential results

Eight states: doc 0 powder, 1 sheep, 16 hair, 17 safely, 32 decide, 33 agreed, 48 leave, 49 list.

All native and masked runs had *identical pre-update reported losses* and supervised-token counts, because this is an adjoint-only intervention; that equality does **not** establish that the masked adjoint is the exact derivative of the original loss. The masked surrogate has not been established as an integrable or conservative gradient field. This matters for future qualification.

| Doc | Actual coarse election at registered first divergence | Coarse gradient coordinates changed | Fine writer gradient coordinates changed | Input embedding gradient coordinates changed | Copy-gate gradient coordinates changed | Disposable coarse parameter differences | Disposable fine parameter differences | Disposable input embedding parameter differences |
|---:|---|---:|---:|---:|---:|---:|---:|---:|
| 0 | correct | 61,084 | 0 | 35,809 | 1,020 | 19,262 | 0 | 3,246 |
| 1 | correct | 58,482 | 0 | 35,799 | 1,021 | 19,759 | 0 | 5,946 |
| 16 | incorrect | **0** | **0** | **0** | **0** | **0** | **0** | **0** |
| 17 | incorrect | **0** | **0** | **0** | **0** | **0** | **0** | **0** |
| 32 | correct (fine failure) | 59,141 | 0 | 35,820 | 1,024 | 21,538 | 0 | 3,917 |
| 33 | correct (fine failure) | 56,647 | 0 | 35,820 | 1,024 | 15,584 | 0 | 3,447 |
| 48 | incorrect | **0** | **0** | **0** | **0** | **0** | **0** | **0** |
| 49 | correct | 59,347 | 0 | 36,850 | 1,019 | 14,635 | 0 | 7,991 |

Additional observations:
- For all eight, direct fine writer gradients and optimizer fine-readout weights were byte-identical between arms (the intervention affects another hierarchy level's gradients).
- Coarse projection gradients changed in every correctly elected case, zero differences in the three incorrect-coarse negatives.
- Full cloned AdamW model update bytes matched for docs **16,17,48**, which are the crucial no-op negative controls. Other docs show different full updated models.
- The experimental positions were tied to the original self-fed client prompt and supervised document, with explicit check `doc[t+1]` equals the target continuation token.

**Control qualification:** a separate earlier *all-position* masking version changed gradients in every document, including three with incorrect coarse elections at the registered point. That preliminary variant was correctly **rejected as confounded**. The registered one-position variant above is the actual NCQ-001J result.

## Preserved serving and unit tests

The full 64-conversation Pool B replay, with the differential execution gated in diagnostics, remained bit-identical to the historical model:

- 59/64 exact fact replies
- 64/64 partner replies
- 128/128 natural EOS
- exact full replay digest `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`
- complete serialized conversation-object equality

Native-vector regression: **123/123 passing**, zero failed. `git diff --check` passed. The original `~/uor-r4` main checkout and retained checkpoint remain unchanged.

Evidence (private on Mac):
- `~/uor-r4-ncq-inputs/ncq001j-scoped.stderr`, SHA-256 `2acff0013132347b43580b1eb331c7e230c4a085a29609a4549ae3a55b739c1d`
- `~/uor-r4-ncq-inputs/ncq001j-scoped.json`, SHA-256 `03aa5b55e0859642f61bd15edf8efe085abcbc59ee1e05fcf0456879a9a59561`
- `/tmp/ncq001j-final-tests.log`
- Isolated full experiment source diff SHA-256 `20991b89b85c0fcce6dfcb26ab5ed5a14e3c49f045b2719e6142055683867b86`.

## Interpretation and next step

The localized rule reaches the complete native geometric backward and cold optimizer while **provably leaving the three registered incorrect-coarse states unchanged in these paired runs**. This is an experimentally valid computational intervention within the native model, but no new learned behavior, objective improvement, GPU parity or full-panel *updated-model* retention has been shown.

NCQ-001K should check mathematical consistency of a stopped coarse adjoint, including source/copy gate indirect pathways and descent under a separately specified surrogate. It should then pre-register a **single shared Pool A conditional update** through the masked full-backward path on a disposable copy, with a matched unchanged control and untouched Pool B self-fed panel. Any changed inference must preserve original successful facts, frame replies, EOS and all negative controls; changes to the mechanism need D84/D94 governance and qualified GPU evidence before promotion.

No user production state, checkpoint, GPU workload, or architectural charter was modified by this work.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]