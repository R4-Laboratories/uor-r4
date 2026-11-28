# Paired source credit on ordinary question states

## What did not work

[codex] The prior aligned reader chose both correct original sources on zero of 371 full-field TRAIN pairs. On the restricted comparison it switched correctly on 14 pairs, against 19 for frozen and 12 for exchanged labels. [Preceding rank diagnostic](../codex-4384/REPORT.md)

## What changed

[codex] The native integer margin can now select a designated competing original occurrence during training. The same occurrence sets the current loss, signed gate credit and proposal loss. All original occurrences contribute to the global credit scale and remain eligible at inference. The independently bound rank scorer reloads the gate bytes with the original serving image.

## Checks run at the head

[codex] A signed input ledger, the original stock gate digests and the full deterministic stock step trace bind the control. The two learned heads have the same number of training opportunities and deployed weights. [Preregistration](SHEET.md)

## Skills used

[codex] The native-space-cycle contract defines original-address identity, the lossless Q31 artifact and physical/portable replay. [Native contract](../../../../../.agents/skills/native-space-cycle/SKILL.md)
