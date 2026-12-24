# TapGap

Which button gets the tap? Which note answers the question?

TapGap pairs a small geometry lab with a Knolo knowledge pack for reviewing pointer targets. The live example starts with two disjoint controls. Their centers are more than 24 CSS pixels apart and the small badge still fails the spacing check. Change only the shape of its neighbor and that result changes.

**Open [the interactive lab](index.html) from a downloaded copy.** It runs as a single offline file, with English and Chinese labels. No live account, browser extension or server is needed. The same code runs inside the lab and the tests.

## A 45-second tour

1. Select **The square**. The badge center is 17 CSS pixels away on each axis from the large button's center. Yet the nearest point of that button is just 5 pixels away on each axis. The 12 px probe reaches it. Choose **Try move** for a bounded correction.
2. Select **Same boxes**. The square becomes a disc. The old corner is gone. The other button now needs a probe too. Compare 17² + 17² = 578 to 24² = 576. Leave room for users in a real interface.
3. Switch between **Touch** and **Nudge**. A one-millionth CSS pixel difference survives the integer comparison and disappears in a display rounded to two places. Inspect the exact signed delta.
4. Choose **Third control**. Move B one pixel right. A different neighbor is now too close. Reset, then apply the trial move.
5. Choose **Overlap**. The geometry checker defers the question of event ownership to a reviewer. Scroll down for the paired Knolo results.

## What a receipt settles

For that final case, asking a local agent which control receives a click requires information about event dispatch. The broad search *hit region* retrieves three notes. The first one concerns shape. The precise query *event dispatch* retrieves the relevant scope note. Both searches have valid, replayable, redacted receipts. Taking the first result for both would give the wrong routing decision.

The client records every search and only accepts a unique hit on the expected guide for each fixture. The six-query replay checks that the broad search takes the abstention path. This is a deterministic regression fixture. It supplies no general relevance guarantee. The geometry program makes its own decision, which includes the option to ask for more evidence.

| Query | Evidence | Lab case |
| --- | --- | --- |
| solid square | [shape](source/shape/SKILL.md) | circle in a square box |
| probe disc | [spacing](source/spacing/SKILL.md) | badge and sharp corner |
| tangent contact | [contact](source/contact/SKILL.md) | almost touching |
| recheck neighbors | [recheck](source/recheck/SKILL.md) | moving a middle button |
| hit region | [broad receipt](evidence/broad.receipt.json) | abstain on a three-way match |
| event dispatch | [scope](source/scope/SKILL.md) | request explicit hit regions |

## Reproduce

Node.js 22 or later and npm. Packages are pinned to the challenge versions. No model, API key, global CLI installation or published image is needed.

```sh
npm test
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
npm run replay
npm run demo
```

- The pure geometry tests work before installation. A separate integer oracle compares 65,025 relative placements. Other tests cover exact tangency, true overlap, rounded edges, viewport bounds, duplicate identifiers and the third-neighbor regression.
- Verify replays all six stored receipts with the local CLI. It compares the verification and citation outputs, pin, source hashes, retrieved object references and case outcomes. Inspect the [index](evidence/index.json), [narrow verification](evidence/scope.verify.txt), [citation](evidence/scope.cite.json), [broad verification](evidence/broad.verify.txt) and [citation](evidence/broad.cite.json).
- Replay mounts the included skills image in a fresh temporary home, then starts the pinned @knolo/mcp executable over stdio. The client asks six questions, writes redacted receipts and verifies and cites each one. Query text is public. Keep private prompts out of this demonstration. Receipt IDs, timestamps and resulting bundle hashes can change on a fresh run.
- Demo assembles index.html from the checked source. Its proof panel shows saved results. It never performs a network request. The outbound W3C reference opens only on request.

The published example follows [pack sharing and mounting](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [receipt bundles](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md). It uses the CLI 6.2.11, box 0.1.2, MCP 0.2.4 and core 6.2.4.

## Pin and offline receipt workflow

| Field | Value |
| --- | --- |
| SHA-256 | `b6d9e88c2503f56f48d2ef49688d5bf1194abb726616177e5386b7b75a57a411` |
| stateRoot | `sha256-fc5602fb5a53815270e38680d134163f7146c908d0058d90635ed635ac5f52e7` |

The [pin](pack/pin.json) is for the checked-in [skills image](pack/skills.v5). Run the following commands from the repository root after installation.

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify evidence/scope.receipt.json --pack pack/skills.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite evidence/scope.receipt.json --pack pack/skills.v5
```

For a source rebuild, run `npm run build`. The builder copies only the five named, authored guides into a fresh temporary home. It disables unrelated scopes by construction. It checks the new V5 image and prints its pin without replacing the bundled one. To intentionally refresh the bundled materials in a working copy, run `node scripts/build.mjs --record`, then `node scripts/replay.mjs --record`, verify, regenerate the page and check the pin in this README.

## Limits and provenance

The lab assumes disjoint, fully active regions that are axis-aligned rectangles with a single equal circular radius. It accepts up to 128 targets and six fractional decimal places per coordinate. All geometric predicates use signed integer arithmetic. A suggested move is the shortest successful whole-pixel displacement along one axis within the tested viewport and budget. The search has no conclusion about all other possible layouts. A UI engineer still needs to inspect effective touch regions, overlays, responsive states and possible exceptions.

The original notes summarize the public [W3C criterion](https://www.w3.org/TR/WCAG22/#target-size-minimum) and [Understanding guide](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), including the contact example in figure 5. The interpretation is scoped to these examples. This project makes no whole-page WCAG conformance claim. All diagrams and fixtures are synthetic. No third-party page content, screenshots or account records are bundled.

Original code, prose and fixtures produced and tested by OpenAI Codex for the entrant. Submitted work is offered under [Apache-2.0](LICENSE). The W3C documents and the separately installed dependencies retain their own licenses.
