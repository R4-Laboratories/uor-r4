#!/usr/bin/env bash
# Join verified predictions to the original released prefixes only after serving has finished.
set -euo pipefail
umask 077
[[ $# == 5 ]] || { echo 'usage: attribute.sh TRAIN.jsonl SUFFIX-ROWS.jsonl FULL-FIT-DIR RETENTION-ELF NEW-DIR' >&2; exit 64; }
tape=$(realpath -e "$1")
rows=$(realpath -e "$2")
fit=$(realpath -e "$3")
reader=$(realpath -e "$4")
out=$(realpath -m "$5")
mkdir "$out"
cd "$out"
echo "04bd9afa81b3add647bfcd7d3db38ddfea4c5f5b404f74dd31aa7a1e09158072  $tape" | sha256sum --strict --status -c -
jq -nr --slurpfile t "$tape" --slurpfile s "$rows" '
  def ids: map(.id) | sort;
  if ($t|ids) != [range(1;179)] or ($s|ids) != ($t|ids) then error("incomplete or duplicated roster") else . end |
  INDEX($s[]; .id) as $by_id |
  $t[] | . as $a | $by_id[(.id|tostring)] as $b |
  if .pair != $b.pair or .side != $b.side or .expected != $b.expected or .expected[0] != $b.gold_opening_id
    or $b.emitted[0] != $b.actual_opening_id or (.prefix|length) != $b.prefix_tokens
    or ($b.effective_orders|length) != ($b.emitted|length)
    or ($b.winner_counts|length) != ($b.emitted|length)
  then error("row mismatch") else . end |
  [.id,.pair,.side,.expected[0],$b.effective_orders[0],$b.actual_opening_id,$b.winner_counts[0],(.prefix|join(","))] | @tsv
' > queries.tsv
"$reader" "$fit/global.cells" "$fit/global.mass" queries.tsv > openings.tsv
jq -Rn '
  [inputs | split("\t")][1:] | map({pair:(.[1]|tonumber), side:.[2], correct:(.[3]==.[5]), raw:(.[3]==.[8]), class:.[11], order:(.[7]|tonumber)}) |
  def counts(f): group_by(f) | map({key:(.[0]|f|tostring), value:length}) | from_entries;
  def pairs(f): group_by(.pair) | map(select(length == 2 and all(.[];f))) | length;
  if length != 178 or (group_by(.pair)|length) != 89 or any(group_by(.pair)[]; (map(.side)|sort)!=["A","B"]) then error("invalid pair roster") else . end |
  {rows:length, classes:counts(.class), unpruned_orders:counts(.order), served_pairs:pairs(.correct), unpruned_pairs:pairs(.raw)}
' openings.tsv > summary.json
sha256sum "$tape" "$rows" "$reader" "$fit/SEALED" queries.tsv openings.tsv summary.json > sources.sha256
