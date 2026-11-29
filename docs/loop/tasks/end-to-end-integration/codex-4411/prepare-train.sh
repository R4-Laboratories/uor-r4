#!/usr/bin/env bash
# Input paths belong to the isolated Wick stage. A non-author signs the resulting GO before launch.
set -euo pipefail
umask 077
[[ $# == 8 ]] || { echo 'usage: prepare-train.sh UNIT_DIR WICK_STAGE TRAIN_PACKET PANEL_BIN CONTROLS EDITOR_RECEIPT SECOND_READER_RECEIPT NEW_RELEASE' >&2; exit 2; }
unit=$(realpath "$1"); stage=$(realpath "$2"); packet=$(realpath "$3"); panel=$(realpath "$4")
controls=$(realpath "$5"); editor=$(realpath "$6"); independent=$(realpath "$7"); release=$8
prev=/mnt/plexpool/uor-r4-corpus/runs/codex-4409-final-pkm.7IsK7QcU/release-v1/GO.json
sha(){ sha256sum -- "$1"|cut -d' ' -f1; }
prior(){ jq -er --arg k "$1" '.pins[$k].path' "$prev"; }
add(){ jq -nc --arg key "$1" --arg path "$(realpath "$2")" --arg sha256 "$(sha "$2")" '{key:$key,value:{path:$path,sha256:$sha256}}' >> "$release/pins.jsonl"; }
mkdir "$release"
release=$(realpath "$release")
for name in order sheet dispatch; do
    case $name in order) file=ORDER.md;; sheet) file=SHEET.md;; dispatch) file=run-train.sh;; esac
    cp "$unit/$file" "$release/$file"; add "$name" "$release/$file"
done
for name in client chat stock tokenizer capture observer portable parent stock_scan observer_scan; do
    file=$(prior "$name")
    [[ $(sha "$file") == "$(jq -er --arg k "$name" '.pins[$k].sha256' "$prev")" ]]
    add "$name" "$file"
done
add previous_go "$prev"
trainer="$stage/target/release/v4-recurrent-transfer"
add trainer "$trainer"; add panel "$panel"; add controls "$controls"
add first_editor "$editor"; add second_editor "$independent"
[[ $(sha "$editor") != "$(sha "$independent")" ]]
for name in projection truth census aligned exchanged; do
    ext=json; [[ $name != aligned && $name != exchanged ]] || ext=jsonl
    add "$name" "$packet/$name.$ext"
done
jq -e '.cohort=="train" and .groups==24 and .reply_examples==96 and .eos_per_pass==96' "$packet/census.json" >/dev/null
for arm in write query joint; do
    finite="$stage/finite-v1/$arm/summary.json"
    jq -e --arg arm "$arm" '.finite and .arm==$arm and .protected_bytes_and_moments_verified and .steps==1 and .finite_original_id_comparisons==12' "$finite" >/dev/null
    add "finite_$arm" "$finite"
done
add machine_code "$stage/audit-v1/opcodes.txt"; add audited_objects "$stage/audit-v1/objects.sha256"
sha256sum --strict --quiet -c "$stage/audit-v1/objects.sha256"
jq -c '.rows[]|{id,prefix}' "$packet/projection.json" > "$release/probes.jsonl"
[[ $(wc -l < "$release/probes.jsonl") == 96 ]]
add probes "$release/probes.jsonl"
"$trainer" preflight "$packet/aligned.jsonl" "$(sha "$packet/aligned.jsonl")" "$packet/exchanged.jsonl" "$(sha "$packet/exchanged.jsonl")" > "$release/preflight.json"
jq -e '.steps==768 and .groups==24 and .checked_target_exchange' "$release/preflight.json" >/dev/null
add preflight "$release/preflight.json"
jq -s '{schema:"uor-r4.4411-train-go/1",cohort:"train",groups:24,epochs:32,gpu:"GPU-7c813ad0-2151-bb1d-5efb-a3340b9a6a41",pins:from_entries}' "$release/pins.jsonl" > "$release/GO.json"
sha256sum "$release/GO.json"
