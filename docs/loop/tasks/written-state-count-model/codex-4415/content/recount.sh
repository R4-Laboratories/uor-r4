#!/usr/bin/env bash
set -euo pipefail
# Detached, read-only scoring of the six archived 4414 ordinary arms.
here=$(cd "$(dirname "$0")" && pwd)
runs=/mnt/plexpool/uor-r4-corpus/runs
capture=$runs/codex-4414-cold-CvUSmFz9
truth=$runs/codex-4414-p4-ordinary.AAONqtrM/packet-v1/truth/truth.jsonl
printf '%s  %s\n' '10a6fa2695b36ee59656e47a55c5223969c0d079b729c5c4ef78dd24fa9b0453' "$truth" '4953fa142f035e2b9e65ed6939e988c48e4d74ca19dcf93058aae0d7a5ea7870' "$capture/members.sha256" | sha256sum --strict --status -c -
(cd "$capture" && sha256sum --strict --status -c members.sha256)
for arm in frozen zero geometry-441400 geometry-441401 ordered-441400 ordered-441401; do
  while IFS= read -r row; do
    id=$(jq -er '.id|select(test("^[0-9a-f]{24}$"))' <<<"$row")
    jq -c --argjson row "$row" ' $row + {generated_ids: .generated_ids} ' "$capture/$arm/$id.stdout.json"
  done < "$truth" | jq -es -f "$here/pairs.jq" | jq -c --arg arm "$arm" '. + {$arm}'
done | jq -s .
