# NCQ-001N: Native source-value onset, first-divergence and copy-cursor qualification

Status: **PASS_NATIVE_CAUSAL_CENSUS; PASS_FROZEN_REPLAY_PARITY; VALUE_ONSET_SOURCE_RECOVERY; FAIL_GLOBAL_ADVANCE_RETENTION; NO_PROMOTION**.

Date: 2026-12-01. Executed on owner's ARM64 Mac through Remote Desktop Commander, isolated checkout `~/uor-r4-ncq-006b` pinned to `e6b4cab2c3a079368466d0499a919d96900ea7fb`. D84 finite CPU development only; D94 GPU qualification remains authoritative.

## Inputs and invariants

- Original retained Gate0c model SHA-256: `672d5f377e30943fea68277b8f37ad6841151a1bcabf973d4d0cc2c4c1f38e1e`, reverified unchanged.
- ByteBPE tokenizer SHA-256: `a9fb13f70c69ffe5afed40c8251a8e702adf0b00732d35ccff9457a3309ee377`.
- Original Gate0c training/evaluation dataset SHA-256: `e294e630e655c69be32b6bf094255550651f25fbbdfde3e47abee20bec7f5e5d`.
- Extra Gate0d evaluation dataset SHA-256: `71c43cef32dfa01ff2f53e186d551d3e7514f49e4c9cba726ae9405abdbe8d96`.
- Frozen Gate0c replay digest: `00ba33ce4988e58574a6cc053e1fd3d5c913c978baff879baee7f344b16434d6`.
- Eval populations: 64 original Gate0c Pool B dialogues; 64 each of Gate0d P (new prose templates), M (novel single-word values) and W (novel multiword values). Each dialogue has two native self-fed replies.

The native `gate0b-replay` diagnostic flags `R4_NCQ_NOVEL_FIRST` and `R4_NCQ_VALUE_ONSET` replay the unchanged original checkpoint through `ButterflyV4Prepared::step_greedy`. No training, new architecture, learned parameter change or inference-time oracle is used in these census arms.

## Frozen first-divergence procedure

For each first-turn fact reply, encode the original expected fact token sequence; find its **first unequal next token** versus the model's self-fed continuation (including early EOS). Teacher-force only the previously correctly emitted prefix to the mismatch. Assert the prepared native step's prediction at that frozen state equals the observed self-fed next token. Query the actual integer mixed hierarchical coarse and fine margins (`ncq_margins`), copy-gate value, source-value positions and sparse read's picked source mass. Record an exact next-token counterfactual from `ncq_elect` with (a) copy disabled for that one election, and (b) the supervised target coarse cell forced for that one election. Both are **diagnostic oracle/ablation probes**, not proposed serving procedures.

### Full first-divergence census

| Split | Exact complete fact replies | Failed first elections | Incorrect coarse cell | Incorrect fine token in right cell | Source-value read mass zero at first error | Failed first token is first generated token |
|---|---:|---:|---:|---:|---:|---:|
| Gate0c B | 59/64 | 5 | 3 | 2 | 5 | 0 |
| Gate0d P | 0/64 | 64 | 56 | 8 | 64 | 48 |
| Gate0d M | 0/64 | 64 | 44 | 20 | 50 | 0 |
| Gate0d W | 0/64 | 64 | 44 | 20 | 46 | 0 |

The selected copy gate remains active in every failing state. The required next-token ID occurs among marked source-value token IDs in **63/64 M** and **64/64 W** cases; the exception and any B/P counts are sensitive to context-specific tokenization. This is not enough by itself to conclude correct source provenance.

The original Gate0c B complete 64-conversation replay, including its exact `conversations` objects and historical replay digest, matched unchanged for each of the baseline, one-step intervention, and value-onset diagnostics.

### One-step causal election probes

| Split | Correct next token after disabling copy for one election | Correct next token after forcing target coarse cell for one election | Copy improves the target-vs-mixed-winner coarse margin | Copy worsens that coarse margin |
|---|---:|---:|---:|---:|
| Gate0c B (five failures) | 0/5 | 3/5 | 3/3 wrong-coarse cases | 0/3 |
| Gate0d P | 32/64 | 38/64 | 0/56 wrong-coarse cases | **56/56** |
| Gate0d M | 1/64 | 12/64 | 32/44 wrong-coarse cases | 12/44 |
| Gate0d W | 0/64 | 11/64 | 38/44 wrong-coarse cases | 6/44 |

The one-step no-copy improvement in P does **not** establish complete reply recovery, and global copy disabling previously broke Gate0c retained controls. The Gate0d P issue primarily begins at response-frame selection: 48/64 first errors occur before any response token is emitted correctly. Interpreting zero source-value mass there as a failed lookup would be a category error.

## Independently observed first source-value token

Separately locate the first ByteBPE token overlapping each expected source-value span in the *fact reply*, teacher-force the response prefix to that value onset and measure the actual token, source-read provenance and Q15 mass. Record whether that value onset lies on the original self-fed prefix. This diagnostic position is **not guaranteed to be on path for P**, and is explicitly marked.

| Split | Correct first value token | Positive source-value read mass | Full 32768 Q15 source-value mass | Source-value onset on self-fed path | Entire source value correctly copied |
|---|---:|---:|---:|---:|---:|
| Gate0c B | 64/64 | 64/64 | 60/64 | 64/64 | 64/64 |
| Gate0d P | 0/64 | 0/64 | 0/64 | 0/64 | 3/64 |
| Gate0d M | **64/64** | **64/64** | 61/64 | 63/64 | **0/64** |
| Gate0d W | **64/64** | **64/64** | **64/64** | 64/64 | **0/64** |

This is the decisive diagnostic: **the frozen model can locate and emit the start of novel source values**. For M and W, complete-value fidelity collapses even though the first value token and source selection are correct. By the later first-divergence point, marked source-value read mass has fallen to zero in 50 M cases and 46 W cases. In 48 M and 46 W cases, it was a full Q15 source selection at value onset and zero at first divergence. This is evidence of a *source-value continuation/provenance loss* correlated with output-election failure, not proof that a single missing source vote is the only causal mechanism. At the first-divergence point, 44/64 M and 44/64 W cases also elect an incorrect coarse cell.

Gate0c's five errors occur *after* the complete source value was already copied, so its zero read mass at the suffix error is not evidence of a failed value lookup. The four populations must not be collapsed into one diagnostic.

## Parameterless existing advancing-copy control

The existing native `ButterflyV4Model::enable_advancing_copy()` capability (claude-463) was activated **only on a disposable in-memory model copy**, with the original frozen learned parameters and no training. This enables the existing `kv_advance_cursor` source-position cursor, not a new codepath, learned gate or oracle.

| Split | Baseline facts | Advancing-copy facts | Baseline partner replies | Advancing-copy partner replies | EOS both |
|---|---:|---:|---:|---:|---:|
| Gate0c B | 59 | **57** | 64 | **43** | 128 |
| Gate0d P | 0 | 0 | 0 | 0 | 128 |
| Gate0d M | 0 | **5** | 64 | **42** | 128 |
| Gate0d W | 0 | 0 | 64 | **43** | 128 |

The advancing cursor recovers 5 complete M facts but loses many previously correct partner replies and some established Gate0c facts, so **FAIL_RETAINED_CONTROLS**. The feature must not be globally enabled as an acquisition fix.

### Direct causal cursor failure trace

The `kv_advance_cursor` operator advances previous copy votes to the next passage token when the newly fed token matches the token at the previously voted source entry; those votes override the current query's source picks until they expire.

At the first value token under the advancing-copy arm, the current query still picks the **correct marked source value with Q15 weight 32768** in the registered notebook cases. Yet an active cursor carries a distinct *non-source frame position* (weight 32768), and the model outputs ` one` instead of the required source word. This exact wrong-source cursor state is observed in **4/64 Gate0c B**, **4/64 M**, and **4/64 W** first-value-onset states, all notebook frame cases (docs 0,1,32,33).

For example, M doc 0: native query selects the source value at full Q15 mass and predicts ` n` when copy advance is off. With advance enabled, cursor points to prompt position 9 (not the marked source), carries Q15 weight 32768 and changes the prediction to ` one`. This is a directly observed *premature frame-to-source cursor takeover*, not merely conjectured. Cursor activation is not itself always harmful: the cursor also selects marked source entries for many other examples. Its activation policy must be source- and obligation-conditioned, not blanket.

The advancing copy changed original Gate0c partners from 64 to 43 and M partners from 64 to 42. Do not equate isolated partial M value improvements with retained generalization.

## Evidence, tests and limitations

- All original Gate0c B replay digests and complete conversation objects were **exactly equal** to the frozen historical reference in all read-only diagnostic arms.
- Native release build completed successfully; full `cargo test --offline -p uor-r4-native-vector --lib`: **123/123 PASS**, zero failed.
- `git diff --check`: PASS. Retained checkpoint SHA-256 unchanged and original `~/uor-r4` main checkout clean.
- Native diagnostic evidence on owner Mac: `~/uor-r4-ncq-inputs/ncq001n-{B,P,M,W}-arms.{json,stderr}`, `ncq001n-value-{B,P,M,W}.{json,stderr}`, `ncq001n-advance-{B,P,M,W}.{json,stderr}`, `ncq001n-cursor-advance-{B,M,W}.{json,stderr}`, source analysis rows `ncq001n-value-*-rows.json` and `ncq001n-div-*-rows.json`.
- Important SHA-256 seals:
  - B first-divergence diagnostic stderr `a166f42dc52350479878605fce41b289e51b6fade68e260f55e4a34f99fee281`
  - P first-divergence diagnostic stderr `fa7488a4b1ee7a15eaa5c6f71500411151804d41e5231b689dad26f8ad615f84`
  - M first-divergence diagnostic stderr `bc47e6d9a27860e3ba3aa8283fd6659421b5c0352409d6b0916b963fd6d4c916`
  - W first-divergence diagnostic stderr `b6efc21efa28c3718b8f4008c25c8af0007e84b2c8973c540ca72713ef81cdbb`
  - M value-onset diagnostic stderr `b6b32d9f34be747eecd8c7105577ea0397799c3ac2ca2c44851e8e4c9d66d707`
  - W value-onset diagnostic stderr `ca6337f086e824c8c9f2d67b13fa1a2a856fd86adb96c649f3e2d2a66ca89da8`
  - Advancing-copy M replay JSON `49cfb52a47548a97dd68df1e00ead1632b27fc7e47ccb1aa2ac4a160f257ba74`
  - Advancing-copy B replay JSON `946b6256e03fd85281c03d28e4ed73179c13f6dfe4f2009135796bedc2855087`
  - Advancing-copy M cursor trace stderr `612911b9d7ca7ceafe78669eca614b8efd8f324621ead03cf191822a8d3436c4`
  - Isolated full experimental Rust source diff SHA-256 `489ee1bb8a077c5eac460a17bdb40832bb0e88622f01298a624c955e0bbc3d90`.
- Regression log: `/tmp/ncq001n-native-tests.log`.
- This is a closed finite diagnosis, not a new trained model, not demonstrated general language ability, not GPU qualification, and not a claim that every novel-word error is caused uniquely by missing source read.

## NCQ-001O: next falsifiable research direction

Develop and qualify a *source-provenance-bound continuation obligation* in the existing integer geometry: maintain source/value identity across copied subword tokens, while refusing to advance a cursor from an unrelated response-frame token. It must use observable task/source state and dynamically inferred provenance, **never a ground-truth answer span at inference**. A finite first experiment should trace cursor entry identities at source onset and subsequent copied pieces, then test an explicitly scoped, counterfactual gate on a disposable model clone with both positive source continuations and negative frame/partner controls. Preserve the existing Gate0c successes, partner replies, proper EOS and the Gate0d novel-word/value populations in separately registered validation/test cohorts. No global copy disabling, global advancing-copy enabling or architectural pivot is supported.

Documentation-only GitHub PR and governance/merge-queue review required. Experimental source remains uncommitted in the isolated Mac worktree.

[executed on device: Caseys-MacBook-Pro.local (fb5bd4fc-de68-4f75-b674-a7b5a24eef94)]