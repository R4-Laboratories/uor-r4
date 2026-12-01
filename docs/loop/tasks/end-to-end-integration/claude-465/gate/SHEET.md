# Pre-registration sheet: the advancing copy's cursor at the stop step, claude-464's `kv-ptr-adv` re-scored with the cursor logged (`claude-465`)

Lab: claude. Date: 2026-12-01 (UTC). Order: [ORDER.md](../ORDER.md). Owner approval: "Yes, log the cursor" (2026-12-01T03:33:12Z). No training.

## 1. Why this run now

- **[claude-464](../../claude-464/REPORT.md)** trained `kv-ptr-adv` (the copy pointer with the advancing copy). It finishes single multi-piece words (M 17 → 33/64) but not two-word values (W 2 → 8/64, bar 20).
- **17 of W's 56 misses** are the expected sentence cut exactly at the space between the two words: "dedicate ochraceous" → "dedicate." ([miss-kinds.json](../../claude-464/evidence/run1/miss-kinds.json)).
- The replay logged the read's re-queried picks, not the cursor that supplied the copy votes, so claude-464 could not say why those replies stop.
- **This unit only logs the cursor and re-reads the same replies.** The model, the held-out sets and the operator are unchanged.

## 2. What was seen before this sheet

- **[claude] Local checks (CPU replay, laptop, branch head 4cf2c3af3):**
  - W digest `a5042fb2…b6a3` and M digest `d5f235c7…53e3` equal claude-464's. W fact 8/64 and M 33/64 are unchanged.
  - The cursor is non-empty on 571 of 799 W read rows; it fires.
  - [`stops.jq`](stops.jq) finds W 17 word-boundary + 13 mid-word cuts and M 1 + 7, with 0 unlocated. These are claude-464's published populations.
- Only these counts were printed. **No stop-level cursor, gate or class value was read before this sheet** (the class fields were computed but never printed).

## 3. Design

- **Model:** claude-464's `kv-ptr-adv.uorbfy04` (sha `9485aacf…28f9`) on Wick, unchanged. [`run.sh`](run.sh) refuses any other file.
- **Replay:** `gate0b-replay --gpu` on W, M, P and Q (claude-461 and claude-462 sets, unchanged), CUDA build of this branch.
- **The stop step** of a cut reply is the first read row whose accumulated choice (leading space dropped) stops being a prefix of the expected sentence, or that chose an empty string. For "dedicate." it is the row that chose `.` where ` och` was expected.
- **Classes at the stop step** ([`stops.jq`](stops.jq)). The top cursor entry is the one with the highest weight. The expected rest is the expected sentence after the correctly emitted text.
  - `A_empty`: the cursor is empty.
  - `A_off`: the cursor's top entry is not a prefix of the expected rest (for example the space, the full stop, or another word).
  - `B_on_next`: the cursor's top entry is a prefix of the expected rest (the next word's first piece). The model still chose something else.
- **Gate at the stop step:** "open" if it is at least half the median gate over that reply's earlier read rows. This is reported for B stops only.
- **Graded population:** the 17 W word-boundary stops. The W mid-word stops (13) and the M stops (1 + 7) are classified the same way and reported, not graded.

## 4. Predictions and decision rules (set before any stop-level value is seen)

- **Prediction: B.** In BPE the space belongs to the next word (` och`). After the first word's last piece is copied, the cursor should step to the next passage position, which holds ` och`, unless the entry-step chain breaks there. So the expected reading is "the cursor is on the next word and the head wins".
- **Rival A:** the cursor is lost at the space. Either it empties (the advance condition fails or the weight floors to 0) or it points elsewhere.

**Decision rules:**

1. **Instrument first.** The run is read only if all of these hold. Anything else is an instrument failure, never a reading (L-007).
   - The checkpoint and tokenizer are the pinned files.
   - There are 0 GPU token, read and gate diffs on W, M, P and Q.
   - Each set's `replay_digest`, `fact_hits` and `value_copied` equal claude-464's summary.
   - The cursor fires on W.
   - The cut populations equal claude-464's (W 17 + 13, M 1 + 7), with 0 unlocated stop steps.
2. **Reading A** if `A_empty + A_off ≥ 12` of the 17 W word-boundary stops.
3. **Reading B** if `B_on_next ≥ 12` of 17. Its sub-reading is "gate open, head wins" if more than half of the B stops have the gate open, else "gate closes".
4. **Mixed** otherwise. The counts are reported and neither reading is claimed.
5. The verdict is written by `run.sh` to `verdict.json`. Every class count, the mid-word and M tables, and the per-reply rows are reported whatever the reading.

## 5. Rival explanations and falsifiers

- **R-A (cursor lost at the space):** supported by rule 2. `A_empty` versus `A_off` says whether the cursor dropped or moved.
- **R-B1 (the head out-votes an open gate):** supported by rule 3 with the gate open.
- **R-B2 (the gate closes at the word end):** supported by rule 3 with the gate closed. This is claude-464's R1 in its word-boundary form.
- **Instrument rival:** a CUDA/CPU mismatch shows as GPU diffs or a digest change and stops the run (rule 1). A wrong stop-step rule would change the populations or leave unlocated rows (rule 1).
- **Abandon condition:** whatever the reading, this unit stops after the report. It proposes at most one next step: a design unit, not a run. There is no training, no variant and no second classifier.

## 6. What each outcome unlocks

- **A:** a design unit on carrying the cursor across a word boundary inside the passage (the advance condition at the space).
- **B, gate open:** a design unit on the balance between the copy votes and the head at a word boundary.
- **B, gate closed:** a design unit on a signal that keeps the gate open across a multi-word value.
- **Mixed:** the report names the split; the next step is chosen from the larger class.

## 7. Budget

- Wick only, $0, no pod (D94). Four replays, no training. claude-464 scored ten set-file pairs in under 60 minutes, so this should take under 30. Another lab's job shares the GPU; this run does not touch it.

## 8. FIT

Pending a fresh-context, non-author review.
