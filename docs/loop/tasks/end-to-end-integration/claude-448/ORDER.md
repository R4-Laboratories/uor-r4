# Order: `UORBFY04` carry retention bands, one GPU arm against the saved `D=1024 L=6` model (`claude-448`)

Lab: claude. Item: [End-to-end integration](../../../../roadmap/items/end-to-end-integration.md). References #176 and #24.

- **Prior unit:** `antigravity-8` (PR `#196`, `90f0cf7d5`). Both saved models give `0/256` exact replies on the fresh panel. Its X-ray measured live carry write gates of `0.33` to `0.62` per layer, so a prompt is gone from the carry after about `12` tokens.
- **Milestone:** M2 headline, complete correct replies on one saved model. The gate is the reply count on `m2-fresh256`; BPB and the horizon probe are instruments.
- **Charter:** §3.1 to §3.7 and D85. Integer `i16` Q15 only, no softmax or squashing, no matmul, no CUDA `/` or `%`, `dev-test.*` never opened.

## Scope

- `crates/uor-r4-native-vector/src/butterfly_rotor_v4.rs`
- `docs/loop/tasks/end-to-end-integration/claude-448/**`
- `docs/roadmap/items/end-to-end-integration.md`
- `docs/research/notebook/m4-serving.md`

## Plan

1. **Mechanism.** Each carry quaternion `q` gets a fixed band `s = q mod 8`. The gate `g(z) = z²/(1+z²)` is used as `g >> s`, so a channel of class `s` writes at most `2^-s` of its state per token (caps `1` to `1/128`). Gate biases start at `g = 1/2`, which gives the same starting write rates as the saved model (`1/2` to `1/256`). Band code `0` is the old behaviour.
2. **Native space (D85).**
   - Schema: `UORBFY04 v1` `i16` Q15 weights. The carried fields are the `S³` carry (`layers × dim` `i32`) and the 7-tap shift history. The band code is one header byte that was reserved as zero: code `0` writes the same bytes as before, and old readers refuse a non-zero byte.
   - Shared operators: one gate-and-band rule in the reference step, its backward pass, the prepared fast path, and the CUDA forward, backward and eval kernels.
   - Replay oracle: GPU-against-CPU finite parity (`0` diffs, band codes `0` and `1`), prepared-against-reference `0` diffs, and the M1 replay of the trained model against its GPU fixture.
   - Gradient and update: the backward pass uses `dg >> s` in the same integer state. AdamW is unchanged.
   - Serialization: lossless `to_bytes` and `from_bytes`, no numeric conversion.
3. **Run.** Copy the `antigravity-7` trainer into this folder, add the band parameter, and train one arm, `D=1024 L=6` with bands, on the Wick 4090 with the saved Arm 2's budget, data, seed and flags (`200M` + `50M` SFT). The control is the saved Arm 2 file, not retrained. `SHEET.md` with a non-author FIT, the PTX/SASS audit and a throughput profile come first.
4. **Read-out.** Reply counts on `m2-fresh256` and E2 first. Then `chat-v0-p2`, `E1`, the swapped-prompt delta, the horizon probe and live gates from the `antigravity-8` X-ray tool, and M1 speed.

## Done-Check

- FD adjoint, codec, prepared-parity and band tests pass; band code `0` reproduces the saved models' replay with `0` diffs; Gate 1 audit and Gate 2 parity pass; the run is classified under `SHEET.md`; `REPORT.md` puts negatives first; `uor-harness loop pr-check --pr <N>` PASS; fresh-context exact-head review; merged and verified on fresh `main`.

## Cancel Probe & Stop List

- **Cancel probe:** stop before the GPU run if any FD adjoint or parity test fails, or if band code `0` changes any saved-model output.
- **Stop list:** never open `dev-test.*`; no float, squashing, matmul or CUDA `/`; never touch another session's GPU job on Wick.
- **Not in this unit:** vocabulary re-permutation and moving PKM budget into depth. One change per run keeps the comparison readable.
