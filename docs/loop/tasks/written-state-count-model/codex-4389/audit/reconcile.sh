#!/usr/bin/env bash
set -euo pipefail
umask 077
audit=/mnt/plexpool/uor-r4-corpus/runs/codex-4389-pair-key-support.ugGTW8UL/final-audit
tape=/mnt/plexpool/uor-r4-corpus/runs/20261128-codex-4372-wick.V02StqkU/custody-Pe5pSGRm/packet/inputs/train.jsonl
table=/mnt/plexpool/uor-r4-corpus/runs/codex-4388-count-fit.k6ljUxeu/fit-compact.Xnu1ckGg/table.bin
sha256sum --strict -c independent.sha256
sha256sum --strict -c inputs.sha256
jq -r '[.pair, .side, .id, (.prefix | join(","))] | @tsv' "$tape" | ./scan "$table" > replay.tsv 2> replay.txt
cmp pairs.tsv replay.tsv
cmp summary.txt replay.txt
jq -r '[.pair, .side, (.prefix | join(","))] | @tsv' "$tape" |
  perl -MDigest::SHA=sha256_hex -lane 'print join("\t", @F[0,1], sha256_hex(pack("v*", split(/,/, $F[2]))))' > fingerprints.tsv
awk -F '\t' 'BEGIN { OFS="\t"; split("0 1 2 4 8 16 24 32 64", depths, " ") }
  function deepest(mask, i) {
    for (i=1; mask>=2; i++) mask=int(mask/2)
    return depths[i]
  }
  NR==FNR { hash[$1,$2]=$3; next }
  FNR>1 {
    if (!(($1,"A") in hash) || !(($1,"B") in hash)) exit 1
    print hash[$1,"A"], hash[$1,"B"], $2, deepest($3), deepest($4), $11, $12
  }' fingerprints.tsv pairs.tsv | sort > normalized-independent.tsv
jq -er '.rows[] | [.prefix_sha256[], .shared_suffix_ids, .entry_depths[], (if .same_entry_key then 1 else 0 end), (if .all_continuations_certified then 1 else 0 end)] | @tsv' "$audit/pairs.json" |
  sort > normalized-primary.tsv
test "$(wc -l < normalized-independent.tsv)" -eq 89
test "$(wc -l < normalized-primary.tsv)" -eq 89
test "$(cut -f1,2 normalized-independent.tsv | uniq | wc -l)" -eq 89
cmp normalized-independent.tsv normalized-primary.tsv
jq -e '.pairs == 89 and .same_entry_key == 89 and .all_continuations_certified == 89 and .continuation_inconclusive == 0 and .entry_depth_per_side == {"4":172,"8":6}' "$audit/summary.json" >/dev/null
printf 'pair_prefix_digest_entry_depth_shared_tail_certificate_agreement=89/89\n'
sha256sum "$audit/pairs.json" "$audit/summary.json" reconcile.sh normalized-independent.tsv normalized-primary.tsv
