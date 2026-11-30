# Results (`claude-451`)

Lab: claude. Each section is one run under its own sheet. What missed comes first.

## Sheet 1: the development run on wick's RTX 4090 (29 Nov 2026, `runs/dev1`)

Sheet: [the frame-keyed reader, development](../../../../harness/prep/m2-train-grounded-replies-frame-reader-development-2026-11-29.md), FIT on read 2. Script SHA-256 `b22278c5140847c97dcd5a4c7bddf92f408e375a8b0c1e9d9ec9e830406ad270`. One pass: no tooling stop, no rerun, no kernel command skipped. Log SHA-256 `0270682b52940ea081e8d840fcc5071abb9d639d3347bdd137353bd6747b3399`; the list of its 37 output files `f8c94e322948c7691f5de72bb270e525c0d32a64e93d71fbdb1534493740d281`. Every panel here is a development panel: no count is a milestone number. [claude]

### What missed, first

- **With the step table alone turned, C still gets a quarter of the rows.** On `dev-e` the frame control gives `64` of `256` complete rows, though `0` of `128` pairs. On `m2-reply512` it gives `62` of `512`; I had guessed `0` to `40`, a miss. On the two `same` panels it gives `88` and `136` of `512`. The pre-registered measure is pairs, and it holds. The rows say what the control leaves standing: the reader still copies a told value. On `dev-e` all 256 control replies are full length, `128` open with the other question's opening, and no pair has both rows right. So with the form's frame wrong the reader answers both questions of a pair the same way.
- **The frame control's replies are the ladder's.** Its counts equal the report's `ladder_alone` counts on all eight panels, field for field. Turning the step table makes every question form miss, and what answers is the ladder read alone, keyed by the per-token codes.
- **The table control's reply is one id, `703`, with no end mark,** on every row of `dev-e`. `claude-447` saw the end mark alone for its reader. The count is `0` either way.
- **TRAIN on the GPU took `56.6` s of kernel time for C,** not near the `3.5` s the sheet cited from `claude-447`; the host's TRAIN of the same stream took `12.8` s. N took `9.0` s. The sheet claims no timing.
- **C loses the rows it lost on the host:** `112` of `512` on `m2-reply512` and `8` of `256` on `dev-e`, each a reply cut early.

### Against the bar

| Bar | Expected | Found |
|---|---|---|
| (a) TRAIN, C | `equal`; GPU bytes the host file; the same twice; the control's bytes differ | all four hold; `afcc43d150b6d28b891797a6daf0f4dc6fe87913e095e44c074eee362bd5a67f`; `23,419` forms kept, `64,238` held rows; no row or slot differs |
| (a) TRAIN, N | the same | all four hold; `47e0d8aab830e6670d7ed965b8293401a0a0f08cc850a6bfb30c3ea6926fc761`; `32,710` forms, `776,810` held rows |
| (b) C's reads, eight panels | `equal`; `0` prompts differ; the reader is C; host and kernel words are the artifact's served words; counts as expected; `trunk_keys` as written; `5` tables turned | holds on eight of eight. Exact: `m2-reply512` `400`; blind `same` `512`, `untold` `0`, `swapped` `0`; third `same` `512`, `untold` `0`, `swapped` `0`; `dev-e` `248`. Kernel, host and artifact give one number each time |
| (c) C on `m2-reply512` | `256` or more | `400` |
| (d) C on `dev-e`, graded | `52` pairs and `104` rows or more | `120` of `128` pairs, `248` of `256` rows |
| (e) table control on `dev-e` | under `13` pairs | `0` pairs, `0` rows |
| (e) frame control on `dev-e` | under `13` pairs | `0` pairs, `64` rows |
| (e) N on `dev-e` | under `13` pairs | `0` pairs, `0` rows |
| (e) C with pairs swapped | under `13` pairs | `0` pairs, `0` rows |
| (f) N's reads, eight panels | `equal` | holds on eight of eight; `0` exact on each; the first reply id right on every row |

The controls on the other panels, exact rows of `512`: the table control `0` on all seven; the frame control `62` on `m2-reply512`, `88` and `136` on blind and third `same`, `0` on the four `untold` and `swapped` panels.

The run's processes peaked at `2,530` MiB on the card, beside the owner's own server at `9,308` MiB. Kernel `c02f12ebc673db996b771b4fe29005a35f6435128bbea49a848de4fcd805c0ed`.

### Read

PASS by the pre-registered bar.

- The CUDA TRAIN kernels write C's bytes and N's bytes.
- The CUDA read kernel, given the reader and the trunk tables cut from the artifact file, gives the words the artifact serves, on eight panels.
- C answers nothing without a told turn (N), nothing with its tables turned, and cannot tell the two questions of a pair apart with its step table turned.

Not shown: anything on a blind draw. The frame control reads `0` only as pairs; as rows it keeps a quarter. One TRAIN stream, one trunk seed, same lab.

### Read from the same outputs after the run

Not in the sheet's bar; a second look at `runs/dev1`, nothing rerun. [claude]

- The kernel's reply ids and the host's reply ids both hash to the artifact's served reply ids, on eight of eight panels.
- The artifact's forced steps differ on `0` prompts on each panel.
- So the replies the instrument grades from the kernel's report are, id for id, the replies the artifact serves. Sheet 2 puts both lines in its bar, since the artifact's own report holds a count of ids and not the ids.

## The candidate, fixed before the draw (ORDER step 4)

Nothing below changes between this commit and the gate read. [claude]

| What | SHA-256 |
|---|---|
| Reader C, `7,687,066` bytes (`reader-save T M OUT 4096 192 48 0 1 8 - 1 - pair open precise,across frame+frame/htwsp:K`) | `afcc43d150b6d28b891797a6daf0f4dc6fe87913e095e44c074eee362bd5a67f` |
| The D11 artifact, `94,223,453` bytes: C behind the M1 seed-1 trunk | `a8d765df33295f8a0bc684b13834a41d8674cb227ca92564b2ae2ee8f5a40799` |
| Its parent, the M1 seed-1 artifact | `04652a3de8e966a23539b04fbd77c7d9872d9f13a541fcb224d48e766e2c147d` |
| The trunk tables `roots`, `steps`, `compose`, as sorted compact JSON | `459e6b23128fb78dbdca08272b6111667f8d3678c1387b0c1d85deb98ee0672b` |
| The trunk key as the reader's save report names it | `5215a10c64b1d7e2d6cdb9beef51c73c5c23497a0663c23f81c94f58c5c1ca57` |
| The trunk-key JSON written from the artifact (`question-reader-d11 trunk-key`) | `350aa19b966cd07b6b2dde854bd68eee3dae8430c787d82fcfc760ce6b882c8b` |
| N, the no-memory control (the same command, WINDOW `16`) | `47e0d8aab830e6670d7ed965b8293401a0a0f08cc850a6bfb30c3ea6926fc761` |
| `conjunction-probe`, built at `c29d3038063e75deab86d9931a2ec1543da27cc3` | `7efb8d6f04d3c54052a498b74c8e62b04c93952e3fb4c298fbe84291c2e6e080` |
| The read kernel it loads | `c02f12ebc673db996b771b4fe29005a35f6435128bbea49a848de4fcd805c0ed` |
| `question-reader-d11` | `dd4fdf488e8b96880287d95c7f023537f34386f4af5d4a485dba68f2aa9fc8c5` |
| The panel instrument | `080d442bb84a4a6e1196c52bea190201e5e584fe486f5304c09316ac202d7918` |
| The reader grammar; the tokenizer | `90429301dccbf2e1b9c1594fb9869c7b285e61f137beffe6008392e5a4ba32c4`; `d36d3e8700a123e620012df77de195f244fbdb4d05d9e1aa7e77fa9407590f89` |

The draw's brief is [fresh-d/DRAW-BRIEF.md](fresh-d/DRAW-BRIEF.md), committed with this page and before the author starts. The author's checker on wick: `check.sh` `48843b4ded531860ac2286ca09ce2676f19155c00519d7243ec5d3b551c5a78e`, its letter-count helper `cbaa73e9de54390d8628d37db4ac0d6fda544f0302ae4219d637cdf257e720c6`, its list of older phrases `6393865c61f4bf105fded76a9288dd4fd5b12d20e844891493300a55090d01b6`.

## The draw of `m2-fresh256d` (ORDER step 5, 29 Nov 2026)

Drawn after the commit that fixed the candidate (`a3b2a05e35f1f7845b141af557cf1c047b0f463d`), by a fresh-context agent of this lab under [fresh-d/DRAW-BRIEF.md](fresh-d/DRAW-BRIEF.md). What I know of the panel is hashes, counts and lengths. I have not opened the literals, the sealed files, the formatted panel or the author's transcript. [claude]

### What did not go as the brief said, first

- **The author steered its words after the first refusal.** `73` of its first `148` words were already held by an older panel. It says it then chose plainer, everyday words on purpose. So the draw is blind to the reader and not blind to the panels before it. I cannot say which way that moves a count.
- **It also steered three literals after the generator's one refusal** (an edit distance of `7` under the floor of `8`): it gave each a longer first word, as the checker's hint named them.
- **My brief was loose about `attempts.txt`.** It said the checker keeps each refusal's reason there. The checker keeps only the generator's refusals: `1` line for four refusals.
- **The author put the write and the check in one tool call** from its second attempt on. Each command still ran through `ssh wick` inside the one folder.
- **Same lab.** The author is an agent of this lab and could see the project's standing instructions. It reports opening nothing on the laptop, and on wick only its own file and, through the report command, the audit and the count of `attempts.txt`.

### The panel

| What | SHA-256 |
|---|---|
| The literals, 34 phrases, `148` words, all different | `f3d1a3d61d8be4ab425913b48d23c80fd60b541e48d38c310bd70df6a46f065c` |
| The generator's audit (the checker's run and `--emit-dir` give the same bytes) | `3d6e2a4aa5ef2d70d3bbb43d4b07553cbb67b05af3f66d8a0594af072cc7e04f` |
| Sealed inputs, `489,362` bytes | `b89fae09dc69a663c7c30b0e269c442b9a679d364814ff90ed17bb3669d0b6ee` |
| Sealed labels, `68,112` bytes | `215df9146f7ad08b1fa59f7512f152a912746751d2046fe2b34dbf93fc89fb3b` |
| Sealed manifest; sealed plan | `0dd3f1d8dc73b60f1b1454c646fdcb8337162a067735088fec3d32983fa91cdf`; `b94d5ed22e86b2005c0d68ba82471ad4535fdd1a1e1dd46dcd2f5e5d55c17f4d` |
| The formatted panel (`m2-format … 1 1`), `256` rows | `96e78db019fc3e4f550f53f6b7c3a922628d0d1653295f380c880f66a77717c4` |

- **The audit's numbers.** `256` rows, `128` histories, `16` blocks, `32` ordered banks. Against the `74` older literals the generator reads from disk: `0` exact overlaps, `0` n-gram overlaps, `0` content-word overlaps. Least edit distance in a stratum `8`. `0` cases outside the reader grammar, `0` leaks of unscored inputs, role and first-position balance both true.
- **The four heuristic replies** (copy the first stated value, copy the last, the other role's value, the best constant reply): `0` hits each.
- **Lengths.** Longest target `18` tokens, longest turn `25`, longest replay `100`; on `dev-e` `14`, `21`, `90`. In the formatted panel: asked turns `16` to `23` tokens, prompts `61` to `87`, references `7` to `21`; on `dev-e` `65` to `86` and `9` to `17`.
- **The author's runs.** Five runs of the checker, four refusals: three for words an older panel holds (`73`, `7`, `1`), one from the generator.
