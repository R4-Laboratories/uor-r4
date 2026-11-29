# Paired contrast training status

## What did not work

[codex] The first provisioning request was refused before instance creation. The shared controller reported four existing rentals at a combined USD 8.52/hour, and enforced the four-pod cap. Wick had an active training process on its 4090. No physical finite check, weight update, cold generation or new exact-reply result followed from that request.

## Measurements before training

[codex] On frozen scores for all 89 previously released TRAIN pairs, splitting the weaker side’s update changed exactly two signed gradient coordinates per pair in both the original and exchanged assignments. The stronger side was unaffected on every frozen pair. All 88 prior-answer-free pairs changed. Total positive gain across both heads was 9,895,936 Q15 units under both rules for each assignment. Every coarse failure under original assignment (172/178 sides) had a third cell ahead of the target. These are arithmetic checks on retained scores. Gain equality under subsequent updates and generated answers require actual fits. [Input identities and reconstruction](diagnostics/README.md) · [Frozen-score arithmetic](evidence/preflight/summary.json)

[codex] Wick built the offline native SM89 executable, passed both host controls, and cold-read the staged artifacts back. The three existing checkpoints, the original 178 role prefixes and evaluation binaries were authenticated. The cross-fit grader reproduced the previous comparison, in which two first errors moved later and one earlier. An independent non-author reviewed the actual staged instrument and reproduced the preflight. The next release is the physical finite witness on one owned SM89 device, followed by a separate fit release only if it succeeds. [Independent review](FIT.md) · [Build identities](evidence/build.json)
