#!/usr/bin/env bash
# [claude] claude-458 Gate 0b on Wick: train kv and nokv (SHEET.md numbers), ablate kv, then score
# f0, kv, nokv and kv-ablated on the held-out split through the replay (--gpu) and the client.
# usage: run.sh RUN_DIR   (refuses an existing RUN_DIR). Needs UOR_458_BIN (the CUDA build),
# UOR_458_CHAT (uor-chat from this branch), UOR_458_TOKENIZER, UOR_458_F0.
set -euo pipefail
RUN=$1
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
B=${UOR_458_BIN:?}; T=${UOR_458_TOKENIZER:?}; F0=${UOR_458_F0:?}; : "${UOR_458_CHAT:?}"
P="$HERE/data.json"
if [[ -e "$RUN" ]]; then echo "refusing to overwrite $RUN" >&2; exit 1; fi
mkdir -p "$RUN"; cd "$RUN"
nvidia-smi --query-gpu=memory.used,memory.total,utilization.gpu --format=csv > gpu-before.csv
for ARM in kv nokv; do
  echo "=== train $ARM $(date -u +%FT%TZ)"
  "$B" gate0b-train --base "$F0" --base-sha256 8b67ccef1008d447fc2080780ddda3fe965aacb7a9b0104d3fdc1f50d322a90f \
    --data "$P" --tokenizer "$T" --arm "$ARM" --steps 2000 --batch 32 --lr-q8 8192 --sft-eos-shift 2 \
    --wd-shift 20 --eps 16 --seed 20261130 --o-gain-init 256 --out-ckpt "$ARM.uorbfy04" --out-report "$ARM-train.json"
done
"$B" gate0b-ablate --ckpt kv.uorbfy04 --out kv-ablated.uorbfy04
for ARM in kv nokv kv-ablated; do
  echo "=== score $ARM $(date -u +%FT%TZ)"
  "$B" gate0b-replay --ckpt "$ARM.uorbfy04" --data "$P" --tokenizer "$T" --out "$ARM-replay.json" --gpu
  bash "$HERE/score.sh" "$ARM" "$ARM.uorbfy04" "$ARM-client"
  jq -c '[.replies[] | .fact_reply, .partner_reply]' "$ARM-client/score.json" > "$ARM-client-replies.json"
  jq -c '[.conversations[] | .fact_reply, .partner_reply]' "$ARM-replay.json" > "$ARM-replay-replies.json"
  if cmp -s "$ARM-client-replies.json" "$ARM-replay-replies.json"; then echo "[$ARM] client == replay"; else echo "[$ARM] CLIENT DIFFERS FROM REPLAY"; fi
done
sha256sum ./*.uorbfy04 > artifacts.sha256
echo "GATE0B_RUN_DONE $(date -u +%FT%TZ)"
