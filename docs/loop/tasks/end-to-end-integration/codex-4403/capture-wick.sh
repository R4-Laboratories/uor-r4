#!/usr/bin/env bash
# [codex] Collect in a fresh private directory on Wick. The GO binds every executable and input.
set -euo pipefail
umask 077
[[ $# == 3 ]] || { echo 'usage: capture-wick.sh GO_JSON GO_SHA NEW_OUTPUT' >&2; exit 2; }
go=$1
out=$3
hash(){ sha256sum "$1" | cut -d' ' -f1; }
test "$(hash "$go")" = "$2"
jq -e '.lab=="codex" and .unit==4403 and (.phase=="finite" or .phase=="measure") and (.pins|length)>0' "$go" >/dev/null
jq -r '.pins|to_entries[]|.value.sha256+"  "+.value.path' "$go" | sha256sum --strict --quiet -c -
path(){ jq -er --arg k "$1" '.pins[$k].path' "$go"; }
test "$(hash "$0")" = "$(hash "$(path dispatch)")"
test ! -e "$out"
mkdir "$out"
date -u +%FT%TZ > "$out/STARTED"
trap 'rc=$?; date -u +%FT%TZ > "$out/ENDED"; echo "$rc" > "$out/exit-code"' EXIT
stage=$(path stage)
gpu=$(path gpu)
tokenizer=$(path tokenizer)
export CUDA_VISIBLE_DEVICES=GPU-7c813ad0-2151-bb1d-5efb-a3340b9a6a41
export CUDA_DISABLE_PTX_JIT=1 CUDA_DISABLE_JIT=1
unset CUDA_FORCE_PTX_JIT CUDA_FORCE_JIT
exec 9<>/tmp/uor-r4-wick-gpu0.lock
flock -n 9
test -z "$(nvidia-smi -i "$CUDA_VISIBLE_DEVICES" --query-compute-apps=pid --format=csv,noheader)"
nvidia-smi -i "$CUDA_VISIBLE_DEVICES" --query-gpu=uuid,name,driver_version --format=csv > "$out/device.csv"
if [[ $(jq -r .phase "$go") == finite ]]; then
  "$gpu" finite > "$out/device-finite.log"
  pair=$(path pair)
  "$stage" stage-train "$pair" "$(hash "$tokenizer")" "$out/planted-train"
  "$gpu" fit "$out/planted-train" "$out/planted-reader" > "$out/planted-fit.log"
  "$stage" stage-replay "$pair" "$out/planted-reader" "$out/planted-replay"
  "$gpu" replay "$out/planted-replay" "$out/planted-tape"
  "$stage" compare "$pair" "$out/planted-reader" "$out/planted-tape" > "$out/planted.json"
  jq -e '.rows==5 and .selected==4 and .exact_entry==4 and .exact_span==4' "$out/planted.json" >/dev/null
else
  jq -e '.rows==5 and .exact_entry==4 and .exact_span==4' "$(path finite)" >/dev/null
  for fit in aligned exchanged; do
    train=$(path "fit_$fit")
    "$stage" stage-train "$train" "$(hash "$tokenizer")" "$out/$fit.train"
    "$gpu" fit "$out/$fit.train" "$out/$fit.reader" > "$out/$fit.fit.log"
    for split in fit development; do
      # Replay always uses original wording, targets only for grading the physical tape.
      original=$(path "${split}_aligned")
      "$stage" stage-replay "$original" "$out/$fit.reader" "$out/$fit.$split.packet"
      "$gpu" replay "$out/$fit.$split.packet" "$out/$fit.$split.tape"
      "$stage" compare "$original" "$out/$fit.reader" "$out/$fit.$split.tape" "$out/$fit.$split.sites.jsonl" > "$out/$fit.$split.physical.json"
    done
  done
  for split in fit development; do
    for arm in stock matched matched_eos exchanged exchanged_eos; do
      reader=()
      case "$arm" in
        matched*) reader=("$out/aligned.reader" "$(hash "$out/aligned.reader")");;
        exchanged*) reader=("$out/exchanged.reader" "$(hash "$out/exchanged.reader")");;
      esac
      "$(path collector)" "$(path chat)" "$(path manifest)" "$(hash "$(path manifest)")" "$(path checkpoint)" "$tokenizer" "$(path "${split}_prompts")" 32 "$arm" "$out/$arm.$split.capture.jsonl" "${reader[@]}"
      if [[ "$arm" != stock ]]; then
        fit=aligned
        if [[ "$arm" == exchanged* ]]; then fit=exchanged; fi
        jq -en --slurpfile ordinary "$out/$arm.$split.capture.jsonl" --slurpfile device "$out/$fit.$split.sites.jsonl" -f "$(path join)" > "$out/$arm.$split.join.json"
      fi
    done
    cat "$out/"*."$split".capture.jsonl > "$out/$split.all.jsonl"
    "$(path grade)" grade "$(dirname "$(path ${split}_prompts)")" "$tokenizer" "$split" "$out/$split.all.jsonl" > "$out/$split.grade.json"
  done
  "$(path replay)" "$(path checkpoint)" "$(path cubin)" "$tokenizer" "$(path projection)" "$out/fit.all.jsonl" "$out/development.all.jsonl" > "$out/physical-writer.json"
fi
(cd "$out"; find . -type f ! -name members.sha256 -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > members.sha256; sha256sum --strict --quiet -c members.sha256; sha256sum members.sha256 > SEALED)
