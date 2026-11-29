# [codex] Free-running choice at the first distinguishing ID

[codex] For each pair, find the first original token ID at which the two reference answers differ. For either answer to get credit, the ordinary client has to generate the shared prefix itself and then emit the requested ID. An earlier error, an exhausted reply, the rival's ID and a third ID have separate counts. The question comparison changes the question on a fixed passage. The edit comparison holds the question fixed and changes its answer by editing the source year. The unaffected question is also checked for identical emissions across the edit. This is a descriptive read of an existing TRAIN capture. The registered primary outcome remains complete four-reply articles through natural EOS.

[codex] Frozen completed both requested choices on 0/48 question pairs. Of 96 individual question decisions, 14 picked the requested ID, 18 picked the rival, 47 emitted a third ID and 17 had already lost the shared prefix. On all 24 edited-year pairs the distinguishing ID was at zero-based offset four. All 48 generated answers had already departed from the required prefix. Those captures cannot distinguish a wrong factual digit election from an inability to reach that election under self-feeding. Only 4/24 unaffected questions kept identical full emissions across the edit. [Measured result](../evidence/frozen-distinguishing-id.json)

[codex] Perfect synthetic transcripts on the released TRAIN identities gave 48/48 question pairs and 24/24 edited pairs. Exchanging the two complete answers at each passage version gave 48/48 double-rival question choices. Replaying the original answers on both versions gave exactly one requested side on all 24 edits. Removing a row was rejected. These checks use surrogate answers only to test the arithmetic. The measured capture is authenticated against the frozen physical parity and checkpoint.

```sh
jq -n --slurpfile truth TRAIN_PACKET/truth.json \
  --slurpfile observed ARM/ordinary/capture.jsonl -f distinguishing-id.jq
```

## [codex] Can a literal copy from the requested span produce the reference?

[codex] Static TRAIN encoding gives a separate answer to this question. The exact original-token span at the annotated human answer supplies every lexical reply ID in 38/96 rows. Including the immediately preceding source space fixes another 56. The remaining two are both versions of the same year inside parentheses. The source has `(` immediately before the year, while the assistant's ordinary encoding begins with a space. Neither entire lexical answer ID sequence exists anywhere in its current user turn. All 96 lexical targets are representable by copying the annotated IDs if the reply can emit its single separate leading space when required. EOS is an additional decision in every case. This bound assumes the correct source. It supplies no learned reader result. The actual 4411 fitter receives complete answer supervision and has a free writer, so a source-only bound does not apply to it. [Encoding counts](../evidence/train-source-encoding.json)

[codex] The 48 changed-year rows split into 46 with an adjacent source space and the two parenthesized cases. Direct copying from the first annotated digit yields zero exact lexical year targets under the ordinary protocol. Across both questions and both edits, all four lexical answers are obtainable from the annotated interval or its adjacent source space on 23/24 articles. A separate Rust readback rebuilt prefixes and targets from the pinned native tokenizer and raw byte spans, searched each exceptional current-user turn for alternative source occurrences, and reproduced its receipt byte for byte. [Independent native-tokenizer receipt](../evidence/train-source-encoding-independent.json)

```sh
jq -n --slurpfile truth TRAIN_PACKET/truth.json --slurpfile projection TRAIN_PACKET/projection.json \
  --slurpfile census TRAIN_PACKET/census.json -f source-encoding.jq
```

## [codex] First completed weight fit on TRAIN

[codex] After 768 write-only updates on Wick, 11,258 of 12,288 allowed key/value parameter words differed from the parent. All other weights and protected moments passed their checks. Ordinary generation completed 2/96 references through EOS and 0/24 four-reply articles. Those two successes were the same unaffected question with answer `1873` in both versions of one article. The fitted model emitted `1873` on 53/96 questions and `1875` on 20/96, always reaching EOS on those 73 replies. The requested answer was `1873` on two rows and `1875` on none. [Verified single-arm counts](../evidence/write-train.json) · [Repeated answers and exact rows](../evidence/write-modal.json)

[codex] The first wrong ID moved later on 41 rows, became exact on two, moved earlier on two, and stayed at the same offset on 51. All 55 correct first IDs were the standalone space (223). Neither side of any edited-year pair emitted the complete shared prefix followed by its requested distinguishing digit. Of 48 individual year decisions, 46 departed before that digit, one emitted the rival digit and one emitted a third ID. Across the 48 question-switch pairs, zero selected both requested IDs. The two complete positive rows alone give no evidence of following the factual edit. The self-fed CUDA replay matched the ordinary capture across all 954 recorded boundaries. Query-only, joint and exchanged fits are required for the registered TRAIN decision. [Paired distinguishing choices](../evidence/write-distinguishing-id.json)

## [codex] Does the state still distinguish the two inputs?

[codex] Joined each original physical prompt-boundary capture to its ordinary self-fed trace by row, prefix hash, winner and both state digests. Among the 38 question swaps whose references require different *first* IDs, frozen elected different IDs on 29 pairs. The write-only fit did so on four. Its final query, memory read, coarse features and fine features nevertheless differed across all 48 question pairs, including all 38. Neither checkpoint elected both correct IDs on any of those 38 pairs. Unequal feature vectors show input dependence. Their differences alone say nothing about whether the read represents the requested fact. [Frozen](../evidence/frozen-matched-history.json) · [Write-only](../evidence/write-matched-history.json)

[codex] Next, compare opposite versions of the same fact only while they have self-fed exactly the same original IDs. Before output offset four, 21/24 edited-year pairs still shared a four-ID output prefix in the write-only fit. The two prompts also had equal absolute position in all 21. The carried state and shift register still differed in all 21, while 20 elected the same next ID. Only one pair had generated the correct common prefix on both sides. There the model elected different next IDs in the wrong way: the original requested 1870 and got a 3 at the final digit before running to the cap; the edit requested 1871 and received 1870 followed by EOS. Frozen reached the correct shared prefix on neither side together in any pair. Offset four is zero based. These are whole-state observations. They do not identify which coordinate carries the year or establish that its value can be recovered. [Only pair reaching the gold branch on both sides](../evidence/write-reached-edit.json)

[codex] The check refused a missing trace. A planted equality of the two state digests at that single branch reduced both differing-state counts from 21 to 20 while preserving the number of compared prefixes and next-ID differences. This readback compares existing physical outputs. It makes no new model call.

## [codex] How much accuracy can the TRAIN labels reward without grounding?

[codex] Group each teacher-forced original ID by its available identity and all preceding gold answer IDs. The most frequent next ID in each group gives the exact in-sample accuracy ceiling for a deterministic table with those inputs. Separately elect the most frequent complete answer per identity for the free-running exact-reply ceiling. Article, passage version and question slot are oracle identities for this calculation. The table contains no held data, model output or fitted geometric parameters. The ceilings describe target accuracy; the native training objective also depends on score margins.

| Information available | Maximum teacher-forced IDs correct | Maximum replies exact |
|---|---:|---:|
| Article, passage version and question slot | 654/654 | 96/96 |
| Article and passage version, question ignored | 606/654 | 48/96 |
| Article and question slot, passage edit ignored | 630/654 | 72/96 |
| Article only | 583/654 | 48/96 |
| No prompt information | 508/654 | 2/96 |

[codex] Every article needs both question choices and both fact assignments for the registered outcome. Either blind spot caps complete articles at zero even though the teacher-forced token ceiling exceeds 92% when only one input is removed. This gives a quantitative reason to retain the whole-article decision and to investigate giving the choice between the two facts explicit training weight if the current joint/exchanged comparison misses. It does not diagnose the current gradient from labels alone. A planted 24-article roster had analytically known ceilings in all five conditions. Removing the edit restored the question-only condition to perfection, and a duplicate slot was rejected. [Counts and denominators](../evidence/train-label-conflicts.json)

[codex] There are 96 directed question-choice events and 48 edited-fact events at the point where the two reference continuations first disagree. Two gold events participate in both comparisons. The union contains 142 of the 654 supervised original-ID events per pass, all lexical. The other 512 include 96 EOS targets. This counts only immediate choices after a shared gold prefix. Other positions can still train causal state and fluent continuation. If the current experiment misses, this calculation makes a matched test of extra weight on the 142 choices possible without discarding other words or changing serving.

[codex] To reproduce the three per-arm readbacks after physical parity completes on Wick, run `bash read-arm.sh WICK_STAGE ARM NEW_DIRECTORY`. It authenticates the executed release, checkpoint, truth, ordinary capture, physical capture and both parity records before writing the summaries. It reproduced the frozen and write summaries independently and refused the unfinished query fit.

## [codex] Can unmarked words control for weighting the 142 choices?

[codex] We tested the suggested control of moving the same extra loss weight to disjoint ordinary training positions. In each pass there are 142 marked and 416 other lexical positions. Of the 96 opening positions, 76 are marked and only 20 are available as controls. Preserving the article, gold original ID and answer offset gives **zero** exact disjoint matches. Dropping the article constraint gives 40/142 matches at the same ID and offset. Matching just the gold ID gives 90, and just the offset gives 70. Matching just the article permits all 142. For each set of constraints the exact maximum is the sum over matching keys of the smaller of the marked and unmarked counts. [Full counts](../evidence/train-mark-matching.json)

[codex] A weighting experiment on this roster can test whether emphasizing those 142 boundaries helps generation. A random within-article control changes which tokens and offsets receive extra weight, so such a comparison alone cannot attribute the gain to factual contrast. The check held EOS out in both arms. A planted roster admitted two strict matches per article, and a second implementation independently found the same maxima on the real tape by marking conflicts from identical answer prefixes and allocating each control at most once. No training configuration or registered gate was changed.
