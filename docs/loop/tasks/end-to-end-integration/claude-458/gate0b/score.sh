#!/usr/bin/env bash
# [claude] claude-458 Gate 0b: the held-out (Pool B) replies of one saved file through the ordinary
# client (uor-chat --butterfly-v4, greedy, cap 48). Turn 2 is given the client's own turn-1 reply.
# usage: score.sh LABEL CHECKPOINT OUT_DIR   (CPU; refuses an existing OUT_DIR)
set -euo pipefail
LABEL=$1; CKPT=$2; OUT=$3
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN=${UOR_458_CHAT:?set UOR_458_CHAT to the uor-chat built from this branch}
TOK=${UOR_458_TOKENIZER:?set UOR_458_TOKENIZER to the pinned tokenizer.json}
DATA="$HERE/data.json"
if [[ -e "$OUT" ]]; then echo "refusing to overwrite $OUT" >&2; exit 1; fi
mkdir -p "$OUT/conv"
SHA=$(sha256sum "$CKPT" | cut -c1-64); TSHA=$(sha256sum "$TOK" | cut -c1-64)
M="$OUT/manifest.json"
jq -cn --arg c "$SHA" --arg t "$TSHA" '{schema:"uor-r4.butterfly-v4-chat/1",checkpoint_sha256:$c,tokenizer_sha256:$t,dialogue_protocol:2,vocab_size:4096,bos_id:0,eos_id:1}' > "$M"
MSHA=$(sha256sum "$M" | cut -c1-64)
N=$(jq '[.rows[] | select(.split=="B")] | length' "$DATA")
fact=0; partner=0; rows="[]"
for i in $(seq 0 $((N - 1))); do
  row=$(jq -c "[.rows[] | select(.split==\"B\")][$i]" "$DATA")
  id=$(jq -r .id <<< "$row"); v=$(jq -r .version <<< "$row")
  user1=$(jq -r .user1 <<< "$row"); want1=$(jq -r .fact <<< "$row")
  q2=$(jq -r .q2 <<< "$row"); want2=$(jq -r .partner <<< "$row")
  c1="$OUT/conv/$id-$v-1.json"; c2="$OUT/conv/$id-$v-2.json"
  jq -cn --arg u "$user1" '[{role:"user",content:$u}]' > "$c1"
  "$BIN" --butterfly-v4 "$M" "$MSHA" "$CKPT" "$TOK" "$c1" 48 > "$OUT/conv/$id-$v-1.reply" 2> "$OUT/conv/$id-$v-1.stop" || true
  r1=$(sed -e 's/^ //' "$OUT/conv/$id-$v-1.reply")
  jq -cn --arg u "$user1" --arg a "$r1" --arg q "$q2" '[{role:"user",content:$u},{role:"assistant",content:$a},{role:"user",content:$q}]' > "$c2"
  "$BIN" --butterfly-v4 "$M" "$MSHA" "$CKPT" "$TOK" "$c2" 48 > "$OUT/conv/$id-$v-2.reply" 2> "$OUT/conv/$id-$v-2.stop" || true
  r2=$(sed -e 's/^ //' "$OUT/conv/$id-$v-2.reply")
  s1=$(grep -o 'stop=[a-z_]*' "$OUT/conv/$id-$v-1.stop" | head -1); s2=$(grep -o 'stop=[a-z_]*' "$OUT/conv/$id-$v-2.stop" | head -1)
  h1=false; h2=false
  [[ $s1 == stop=eos && "$r1" == "$want1" ]] && { h1=true; fact=$((fact+1)); }
  [[ $s2 == stop=eos && "$r2" == "$want2" ]] && { h2=true; partner=$((partner+1)); }
  rows=$(jq -c --arg id "$id" --arg v "$v" --arg r1 "$r1" --arg w1 "$want1" --arg s1 "$s1" --argjson h1 $h1 \
    --arg r2 "$r2" --arg w2 "$want2" --arg s2 "$s2" --argjson h2 $h2 \
    '. + [{id:$id,version:$v,fact_reply:$r1,fact_expected:$w1,fact_stop:$s1,fact_hit:$h1,partner_reply:$r2,partner_expected:$w2,partner_stop:$s2,partner_hit:$h2}]' <<< "$rows")
done
pairs=$(jq '[group_by(.id)[] | select(all(.fact_hit))] | length' <<< "$rows")
jq -n --arg l "$LABEL" --arg c "$SHA" --argjson f $fact --argjson p $partner --argjson pr $pairs --argjson n $N --argjson rows "$rows" \
  '{unit:"claude-458",what:"gate0b-client-score",label:$l,checkpoint_sha256:$c,fact_hits:$f,fact_turns:$n,fact_pairs_both_exact:$pr,partner_hits:$p,replies:$rows}' > "$OUT/score.json"
echo "[score $LABEL] fact=$fact/$N pairs=$pairs/$((N / 2)) partner=$partner/$N checkpoint=$SHA"
