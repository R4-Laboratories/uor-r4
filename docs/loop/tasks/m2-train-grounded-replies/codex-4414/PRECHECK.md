# [codex] First source review and packet checks

[codex] **No GPU release for the initial build.** The ordinary client and fitter proposed for this experiment have different compilation problems. Reusing the existing signed weights or the previously accepted binary would leave those problems in place. This is a build finding. There are no 4414 learned checkpoints, paired scores or ordinary reply grades at this stage.

| Component | Finding | Required correction before a new review |
|---|---|---|
| Ordinary P4 client | The historical P4-only feature excludes the historical WASM serving root, but it still compiles `fbs_snapshot` through `native_geometry.rs`. That module includes floating-point row contractions. | Limit the actual compiled module graph to what the ordinary P4 route needs. Verify the graph, the archives and the rebuilt client. Preserve the ordinary input encoder, native P4 step and release semantics. |
| GPU fit driver | The initially recovered private runner selects the older `p1-count-serving` feature and brings in the historical serving root. Its vendored CUDA wrapper tree also includes NVRTC and dense-multiply sources. | Bind the correct shared P4 source and a driver-only dependency closure to the rebuilt executable. Check its ahead-of-time CUDA objects, link dependencies and vendor sources. |
| Frozen P4 prior | The reviewed CUDA combination computes a shared prior contribution and traverses sparse follower lists for corrections. Scanning the vocabulary to elect a winning original ID does not by itself imply a learned dense matrix contraction. | Verify that the released runner actually loads the reviewed objects and shared state. |

[codex] The source review applies [Charter §3](../../../../../CHARTER.md). The separate build repair requires its own review. Neither the V4 diagnostic exception nor a previous P4 result authorizes executing the rejected stage.

## Inputs independently checked on Wick

[codex] The 3,987,940,843-byte P4 file on Wick ZFS hashed to `e0ffbba19deb34df085d002c1062dd43e88adf98a2aac6aa81d469ab98507776`. The new packet is in `/mnt/plexpool/uor-r4-corpus/runs/codex-4414-p4-ordinary.AAONqtrM/packet-v1`, with outer member manifest `929eb633929098c503c72dbc17b71754e0a2a2f7b926369c45e434392aecaf82`. It separates the literal ordinary-client messages, fit records and answer key. The fit covers 12 messages, 72 target IDs including 12 natural EOS IDs, four relevant edits and four unrelated-answer comparisons. The two articles have already been used for training. The packet cannot qualify fresh transfer or human-rated conversation quality.
