# Critique, feedback and bounded refinement

## First pass

Confirm the route, viewport, language, theme, data and state. Identify the main job, the visual focal point and the most consequential failure. For a screenshot-only brief, distinguish visible facts from interactions requiring a running build. Never fabricate measurements, keyboard behavior or accessibility results.

Inspect the whole composition at reduced size before looking at details. Compare alignment edges, reading order, grouping, visual hierarchy, typography, color, interaction feedback and overflow. Then perform the task using normal input and a recovery path. A spacing preference becomes a usability finding when the arrangement actually misleads the reader.

## Order findings by consequence

| Priority | Typical impact |
|---|---|
| P0 | Lost work, private data exposed, misleading confirmation of an irreversible action |
| P1 | A core operation is blocked or inaccessible, including hidden mobile actions |
| P2 | Recoverable confusion, unnecessary effort, misleading hierarchy or inconsistent controls |
| P3 | Cosmetic refinement or a subjective alternative without observed task impact |

For each material finding include location and state, observed evidence, impact, basis (required, project convention or heuristic), smallest credible correction and a way to verify it. Tie claims to screenshot regions or measured elements. Include the owning code location when known. A measurable difference may be intentional. Include what should stay unchanged.

Example finding for a synthetic form

> **P1 · Contact field, 320px.** The field extends outside the form while the action stays inside. A user cannot see the right edge of a long entry without panning. Inspect the field's intrinsic minimum width and let the text column shrink. Retest with a long name and confirm the surrounding page no longer scrolls sideways.

## Refine only when authorized

1. Save the original state and define the success criterion. Work in the smallest affected scope.
2. Make a focused change. Reproduce the same scenario. Inspect both images, interaction outcomes, scan findings and a neighboring state. Check a previously good control.
3. Compare before and after. Explain whether the change helped and whether something else regressed. Do not treat every changed pixel as an improvement. Keep approved references immutable.
4. Default to two automatic correction passes. Continue only with a concrete remaining defect and a new hypothesis, or a different user-specified budget. If alternatives are aesthetic or progress stalls, present the unresolved tradeoff. Never silently undo others' changes.

## Feedback scope

Classify a correction as local to this screen, shared component, product convention or confirmed personal preference. Default to the narrowest plausible scope. A correction to a specific header does not establish a global typography rule. Keep broader changes as proposals until the user confirms their scope. Record a confirmed decision only in an authorized destination. Respect requests about memory separately.

Prefer an executable check when the same defect recurs. For repeated sizing drift use a shared variant or lint boundary. For translated clipping add a long-language fixture. For duplicate feedback assert a single status announcement. For a visual preference keep an approved example with rationale. Include the old failure, passing control and exception where useful.

## Evaluate the skill

For an evaluation request, compare equivalent work from the same starting revision with and without this workflow. Keep fixture, model and budget comparable. Blind labels for human preference. Track observed task success, missed seeded defects, false positives on intentional density, corrections, regressions and time. A successful synthetic test does not demonstrate a general improvement in design taste.
