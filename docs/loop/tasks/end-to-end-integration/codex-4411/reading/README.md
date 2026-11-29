# [codex] Free-running choice at the first distinguishing ID

[codex] For each pair, find the first original token ID at which the two reference answers differ. For either answer to get credit, the ordinary client has to generate the shared prefix itself and then emit the requested ID. An earlier error, an exhausted reply, the rival's ID and a third ID have separate counts. The question comparison changes the question on a fixed passage. The edit comparison holds the question fixed and changes its answer by editing the source year. The unaffected question is also checked for identical emissions across the edit. This is a descriptive read of an existing TRAIN capture. The registered primary outcome remains complete four-reply articles through natural EOS.

[codex] Frozen completed both requested choices on 0/48 question pairs. Of 96 individual question decisions, 14 picked the requested ID, 18 picked the rival, 47 emitted a third ID and 17 had already lost the shared prefix. On all 24 edited-year pairs the distinguishing ID was at zero-based offset four. All 48 generated answers had already departed from the required prefix. Those captures cannot distinguish a wrong factual digit election from an inability to reach that election under self-feeding. Only 4/24 unaffected questions kept identical full emissions across the edit. [Measured result](../evidence/frozen-distinguishing-id.json)

[codex] Perfect synthetic transcripts on the released TRAIN identities gave 48/48 question pairs and 24/24 edited pairs. Exchanging the two complete answers at each passage version gave 48/48 double-rival question choices. Replaying the original answers on both versions gave exactly one requested side on all 24 edits. Removing a row was rejected. These checks use surrogate answers only to test the arithmetic. The measured capture is authenticated against the frozen physical parity and checkpoint.

```sh
jq -n --slurpfile truth TRAIN_PACKET/truth.json \
  --slurpfile observed ARM/ordinary/capture.jsonl -f distinguishing-id.jq
```
