# 4418 device stage receipt

Status: host-built and sealed; physical finite, TRAIN fit, and cold replay are `NOT_RUN` in this unit. The independent reviewer and root-issued release own any later device execution.

## Final stage identity

- Wick root: `/mnt/plexpool/uor-r4-corpus/runs/private-4418-source-writer-device-v3.mkdHxekE`
- `members.sha256`: `fe86f27da3330be9464934bff94975a38064fefb19db399908efb1f93b8f4d7f` (481 members; strict verification passed)
- `source-closure.sha256`: `2b443e32eaa975b17532375899e690e9586917b34c191e4610f094bb86899d3c` (462 source members; strict verification passed)
- `uor-source-writer-device`: `87448be6cf46d437ca6018a48b39826cea2ff96e81d885ba9db61ba4e9b92cab`
- Linux executable: x86-64 PIE, dynamically linked only to the normal system runtime and `libcuda.so.1`; the exact undefined imports are retained in `evidence/undefined-imports.txt`.

The stage is copied as a whole. The launcher verifies every listed stage member and the running executable before creating a CUDA context. A release separately authenticates NVIDIA RTX 4090, SM 8.9, and the raw device UUID before loading any embedded module.

## Embedded physical objects

- P4 cubin: `7b12da42688cdd704ca042d1a0d928683ca21178eca124e011b2f58afeffaa74`
- source-entry cubin: `813bf25bd0b453a4e7e7525130b3b99c1192cd444dbc949fdec65bbc8825aef2`
- source-writer cubin: `63cb9db2e9dbd65a030412945b0eee6303cc1aa27acda280516bd11e3a460536`
- lexical BFS: `a25ab88a801890618d5e61c892ff8aaf778606ef4f7f43cd288a70d65243fc51`

The source-writer CUDA source is `overlay/lexical.cu`; the source-entry source is retained as `upstream/source_entry.cu`. `overlay/p4_cuda.rs` is the project P4 host implementation modified only to accept the already authenticated shared `Arc<CudaContext>`. The P4 cubin is the pre-existing sealed 4414 object and was reproduced byte-identically during 4418 AOT preparation.

## Host build and tests

The final host build used Wick's `rustc 1.93.1` and the already compiled SM89 objects. The recorded commands, from the runner directory, were:

```sh
export CARGO_TARGET_DIR=/tmp/uor-4418-device-final3
cargo test --offline --release --features cuda
cargo build --offline --release --features cuda
```

Six host tests passed: strict cubin/ELF allowlist, forbidden kernel/launch-shape refusal, repeated original-ID/ordinal/sentinel packing, packet unknown-field/terminal refusal, internal-truth pin refusal, and deterministic complete registered schedules. These tests did not initialize CUDA or load the P4 artifact. The exact build/test logs and Cargo tree are in `evidence/`.

The source-writer and source-entry cubins were produced ahead of runtime with CUDA 13.1 `nvcc`, `--cubin`, and `sm_89`; runtime does not need `nvcc`, Cargo, PTX, NVRTC, BLAS, cudarc, or a dense operator library. `evidence/aot-build.log` records the AOT inputs and bindings. The final binary's loaded-module allowlist accepts only the three exact cubin digests above.

## Restore and verify

Restore the final stage byte-for-byte at a canonical private run path, then run:

```sh
cd /mnt/plexpool/uor-r4-corpus/runs/private-4418-source-writer-device-v3.mkdHxekE
sha256sum -c members.sha256
sha256sum -c source-closure.sha256
sha256sum uor-source-writer-device objects/p4.sm_89.cubin \
  objects/source_entry.sm_89.cubin objects/source-writer.sm_89.cubin \
  objects/lexical-bfs.bin
```

For a clean host rebuild, retain the stage's relative layout and run the two Cargo commands above from `docs/loop/tasks/written-state-count-model/codex-4353/runner`. The build script embeds only the sealed P4/source-entry/source-writer cubins and BFS member. A rebuilt executable must be resealed as a new stage; it must not overwrite v3.

## Release sequence

1. `released-writer-finite GO SHA FIT SHA` runs only the independent synthetic physical differential. It verifies source, NoSource, Inconclusive, masked/exposed carry, actual self-fed winners, EOS stop, typed slots, exact Q48 scores, exact signed words, and bound-bundle replay.
2. `released-writer-fit GO SHA FIT SHA` requires the prior finite receipt bound to the same member manifest and raw UUID. It writes four 66,160-byte `UORPW001` bundles plus four 670-row teacher-forced diagnostic tapes.
3. `released-writer-cold GO SHA FIT SHA` is a separate authorization over the 16 registered literal prompts and five arms.

No internal truth path exists on the fit command. The internal packet input is target-blind and used only to authenticate the reserved roster. The cold command verifies the complete stage before CUDA and authenticates fitted bundles through the fit receipt.
