# NCQ-001C: frozen Gate0c first-divergence causal verdict

Status: **PASS_FROZEN_REPLAY_PARITY; TWO_ELECTION_FAILURE_CLASSES; NO_PRODUCTION_FIX_PROMOTED**.

Date: 2026-11-30. Owner Mac ARM64 native replay, isolated checkout `~/uor-r4-ncq-006b`.
Base source commit: `e6b4cab2c3a079368466d0499a919d96900ea7fb`.
Retained Gate0c checkpoint SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`.
Tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
Pool B dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.

## Experiment

The native `ButterflyV4Prepared::step_greedy` elects one of 64 coarse cells and then one of 64 fine tokens. On the frozen state immediately preceding a registered first-divergence or control suffix token, test four arms:

A. Native election, then ordinary native continuation.
B. Disable contextual copy mixing **for that one election only**, then ordinary continuation.
C. Force the correct coarse cell while retaining the native fine election and copy mixing; ordinary continuation.
D. Force one correct next token; ordinary continuation.

This instrument re-elects using the existing integer score and copy functions on the already computed frozen hidden state. It checks the native re-election equals the normal fast-path output before interpreting interventions. No trained weights, memory/source choices or preceding state are changed. Forced-cell and forced-token arms are diagnostic oracles, never candidate production operations.

The full original 64-conversation replay with the diagnostic enabled preserved its digest exactly:
`00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
Fact accuracy 59/64; EOS 128/128; complete serialized conversation parity.
The native-vector unit suite passed 120/120; `git diff --check` passed.

## Eight registered states and exact replies

| Doc | Population | Target token | Native | Copy disabled | Correct coarse cell | Correct token |
|---:|---|---|---|---|---|---|
| 0 | Powder notebook control | ` in` | exact | exact | exact | exact |
| 1 | Sheep notebook control | ` in` | exact | exact | exact | exact |
| 16 | Hair spelling failure | ` c` | fail | fail | exact | exact |
| 17 | Safely spelling failure | ` c` | fail | fail | exact | exact |
| 32 | Decide notebook failure | ` in` | fail | fail | fail | exact |
| 33 | Agreed notebook failure | ` in` | fail | fail | fail | exact |
| 48 | Leave spelling failure | ` c` | fail | fail | exact | exact |
| 49 | List spelling control | ` c` | exact | **fail** | exact | exact |

All branches reached natural EOS. A successful forced-token branch means the model completed the entire remainder of that exact expected reply, not merely that its next token was corrected.

## Coarse election observations

- Doc 16 hair: native cell 0, target cell 1; native winning coarse score 32044, target coarse score 20551. Forcing cell 1 correctly elects ` c`.
- Doc 17 safely: native cell 0, target cell 1; winner 28575, target 28027. Forcing cell 1 correctly elects ` c`.
- Doc 48 leave: native cell 0, target cell 1; winner 29016, target 22283. Forcing cell 1 correctly elects ` c`.
- Docs 32/33 decide/agreed: native and target cell are both 0; forcing the target cell changes nothing. The fine election still chooses `.` instead of ` in`.
- Doc 49 list: native copy-enabled election chooses target cell 1, but disabling copy elects cell 0 and truncates the reply. Copy mixing is useful in a matched retained successful state.

## Causal verdict

1. Three spelling failures are **coarse-cell election failures** at first divergence. Coarse correction suffices to recover each full native reply.
2. Two notebook failures are **fine-token election failures** within an already correct coarse cell. A correct-token intervention suffices to recover both full replies.
3. One-step copy disabling recovers no failed reply and damages a successful spelling control. Global copy suppression is contraindicated by these observations.
4. The original model has enough conditional continuation behavior to complete all five replies once the first incorrect token is corrected. This does not prove that the full predictive state is sufficient for arbitrary out-of-distribution language.
5. These are frozen-state, teacher-forced-first-divergence counterfactuals. No autonomous learned correction or acquisition improvement has been demonstrated.

## Reproduction and evidence

Mac private input directory: `~/uor-r4-ncq-inputs`.
Native diagnostic run:
`R4_NCQ_DIVERGENCE=1 butterfly-v4 gate0b-replay --unit claude-459 --ckpt ... --tokenizer ... --data ... --out ...`.
Source modifications remain in isolated checkout and are **not included** in documentation PR.
Native full replay: `~/uor-r4-ncq-inputs/ncq-div.json`.
Four-arm instrument output: `~/uor-r4-ncq-inputs/ncq-div.stderr`.
Build log: `/tmp/ncq-div-build.log`.
Regression log: `/tmp/r4-ncq001c-regression.log`.
Evidence SHA-256, stderr: `718b80cdaddc21ac1b2894ad41179f28fe68aa27547e6856acacc2c5563bc4d9`.
Evidence SHA-256, replay JSON: `09da3f5cdae9de24fd7a1bf4b827e6b473339b22bec01d799e7852c1252ffaf6`.

## Next native qualification

NCQ-001D: **task-conditioned coarse and fine score census** on these eight exact states, including raw writer scores, copy contributions, selected source provenance, valid target token/cell margin, and same-state matched interventions. Compare geometric learned mechanisms rather than accepting oracle target corrections as deployment candidates. Investigate which *legal geometric parameter updates* can move the actual required margins without destroying the retained successful `list` case and earlier fact readout. Evaluate first-divergence recovery and mandatory retained gates in a disposable copy only.

No architecture replacement, softmax, dense matmul, rented compute, training, checkpoint promotion or direct main modification.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]