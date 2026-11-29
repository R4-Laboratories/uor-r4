# [codex] Full-reply writer conditioned on a predicted source

[codex] Interim report for [the registered comparison](SHEET.md). The trained exposed and masked reply comparison has no result yet.

## Ordinary frozen control

[codex] In 16 separate unbundled client processes on Wick, the frozen P4 gave zero exact replies on eight sampled fit turns and zero on eight internal turns. Every reply began with original ID 799, ` We`, differed from the reference at offset zero, and ran to the 32-token cap. The client produced three distinct sequences. These are the unbundled control observations for this small packet. The [graded rows](ordinary/unbundled-grade.json) preserve the expected and emitted IDs. Wick capture member manifest SHA-256 is `c9b5a2c9acadcde8f023afbdcf0d7d5605bd73b566b3fa648ed3643b8f8341fb`.

## Did the selected source actually reach the writer?

[codex] We compared exposed and masked zero-weight writers on the same four fit turns at each of two seeds. Of four prompts, seed 441600 selected an original address on two and returned NoSource on two. Seed 441601 selected an address on all four. Across 256 matched output steps, exposing the source changed the effective geometric carry and the selected writer slots on 192 steps, 64 at the first seed and 128 at the second. Every one of the 16 client processes agreed with the unbundled model on every emitted ID and stop condition. Corrupting one effective carry in a copy of the captured traces caused the detached check to reject it. This establishes that the input intervention reaches the zero-weight writer. The reader may still choose an irrelevant address. [Grader](ordinary/prefit.jq) · [Paired observations](ordinary/prefit-grade.json)

[codex] Wick ZFS holds the complete prefit capture under `/mnt/plexpool/uor-r4-corpus/runs/codex-4418-writer-cold.YtVy1Yln` with member manifest `bd3552636cc2812825534654b3b0f558e62c21cd139238eaee933b88e2418ef2`. The detached grade and corruption check are under `codex-4418-prefit-grade.p5FP7DtF` in the same parent, member manifest `2bb22f434c48f00edf4db90d0a6f568cd026ed3bd42c1f887508791fa58c7fc5`.

## Decision pending

[codex] The remaining comparisons require signed integer writer updates on a physical device, equality on cold reload against the ordinary client, and detached grading of complete replies. The eight internal turns come from two articles reserved inside the development work. A win would justify testing on a genuinely fresh cohort. No evidence in this report changes M2 or establishes a general conversation capability.

## Where the reader pointed on the fit article

[codex] After the prefit captures were sealed, we joined their original prompt IDs to the earlier annotated source interval. The supported question asks which term describes the contents of a haploid genome. Before the passage edit both readers picked the start of “Genome composition” at position 4, in the interval [4, 11). The modified passage names “Genome profiling”. Only tokens inside the old annotated phrase changed, so the corresponding new interval is [4, 10). Seed 441600 now chose position 69, outside that interval. Seed 441601 chose position 9, its final token. On the two unsupported prompts seed 441600 returned NoSource both times. Seed 441601 selected positions 83 and 82. All emitted openings remained the unmodified prior's ID 799. The original reference answer itself begins with ID 287 while the original source starts with ID 1155: a correct source address alone does not specify the first word of a useful reply.

[codex] This is one previously opened fit article, observed at zero writer weights. No source labels entered training or serving in this check. The detached join verified identical original prefix IDs and declined to project the gold interval when a second edit was planted outside it. [Positions by wording and seed](ordinary/prefit-source.json) · [Detached join](ordinary/prefit-source.jq)

## First physical finite attempt

[codex] The v3 executable failed its synthetic source-writer fixture on the leased RTX 4090 before opening conversation data. The fixture trained the same bank on two rows with opposing assignments. In the exposed row, the requested token 11 uses slot 0 and rival 10 uses slot 16. In the neutral row those slots exchange roles. The first update writes +1 and −1. The second update needs two units in the opposite direction, leaving −1 at slot 0 and +1 at slot 16. The registered implementation check erroneously expected token 11 to win the exposed row even after the opposing second update. The native rule predicts 10 there and 11 on the neutral row. An independent recomputation from the saved geometric table identified the contradiction. No fitted-checkpoint or model-quality result came from this attempt. The repaired check must preserve this interference case and also show a realizable single-row reversal. [Original device log](device/finite-v3/finite-v3.wrapper.log)

[codex] The second finite run advanced past the corrected signed-update checks. It then stopped while opening the frozen source reader. Its inherited constructor attempted to load both source evaluation and source training. The release correctly allowed only evaluation of that frozen reader. The device driver refused the unused training entry point. The applicable repair is to remove that lookup from the frozen-reader client. [Device log](device/finite-v4/finite-v4.wrapper.log)

[codex] The third physical finite run passed on the same 4090 after removing the unused source training lookup and admitting the registered 670-step tape in the driver. It selected the second occurrence of original token 43 at position 3 with ordinal 1. Its two self-fed commits were 43 and 45. The exposed working carry changed from 38447 to 46495. The neutral decisions preserved the current carry. The realizable update changed only slot 2 by +1 and slot 5 by −1, reversed the winning token from 10 to 11, and preserved 11 after a cold bundle reload. The independent recount matched all 256 signed words, the strongest rival, Q48 scores, and the separate planted EOS. These are synthetic device checks. [Physical receipt](device/finite-v5/finite.json)
