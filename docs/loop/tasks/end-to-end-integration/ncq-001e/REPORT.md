# NCQ-001E: bounded joint sparse parameter feasibility screen

Status: **PASS_NATIVE_JOINT_FEASIBILITY; NO_LEARNED_ACQUISITION; NO_RETAINED_GATE_ON_UPDATED_MODEL**.

Date: 2026-11-30. Owner ARM64 Mac, isolated development checkout `~/uor-r4-ncq-006b`.
Base source commit: `e6b4cab2c3a079368466d0499a919d96900ea7fb`.
Retained checkpoint SHA-256:
`672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256:
`a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Pool B data SHA-256:
`e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.

## Problem

The retained Gate0c model retrieves the correct fact values, but five replies truncate at the first continuation token. NCQ-001C established three coarse-cell failures and two within-cell fine-election failures. NCQ-001D measured raw writer and contextual-copy margins and showed that four of five failed elections could not be fixed by any one tested integer coefficient change.

## Frozen-state joint-feasibility experiment

On each of eight registered pre-election states, use the exact native `ButterflyV4Prepared` integer scalar head and `kv_mix` operators. The experimental probe clones the trained model, adjusts existing i16 target row coefficients, constructs a prepared model, then re-elects using the *same frozen state*. It does not alter the original checkpoint, previous state or production inference path.

Candidate positions: 675, 7, 128, 256, 512, 800, 900, 31.
Candidate deltas: ±4096, ±16384, ±32767, each clamped into i16.
For each state, independently screen at most 48 candidate single-coordinate moves and choose the highest positive-margin candidates on distinct coordinates. Re-evaluate 1, 2, 3 and 4 chosen coordinates together in the actual native scoring function. The candidate search knows the expected target token and is therefore an *oracle-guided diagnostic*, not a learned update rule or context-conditioned inference mechanism.

The 3 controls are docs 0, 1 and 49. The 5 failed states are docs 16, 17, 32, 33 and 48.

## Results

| Doc | Population | Baseline margin | Joint coordinates tested | Earliest first-token correction | Four-coordinate margin |
|---:|---|---:|---:|---:|---:|
| 0 | powder notebook success | 0 | 1–4 | already correct | 0 |
| 1 | sheep notebook success | 0 | 1–4 | already correct | 0 |
| 16 | hair spelling failure | -11493 | 1–4 | none | -3987 |
| 17 | safely spelling failure | -548 | 1–4 | **1** | 0 (tie, native elected target) |
| 32 | decide notebook failure | -4987 | 1–4 | **3** | 0 (tie, native elected target) |
| 33 | agreed notebook failure | -5424 | 1–4 | **4** | 0 (tie, native elected target) |
| 48 | leave spelling failure | -6733 | 1–4 | none | -777 |
| 49 | list spelling success | 0 | 1–4 | already correct | 0 |

For a zero reported target-vs-winner margin, the actual re-election selected the target under native tie rules. These are first-token results on a frozen state, not complete self-fed reply qualification after actual modified-parameter prompt replay.

The controls stayed correct for the tested *state-specific* modifications. They were **not** re-evaluated under a joint *shared model update* spanning all examples. Therefore this is not proof of no forgetting or cross-task retention.

## Actual execution integrity

The unmodified retained model was replayed through the full Pool B during diagnostic evaluation: 59/64 exact replies, 128/128 natural EOS. Full replay digest and serialized conversations matched:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
All 120 native-vector unit tests passed, zero failures. `git diff --check` passed.

Evidence retained outside Git:
- `~/uor-r4-ncq-inputs/ncq001e-joint.stderr`, SHA-256 `68b07cfc433de74b9c5217320f9816b82897c99996d7e693188088e5448e6f8e`
- `~/uor-r4-ncq-inputs/ncq001e-joint.json`, SHA-256 `692aaec6fb6995688f759923808ff26b59530c69af5872fbff477acfd0f9a5d9`
- `/tmp/ncq001e-regression.log`

No training, GPU use, source promotion, checkpoint save, main checkout modification, or model deployment took place. Diagnostic changes remain in isolated source.

## Limitations and next decision

The current joint screen demonstrates **geometric parameter feasibility for 3/5 first-token elections**, not a trained architecture breakthrough. The two remaining spelling failures retain negative margins with four selected changes. The selected coordinates were chosen with ground-truth targets and can have broad side effects, so they must never be deployed as a memorized exception or considered a learned solution.

Next: NCQ-001F. Implement a separately instrumented, disposable shared-parameter update candidate using a geometrically lawful integer learning signal, then run the actual full native self-fed reply panel, same-artifact retained controls and optimizer reachability checks. Distinguish update availability from learned acquisition; reject any update that changes positive controls or worsens fact/EOS qualification. Keep D94 and charter constraints.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]