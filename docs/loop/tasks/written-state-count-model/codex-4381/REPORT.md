# Full matched count fit and ordinary reply comparison

## What did not work

[codex] Independent review found a missing ordinary-client argument in the evaluation launcher. The earlier launcher would have failed after spending compute on the two native endpoints. The corrected runner and its arguments were checked before conversation scoring. [Evaluation FIT](FIT-EVAL.md)

## What changed

[codex] The full fit now seals each counted shard before advancing a durable progress cursor. The artifact includes the original tokenizer and its deployment manifest in the same byte budget as each frozen native model. The ordinary P4 chat client can load this count table and serve the original role history. [Fit implementation](fit/README.md) · [Scorer](eval/README.md)

## Measurements

[codex] The independent input census found 3,084 shards, 100,051,587 supervised original IDs and 840,187,294 eligible suffix votes over nine orders. Wick completed the full fit in 17 min 31.08 s with 1,054,060 KiB peak host RSS. The independent stream audit matched all nine vote totals. The fit merged 580,864,384 shard-local cells into 349,955,543 global cells. Of 325,752,062 distinct winning keys, 890,997 fit in the 30,269,936-byte table. The tokenizer (265,393 bytes) and manifest (358 bytes) bring the actual deployment to exactly 30,535,687 bytes. Physical and Rust cold traces agreed on both registered fit prefixes. [Verified seals and bytes](evidence/verified-fit.txt) · [Global mass by order](evidence/global.mass) · [Physical merge log](evidence/merge.log) · [Registration](SHEET.md) · [Fit release](GO-FULL.md)

## Checks run at the head

[codex] The calibration suite reproduced packed finite bytes under clean and resumed fit. The scorer's finite controls distinguished wrong first IDs, incorrect EOS boundaries and collapsed pairs. All 178 role histories reproduced the original prompt token IDs. The ordinary reader's finite traces matched the standalone reader for EOS, cap and an absent key. Source and executable identities are in the two independent reviews. [Full-fit review](FIT-FULL.md) · [Evaluation review](FIT-EVAL.md)

## Skills used

[codex] The native-space cycle guided the integer representation, physical operator checks, durable restart and shared cold-read requirements.

## Still open

[codex] The three-arm comparison is running on Wick under a separate [evaluation release](GO-EVAL.json). It grades self-fed generation on the 89 pairs that contributed to fitting. It measures retention of the supervised answers. Transfer to unseen conversations requires a separate release. The 26 reserved pairs and official held records remain sealed.

## Plain summary

[codex] This experiment asks whether either trained geometric endpoint recalls more of the answers it saw than an exact suffix table can recall at the same deployed byte limit. It is running on the owned Wick RTX 4090.

## Migration and delivery

[codex] Move PR 1 merged at 17:18:54 UTC as 4fd2210acd7d. This branch includes main 91e3ccbe5. Origin fetch/push and the gh default resolve to R4-Laboratories/uor-r4. The old-org push URL is disabled. The freshly rebuilt release harness atomically installed with SHA-256 d74fea95bdcf2771fb49643ef76588d1127e4e19d4195c039a2480d2a85150d6. New issue 2028 still returns HTTP 404; this report and the main checkout's bench inbox hold the unit notes. The harness reports M1 at 6/6 and M2 at 0/512 toward 256. [Move PR](https://github.com/R4-Laboratories/uor-r4/pull/1) · [Unit PR](https://github.com/R4-Laboratories/uor-r4/pull/16)

[codex] During scoring, main advanced to 1e491cbdc. The merged M2 record now gives 512/512 development replies for the GPU-trained saved reader. The second draw with new values and familiar wording gave 124/128 pairs using the reader line. The registered fresh panel remains at zero, and M2 is in progress. The selected D11 artifact serves the saved question reader in front of M1 with the trunk idle during this read. The three frozen endpoints in the present comparison have their own immutable hashes. [M2 decision](../../m2-train-grounded-replies/claude-443/DECISION.md) · [New reader and outstanding controls](../../m2-train-grounded-replies/claude-447/REPORT.md)
