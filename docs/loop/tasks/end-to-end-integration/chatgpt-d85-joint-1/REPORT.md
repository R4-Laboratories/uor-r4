# REPORT: D85 joint fixed-state speaking capacity

## What did not work / what is not proved

[chatgpt] No Rust compilation or model run was performed in this chat. Both Desktop Commander devices are offline, the local tool container has no rustc/cargo and cannot resolve github.com, and the private Wick archive is unavailable here. The exact-head registered-lab review and D85 train/serve replay are NOT_RUN; no independent FIT, model capability, M2 promotion or merge claim. The first CI run reported success but its loop job explicitly skipped its test command because it did not recognize an ORDER/lab; that is not a Rust pass. The branch is deliberately a draft by an unregistered ChatGPT contributor, not a fabricated Codex lab identity.

## Implemented

[chatgpt] PR #245 on main base 4857a232c676b52e6f6e2ce5bc40c0ce35feab49, ORDER first at 89712255235da7eb238ee0102cb712d7a4bf2d0c. New Rust integration test `crates/uor-r4-integer/tests/d85_joint_capacity.rs` (code commit 83ff076f512e8235ef129ec423cd66c6b2e183db).

It constructs sparse inequalities for ONE shared 256-word signed i16 bank across all supplied causal states, using the existing `Carry::addresses`, Q48 score unit and `Weights::score_q48`. Each target competes with every original ID 1–4095, including EOS and excluding BOS; strict tie requirements use original ID. It returns a checkable i16 witness rescored by the served scalar operator; an exact box or opposed-inequality contradiction; or INCONCLUSIVE (bounded constructor is not a complete solver). It also tests writer payload round-trip, digest binding and tamper rejection with the existing `LexicalHead` APIs. No runtime path or production parameterization changed.

The ignored archive adapter consumes the authenticated codex-4420 prior export on Wick, using its pinned manifest, exact member digests, 141 opened FIT rows, 4096 root codes and all 4095 eligible Q48 masses, validates original prior winner/ties and eight terminal targets, and emits row-indexed machine-readable witnesses/contradictions. It uses base/masked carries only; this is not a source-conditioned or autonomous reply evaluation. No new GPU prior export is needed.

## Actually executed finite arithmetic

[chatgpt] An independently written integer arithmetic check using the published 256-word BFS table from codex-4419, not a Rust execution:
- Different native carries 0 and 1, same synthetic prior, requested original IDs 1 (EOS) and 2 (continue), all 4095 eligible IDs considered: one shared bank with word 0 = 1, all other words zero, realizes both elections [1,2]; zero bank yields [1,1]. This is a constructed capacity witness, not learned behavior.
- Same carry 0 for both opposed requirements: each row separately has a witness; the joint system requires -w[0]+w[16] >= 1 and w[0]-w[16] >= 0, impossible by summation. Correctly rejects independent-prefix feasibility as a shared solution.
- Same geometry and equal prior for IDs 1 and 2: higher original ID 2 requires 0 >= 1, impossible in that representation.
- Independently re-summed the retired codex-4422 published contradiction certificate: 20 coefficient indices cancel exactly; required sum 2 > box maximum 0. Not a new reader unit.

These finite checks used no real model, no GPU, no sealed panel and no training. Rust tests and the archive adapter remain NOT_RUN. At most 141 * 4094 = 577254 target/rival comparisons, ≤8 sparse terms per comparison; at most 16 deterministic construction sweeps plus verification sweeps. Host memory/time of the Rust implementation have not been measured. No dense contraction is used. A failed bounded construction returns INCONCLUSIVE, not a false impossibility.

## Exact next execution, no new model compute

From a clean worktree at the reviewed branch:
```sh
cargo test -p uor-r4-integer --features p4-only-client --test d85_joint_capacity
D85_4420_PRIOR_DIR=/mnt/plexpool/uor-r4-corpus/runs/codex-4420-full-prior-O9OLfuGj \
cargo test -p uor-r4-integer --features p4-only-client --test d85_joint_capacity \
archived_4420_masked_joint_witness -- --ignored --nocapture
```

Use a fresh output root for receipts; no writes to the prior archive. Review compile errors, full-vocabulary comparisons, actual wall time, resident bytes and exact head. A WITNESS warrants checking joint causal realization and one lawful shared-state learning path, not a claim of language competence. IMPOSSIBLE_FIXED_STATE rejects the given carry/prior and bank geometry; use the certificate to decide whether state, writer or prior must change. INCONCLUSIVE gives no justification for another arbitrary training run: inspect the unresolved sparse inequalities and stop until the missing capacity evidence is understood. A canonical-ID contradiction does not rule out paraphrase or alternative BPE segmentation.

## Boundaries

D92 and D93 are preserved; no reader variant reopened. No active #241 code, lease, or scope changed; no project milestone, default model, rules or main branch changed. No new spend. Registered-lab review and actual compile/test receipts are required before merging this unit. Existing D85 schema remains authoritative; this test is not a replacement native-state schema or a full train/serve parity implementation.
