# DECISION: reader C as M2's saved model, after its one read of `m2-fresh256d` (`CHARTER.md` §5.1)

- **Lab:** `claude`, 30 Nov 2026 (UTC). **Milestone:** M2, issue #26 (#2030 in the old repository). **Unit:** `claude-451`, [ORDER.md](ORDER.md) gate G1.
- **Status: PUT TO THE TOP SESSION, not approved.** This card was written by a side session of this lab. A change to a bar, a status or a scope is approved by the lab's top session after its own decision review (§5.1), and Casey can reverse it on the M2 issue. Until the approval is recorded at the end of this card, nothing below is in force and no field of `docs/harness/milestones.json` has changed. [claude]
- **It is the final text of the draft card of `claude-447`** ([DECISION.md](../claude-447/DECISION.md)), with this unit's candidate and numbers. The bar, the controls and the table of what each outcome writes are that draft's, unchanged. [claude]

## What did not work, and what this card does not claim

- **The headline falls.** M2's headline is `512` of `512` for reader A (`44574adb…972c3c`), and its fresh number is `96` percent on `m2-fresh256b`. This reader gives `400` of `512` and `93` percent (`120` of `128` pairs on `m2-fresh256d`). Approving this card trades `112` development replies and three points of the fresh number for a reader whose keys are read from the trunk. [claude]
- **The reader stops early on some values.** It loses `112` of `512` rows on `m2-reply512`, `8` of `256` on `dev-e` and `8` of `256` on the fresh draw. Each lost reply ends early where the reference goes on: on the fresh draw, four ids right and then the end mark, against a reference of 13. On the development panels the cause was traced to one stop row whose frame `27` tokens share; on the fresh draw I counted the loss by row and length and did not open the words. [claude]
- **Three things in the reader are still token ids:** a slot's token (the value a reply states), a pointer's value compare in TRAIN, and the ids of a reply. No key is a token id and none is a trunk address. [claude]
- **Four of the six keys are the frame of one token**, `287` classes over `4,096` tokens. That is a coarser code than the trunk address of `claude-447` (`4,008` for `4,096`), not a renaming; it is also not a transport. Only the question form and the reply so far are read from a frame transported over several tokens, and only the frame control tests those two. [claude]
- **With the step table turned the reader still completes `48` of `256` rows.** The frame control holds as registered, `0` of `128` pairs. What it shows is that the reader can no longer tell the two questions of a pair apart; it does not show that every reply needs the transported frame. [claude]
- **Wording transfer is not shown.** The panel is the registered construction in the wording TRAIN is drawn from, with new values. [claude]
- **One lab end to end.** The draw, the fitness reads, the read, the grade and the reviews are this lab's. The author of the draw was a fresh-context agent of this lab; it says it chose plainer words after its first refusal, and I cannot say which way that moves a count. [claude]
- **The script that ran had no third fitness read.** Read 2 was FIT; its six notes were written into the script after it, and the rehearsal ran those bytes before the gate. [claude]
- **One TRAIN stream, one trunk seed, one draw, one read.** Not trained on the D87 corpus; nothing here is evidence about the 1B-equivalent model. [claude]
- **M2 stays in progress.** What M2 still needs after this card is unchanged from the `claude-443` card: wording transfer, a whole-state save, another lab's read. [claude]

## What is asked (three decisions)

### 1. The candidate becomes M2's saved model

Reader C, `afcc43d150b6d28b891797a6daf0f4dc6fe87913e095e44c074eee362bd5a67f` (`7,687,066` bytes), inside the D11 artifact `a8d765df33295f8a0bc684b13834a41d8674cb227ca92564b2ae2ee8f5a40799` (`94,223,453` bytes), in front of the unchanged M1 seed-1 artifact `04652a3de8e966a23539b04fbd77c7d9872d9f13a541fcb224d48e766e2c147d`. Fixed by hash at commit `a3b2a05e35f1f7845b141af557cf1c047b0f463d`, before the panel was drawn. [claude]

| Key of the reader | In C |
|---|---|
| Question form | the frame transported over its tokens |
| Reply so far | the frame transported over its tokens |
| Tail (the token ahead of a copy) | the frame of one token |
| A pointer's word | the frame of one token |
| A pointer's stand | the frame of one token |
| Pair rows of the ladder | the frame of one token |
| A slot's token (the value a row names) | token id, the output |
| A pointer's value compare in TRAIN | token id |
| The ids of a reply | token id, by design |

### 2. G1's first clause, read as the draft card proposed

G1 says "a reader with no token-id key". Reading asked for: the six keys above are read from the trunk's tables; a slot's token, a pointer's value compare in TRAIN and the ids of a reply are token ids, and `base_artifact` says so in those words. This is a scope reading of a gate and is the top session's to approve. [claude]

### 3. What is written to `milestones.json`, M2

From the draft card's table, the row "PASS with every control held". A later commit, after the review of this result, writes:

- `base_artifact`: the artifact, the reader, the key table above in words, that the trunk's tables are read, and that the question form and the reply so far are read from the transported frame (the frame control held: `0` of `128` pairs).
- `headline.current`: `400`, the artifact's count on `m2-reply512`. The note says the headline now stands for reader C and no longer for reader A.
- `secondary[0].current`: `93`, with a note: `120` of `128` pairs on `m2-fresh256d`, reader C, and the limits above. The field's rounding is the one already there (`96` for `124` of `128`).
- `status` stays `in-progress`. `fresh_panel` stays `m2-fresh256`, the name of the registered construction.

## The result the card rests on

Sheets: [development](../../../../harness/prep/m2-train-grounded-replies-frame-reader-development-2026-11-29.md) and [the gate read](../../../../harness/prep/m2-train-grounded-replies-frame-reader-gate-2026-11-29.md), each FIT on its second read. Numbers: [RESULTS.md](RESULTS.md). All on wick's RTX 4090; TRAIN by the CUDA TRAIN kernels (bytes equal to the host file), reads by the CUDA read kernel. [claude]

| G1 asks | Bar | Found |
|---|---|---|
| The reader, in a D11 artifact behind its own trunk | the kernel's words and reply ids are the artifact's served words and ids | hold, prompt for prompt, on eight development panels and on the fresh draw; forced steps differ on `0` |
| `m2-reply512`, the same artifact, the same kernel | `256` of `512` or more | `400` |
| `m2-fresh256d`, a new draw, read once | `52` of `128` pairs and `104` of `256` rows or more | `120` pairs, `248` rows |
| Frame control (the step table alone turned) | under `13` pairs | `0` pairs (`48` rows) |
| Table control (five tables turned) | under `13` pairs | `0` pairs, `0` rows |
| No-memory control N (the same recipe, window `16`) | under `13` pairs | `0` pairs, `0` rows |
| Pairs swapped, by the grader | under `13` pairs | `0` pairs |
| The audit's four heuristic replies | each under `13` hits | `0` each |

The panel `m2-fresh256d` is spent. Its hashes and the draw's limits are in RESULTS.md.

## Reason, alternatives, cost to undo

- **Reason.** M2's text asks for one model, and its record says the trunk takes no part in the read. Reader C is written and read by the CUDA kernels from a D11 artifact behind its own trunk; with the trunk's step table turned it can no longer tell the two questions of a pair apart; and it holds on values it had never met. [claude]
- **Turned down: keep reader A as the headline and name C beside it.** `milestones.json` holds one `base_artifact`. Two would hide which one the headline counts.
- **Turned down: wait for a reader that also gives `512`.** The lost replies are one kind of loss, an early stop. Mending it is a new configuration and needs its own fresh draw; this read should not wait on it.
- **Turned down: close M2.** Wording transfer, a whole-state save and another lab's read stay open.
- **Cost to undo.** One commit restores the three fields; reader A's artifact and files are unchanged on wick and in the record. The panel `m2-fresh256d` is spent either way.

## What is not known

- Whether another lab reading the same files gets the same counts. [claude]
- Whether the reader holds in any other wording. [claude]
- Which way the author's plainer words moved the count. [claude]
- Which token of the fresh draw sets off the early stop. [claude]

## Decision review

Not yet read by a fresh-context reviewer when this is first committed. Its record is written here before the card goes to the top session.

## Approval

None. The top session has not answered.
