# [codex] Wick custody and independent TRAIN recovery

[codex] The completed archive is in `custody-train-v2` at the run path below. The first custodian rejected a source path that the signed build accessed through a directory symlink. The corrected custodian admits exactly that original member name, resolved source path and signed file hash. A fresh archive retained 1,118 members. Its independent extraction reproduced the entire TRAIN packet and all five ordinary grades byte for byte. [Restore receipt](evidence/native-train-restore.json)

Run this from Wick after the registered `train-run-v1` has both completed and sealed. Pass the directory containing `release-v2/` and `train-run-v1/`, and use a new custody name. A failed or interrupted archive attempt stays in its own directory.

```sh
run=/mnt/plexpool/uor-r4-corpus/runs/codex-4411-recurrent.zh5StPOb
bash /path/to/archive-wick.sh "$run" custody-train-v1
```

The archive binds the executed GO, independent FIT, authorization record, exact run manifest, source-build and audited-object manifests, and both sealed TRAIN packets. It follows only explicit files and member lists. The private inputs are the released TRAIN article source, both TRAIN editorial receipts and the TRAIN fitter packet. The archive also retains the frozen checkpoint, all four fitted checkpoints, their ordinary-client manifests and captures, the pinned tokenizer, native client and stock CUDA readers, and the fit and physical replay receipts. No protected transfer, chat or reasoning text enters the archive.

The script checks the compressed stream, extracts it into a fresh directory, and verifies every member and digest in the restored manifests. It independently checks all five restored checkpoints against the frozen payload and declared layer-4 Q12/Q15 allowlists, including their serialized geometry and FNV-1a integrity checksum. For the four fitted arms it confirms the exact changed-word counts, 768 ordered steps and 20,928 supervised IDs. The protected optimizer-moment claim comes from the signed fit receipts. Each model hash is matched to its captured recurrent and ordinary replay. The restored panel binary rebuilds the complete TRAIN packet from the restored released source and regrades all five ordinary captures. Both products must match the original files byte for byte. These recovery operations use no GPU or model forward pass.

The successful custody directory contains `4411-train-private.tar.zst`, its checksum, the sealed member ledger, the fresh extraction, and `verification.json`. A person with authorized private access can verify the raw archive independently using the manifest path reported in `verification.json`.

```sh
cd "$run/custody-train-v2"
sha256sum --strict -c archive.sha256
restore=$(mktemp -d "$PWD/readback.XXXXXXXX")
tar --zstd -xf 4411-train-private.tar.zst -C "$restore"
manifest=$(jq -er .wick.manifest verification.json)
(cd "$restore"; sha256sum --strict -c "$manifest")
```

Keep raw TRAIN source, targets, captures and deployable model bytes on authorized Wick custody. The script emits a separate `aggregate.json` with aggregate grades and artifact identities for a separately authorized metadata publication. It performs no upload.
