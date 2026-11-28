# Restore fixed-source instruction contrast evidence

The private packet contains the exact contrast cases and gate, physical CUDA state capture, scores for both frozen heads, ordinary-client invocations and outputs, deterministic grades, and physical tail replay. The current launch and grading tools and the reused execution binaries are included. Source passages and histories are under the same private custody boundary as their #4376 originals.

## Verify the packet

Use GNU tar, GNU coreutils, Zstandard, jq and an authenticated Hugging Face CLI. From a fresh private directory, set `receipt` to the absolute path of the [restore receipt](evidence/restore.json).

```bash
set -euo pipefail
umask 077
mkdir download restored

fetch() {
    local selector=$1 repo path revision sha
    repo=$(jq -er "$selector.repository" "$receipt")
    path=$(jq -er "$selector.path" "$receipt")
    revision=$(jq -er "$selector.revision" "$receipt")
    sha=$(jq -er "$selector.sha256" "$receipt")
    hf download --repo-type dataset --force-download --revision "$revision" \
        "$repo" "$path" --local-dir download >&2
    printf '%s  %s\n' "$sha" "download/$path" | sha256sum --strict -c - >&2
    printf 'download/%s\n' "$path"
}

packet=$(fetch .)
zstd -dc "$packet" | tar -C restored -xf -
manifest=$(jq -er .packet_manifest_sha256 "$receipt")
printf '%s  %s\n' "$manifest" restored/PACKET.sha256 | sha256sum --strict -c -
(cd restored && sha256sum --strict -c PACKET.sha256)
for stage in frozen frozen/cases device features scores served grades tail; do
    (cd "restored/$stage" && sha256sum --strict -c members.sha256)
done
(cd restored/upstream && sha256sum --strict -c frozen-heads.sha256)
```

Use `restored/PACKET.md` to locate the executables, exact generated sources, capture results and per-arm traces. Paths stored in `argv.nul` describe the original Wick layout.

## Recover the frozen upstream model and original data

The [#4376 restore instructions](../codex-4376/RESTORE.md) locate the original release-action cases, exact native model checkpoint, tokenizer and prior evaluation inputs. The current receipt pins the earlier private #4376 revision and its underlying checkpoint archive. Verify the archive and the extracted checkpoint independently.

```bash
mkdir prior checkpoint
prior_packet=$(fetch .upstream.release_action)
zstd -dc "$prior_packet" | tar -C prior -xf -
(cd prior && sha256sum --strict -c PACKET.sha256)
model_packet=$(fetch .upstream.checkpoint)
model=./result/matched-human-weights/train/steps/0089/model.uorbfy03
zstd -dc "$model_packet" | tar -C checkpoint -xf - "$model"
printf '%s  %s\n' "$(jq -er .frozen_model_sha256 "$receipt")" "checkpoint/$model" \
    | sha256sum --strict -c -
```
