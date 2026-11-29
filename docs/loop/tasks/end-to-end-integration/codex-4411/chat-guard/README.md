# [codex] Open-ended human conversation guard

The private Wick packet is sealed under manifest SHA-256 `4dc83c1e73ffab6cf4196968fe92f2089417fdc97ff61ade1126def390689e0a`. It has 32 distinct [OASST2 trees](https://huggingface.co/datasets/OpenAssistant/oasst2) at revision `179dd21fc55192153d94adb0e0ce8f69e222bf75`. Sixteen are single-turn and sixteen have prior assistant turns, including one two-reply history. Every prompt uses verbatim English source messages. The authenticated original prefixes span 23–361 IDs. Each case has a 128-ID reply cap including any native EOS. The editorial check addressed prompt suitability. Generation and human ratings are both **NOT_RUN**. [Aggregate receipt](receipt.json)

The existing 4312 history and 4330 single-turn rosters were previously exposed. This packet uses a new deterministic draw from the same source archive. The [historical inventory](history.tsv) binds the known 4310 fit/held, 4312 frozen/open and 4330 chat files, the 4402 donor guard projection, and user turns from the 4,060-record D87 TRAIN sample. The 4312 candidate and reconstructed open source files match the pinned frozen open-source file byte for byte. Filters use normalized exact strings, 16-word windows, the 692,364 known D87 prompt digests, all 40 donor follow-up literals and the original historical reserve bucket. The inventory identified 230 prior tree IDs, 296 message IDs, 8,055 normalized strings and 307,676 historical windows. The source archive contains 13,854 trees. The final packet has one per tree and preserves both requested strata after seven editorial vetoes.

The exposure checks cover retained identities and traceable exact matches. Older OASST2 model training, paraphrased overlap and broader pretraining exposure remain unresolved. The archive flags record human authorship and review status. The restricted prompt packet contains the conversation up to its final user message. The recorded next assistant reply remains outside the packet and evaluation rubric.

The final Rust generation and a second invocation emitted identical prompts, provenance and aggregate receipt. The separate verifier authenticated all 32 original branch paths from the pinned compressed source and checked the role/length/terminal-marker shape. Only aggregate counts and source hashes belong in Git. The raw prompt, original IDs and custody keys remain on Wick.

## Reproduce in custody

Set `PRIVATE_OUTPUT` to a 0700 directory and `PRIVATE_EDITORIAL` to the saved decision file. The [registration](REGISTRATION.md) includes the prompt-only amendment made after the first replacement draw underfilled the history stratum. Copy the registered [human rubric](RUBRIC.md) into the final private packet.

```sh
set -eu
umask 077
unit=docs/loop/tasks/end-to-end-integration/codex-4411/chat-guard
runs=/mnt/plexpool/uor-r4-corpus/runs
source="$runs/20261127-codex-visible-answer/panel/inputs"
cargo build --locked --offline --release --manifest-path "$unit/Cargo.toml"
jq -Rn --arg b "$runs" '
  [inputs|split("\t")|{family:.[0],sha256:.[1],path:($b+"/"+.[2])}]
' < "$unit/history.tsv" > "$PRIVATE_OUTPUT/history.json"
"$unit/target/release/v4-open-human-guard" "$source/oasst2-ready.trees.jsonl.gz" "$source/tokenizer.json" "$source/d87-bank-prompt-digests.txt" docs/labs/m2-donor-corpus/instrument/src/bank.rs "$PRIVATE_OUTPUT/history.json" "$PRIVATE_OUTPUT/NEW-GUARD" "$PRIVATE_EDITORIAL"
bash "$unit/verify.sh" "$source/oasst2-ready.trees.jsonl.gz" "$PRIVATE_OUTPUT/NEW-GUARD"
```

The registered 4411 transfer decision controls release. Any ordinary inference and paired human rating begins under its own released procedure.
