# R4 NCQ-SC-006B.6: live trained-state Q18 credit census and causal counterfactual

Status: **PASS_FROZEN_REPLAY_PARITY; CAUSAL_GRADIENT_DIFFERENCE; NO_BEHAVIORAL_IMPROVEMENT_CLAIM**.

Date: 2026-11-30. Research instrumentation only, not approved for production or training.
Native source pin: `e6b4cab2c3a079368466d0499a919d96900ea7fb`.
Host: owner ARM64 Mac; isolated checkout `~/uor-r4-ncq-006b`.
Private evidence: `~/uor-r4-ncq-inputs/`.
Retained model SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.

## Experimental contract

The original Butterfly V4 `kv_backward_step` accumulates score credit with individually rounded Q18 terms. The diagnostic retains the existing update while separately accumulating exact products in i128. A second arm replaces only the *query adjoint* with the late-rounded i128 sum, leaving source election, memory, key/value adjoints, optimizer algorithm, forward and saved checkpoint unchanged.

- `R4_NCQ_CENSUS=1`: logs native credit and gradients on a frozen-model replay.
- `R4_NCQ_CENSUS=1 R4_NCQ_WIDE_CREDIT=1`: disposable alternative query-adjoint arm.
- Both arms use `gate0b-replay --unit claude-459` on Pool B; gradients are calculated from the provided supervised documents, not trained with the exact original EOS-upweighted GPU recipe.
- A single matched cold-optimizer update on **cloned** trained weights and newly zeroed moments is compared for document 0. This does not recreate the historical trained optimizer's moment state and does not save updated weights.
- No model checkpoint write, GPU training, production deployment, or change to owner's `main`.

## Verified native baseline and regression

Full 64-conversation replay: 59/64 exact facts, 29/32 edited pairs both exact, 64/64 values copied, 128/128 natural EOS.
Exact replay digest in all full-panel arms:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
Serialized conversations match between native-credit and wide-credit arms.
All 120 native-vector unit tests passed (0 failed; last run 21.43 seconds); `git diff --check` passed.

## Full-panel native credit census

64 docs, 1,168 supervised tokens, 4,932 contextual backward steps.
740 steps had changed Q18 query-credit coordinates; 15,869 changed query coordinates in total.
203 zero-to-nonzero recovered query-credit coordinates, spanning 106 steps.
0 observed artificial-credit coordinates with *exactly zero* wide numerator.
737 singleton-support steps. Cursor-active observations: 0 (the retained Gate0c checkpoint predates advancing cursor acquisition).
720,896 query-projection parameter-gradient coordinates across documents.
650,360 were nonzero. 5,523 were nonzero with absolute magnitude below 8.

## Paired causal results

The two full-panel runs begin from the *same frozen trained state*. Each has the same pre-update supervised losses, complete replay digest and serialized replies.

- Query-projection gradient SHA-256 differs in **64/64** documents.
- Number of nonzero query-projection gradient coordinates differs in **36/64** documents.
- Count of small nonzero gradients (|g| < 8) differs in **58/64** documents.
- Sum of absolute differences in *per-document nonzero gradient counts*: 66.
- All five historical failed replies (document indices 16, 17, 32, 33, 48) have changed gradients; so do all 59 successful replies. No causal attribution to language failure is warranted.

One disposable cold optimizer update on document 0 (Q8 learning rate 8192, wd shift 20, eps 16, sparse skip enabled, PKM key learning enabled, fixed seed):
- Native: 10,157 nonzero first moments, 10,363 changed query-projection parameters.
- Wide: 10,156 nonzero first moments, 10,362 changed query-projection parameters.
- Native updated query weight SHA-256: `0334342bb07ee067d7d01595ab587303a51a97278ab85419da1780346535e9ff`.
- Wide updated query weight SHA-256: `abac5a7ce13ab922146054026739527eade84690de034b9f8b0521ecc7c81386`.

Thus the rounding intervention *causally changes* the trained-state backward gradient and a matched disposable parameter update, but its benefit, harm, or effect on eventual language acquisition remains unknown.

## Evidence seals

Native full stderr SHA-256: `4ad780498b1a93cce5e7877ca965863d949cbd18d559c585e5d38159fcd35440`.
Wide full stderr SHA-256: `2bcfa92739c8adf6e602a0d4a711d33d49d34887d4b1c61213158207fb9f62ae`.
Native full replay JSON SHA-256: `efd9d0fb46bac356d511dd103de96095d78813f6ce9a4d683ee098e3b381f4f5`.
Wide full replay JSON SHA-256: `1cff373910d03764dc7817c04234942547041c79f3de71eabca50f15e60d6e8c`.
Uncommitted experimental source diff SHA-256 before adding this report:
`d2216a893a884b1e693938c3920213a65e974586bc1440c5f8085c1ab40722f0`.

## Scope and next decision

The frozen baseline, exact integer observations and causal gradient effects are qualified for this owner-Mac development environment, not as GPU qualification or end-to-end language improvement.
Do not promote the late-rounded adjoint on these results. The failure positions do not preferentially show larger credit recovery.
Next: execute source-accessibility and contextual residual-versus-copy counterfactuals at the five *first divergent* fact-medial/suffix positions (NCQ-001), with frozen pre-step state, matched successful controls, and direct verification of actual output election. Preserve the geometric learning architecture and all existing qualification gates.

This report records observed execution. The accompanying experimental instrumentation remains uncommitted in the isolated checkout and must not be merged without mechanism governance and independent review.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]