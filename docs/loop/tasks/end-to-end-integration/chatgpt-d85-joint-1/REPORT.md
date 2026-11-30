# REPORT: D85 joint fixed-state speaking capacity

## What did not work / what is not proved

[chatgpt] At the initial implementation stage, no Rust compilation or model run had been performed (host status superseded by the continuation receipt below). Both Desktop Commander devices are offline, the local tool container has no rustc/cargo and cannot resolve github.com, and the private Wick archive is unavailable here. The exact-head registered-lab review and D85 train/serve replay are NOT_RUN; no independent FIT, model capability, M2 promotion or merge claim. The first CI run reported success but its loop job explicitly skipped its test command because it did not recognize an ORDER/lab; that is not a Rust pass. The branch is deliberately a draft by an unregistered ChatGPT contributor, not a fabricated Codex lab identity.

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

## Continuation: executed Rust checks, 2026-11-30 UTC

[chatgpt] The original NOT_RUN host status above is superseded by these exact-source receipts. Local machines are still unavailable; the branch-only workflow uses a standard GitHub-hosted Ubuntu CPU runner with read-only contents permissions, ten-minute timeout, no private credentials, pinned checkout and repository Rust 1.97.1. It is a temporary review instrument, not a proposed permanent CI gate. No GPU job, model evaluation or training was launched.

- [Run 46352562580](https://github.com/R4-Laboratories/uor-r4/actions/runs/46352562580), source commit c4cbc991d89ec8619cb0b26560aaad6c38cb1bde: 4 passed, 0 failed, 2 ignored; compile 58.77 s.
- [Run 46353097022](https://github.com/R4-Laboratories/uor-r4/actions/runs/46353097022), source commit de26c9e5487600eb34e8d3b8cb5bcbb8c8e2d901: failed compilation E0425 (out-of-scope EOS count in the report function). Corrected in 6b2a9c014e39e00e30da1c47767b5cbf9b91415c.
- [Run 46353405704](https://github.com/R4-Laboratories/uor-r4/actions/runs/46353405704), source commit 6b2a9c014e39e00e30da1c47767b5cbf9b91415c: **5 passed, 0 failed, 3 ignored; compile 53.48 s; finite test runtime reported 0.00 s**. Exact checkout verified. Command: `cargo test --locked -p uor-r4-integer --features p4-only-client --test d85_joint_capacity -- --nocapture`.

Passing tests: signed rounding and BOS exclusion; same geometry/equal prior tie contradiction; shared-bank EOS/continue witness on distinct states (including bound payload round trip and tamper refusal); independently feasible rows that are jointly impossible; and source-conditioned fixture replay with deliberate identity/transport mismatch refusal and NoRead control.

The source-conditioned extension authenticates the original 4418 parent manifest e9af64fa9d0fe89dcf05312a4aeff8ccd7dff1890d92d246ca5a8978cffe1f07 and the exact teacher members for the two exposed seeds. It joins only the already-opened 4420 FIT rows by step, turn identity, target and prefix length; verifies prior winner, target prior, base carry and source-route/carry consistency; recomputes effective carry through the existing served transport and verifies applied carry and target geometry addresses. Prefix hash is inherited from the pinned prior export, not independently recomputed from raw prefixes. No extra reader or production operator was introduced. Each exposed arm requires its own single shared bank for all 141 canonical rows and 577,254 comparisons, not a separately optimized bank per prefix.

The three explicitly ignored tests (`archived_4420_exposed_joint_witness`, `archived_4420_masked_joint_witness`, `supplied_fixed_state_packet`) remain NOT_RUN: the private prior and parent teacher bytes are not accessible in this session. The two exposed-arm archive inputs are the existing 4420 prior directory named above and D85_4418_PARENT_DIR=/mnt/plexpool/uor-r4-corpus/runs/codex-4418-writer-run-pod63229579-v6. Both are needed, with the manifests pinned by the instrument. No evidence of an actual saved model joint witness, impossibility, autonomous reply, training improvement or full train/serve parity is claimed. No new GPU capture is required for this fixed-state check. The fixture host run does not measure the runtime or memory use of the full archive solve. The construction is bounded and incomplete; failure without an exact contradiction is INCONCLUSIVE.

Latest main observed d9bbd27df605b4c6c41637f952438d936af71b93 (#244, pinned native corpus continuation); its parent remains incapable on the three ordinary examples. A continuation preview is not a writer/recurrence learning result. No branch rebase, active #241 change, merge or promotion performed. The continuation report commit changes documentation only relative to the passing source commit; it is not a claim of registered-lab exact-head review. Retain draft status. The only next evidence for this unit is the real fixed-state archive verdict; do not start a speculative training run on the fixture pass.
