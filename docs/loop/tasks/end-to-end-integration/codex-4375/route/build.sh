#!/usr/bin/env bash
set -euo pipefail
umask 077
here=$(cd -- "$(dirname -- "$0")" && pwd)
out=${1:?fresh result directory}
[[ "$(hostname -s)" == wick ]]
deps=/mnt/plexpool/uor-r4-corpus/runs/20261128-codex-4372-client.HxSuUI0t/target/release/deps
mkdir -- "$out"
cd -- "$out"
native="$deps/libuor_r4_native_vector-94ae2ca7b824ac8b.rlib"
json="$deps/libserde_json-6bd635c5b0e61624.rlib"
sha="$deps/libsha2-3c065f2583c984b2.rlib"
hex="$deps/libhex-1676b31ebfafc0eb.rlib"
rustc=${RUSTC:-$HOME/.cargo/bin/rustc}
"$rustc" -Vv > rustc.txt
sha256sum "$here/main.rs" "$native" "$json" "$sha" "$hex" > inputs.sha256
"$rustc" --edition=2021 -C opt-level=3 -L "dependency=$deps" \
    --extern "uor_r4_native_vector=$native" --extern "serde_json=$json" \
    --extern "sha2=$sha" --extern "hex=$hex" \
    "$here/main.rs" -o release-route-parity
sha256sum release-route-parity > executable.sha256
