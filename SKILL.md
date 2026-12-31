---
name: frontend
description: "Design, prototype, implement, critique, refine and verify web interfaces. Use for visual hierarchy, responsive layouts, interaction states, design-system consistency, screenshot comparison and browser-driven UI improvements. Use for feature work involving a rendered interface, including existing products. Skip for backend-only tasks or unrelated build tooling."
---

# Frontend

Treat the interface as a working product. Start with the person, their main task, the information or action they need first, and the worst plausible failure. Keep a clear distinction between observed behavior, inferred risks, project decisions and new suggestions.

## Interpret the request

Use ordinary language. These are conversational actions. Load the linked guidance relevant to the assignment.

| Action | Deliverable and boundary |
|---|---|
| **init** | Inspect the project and summarize its identity, reusable patterns, tooling and gaps. Stay read-only unless asked to persist setup. |
| **design** | Explain the composition, primary journey, consequential tradeoff, responsive changes and interaction states. Show distinct directions only when useful. Stop at a proposal if asked for review first. |
| **prototype** | Deliver a working, clearly labeled preview with representative synthetic data, including a recovery path. Isolate real writes. |
| **implement** | Build the agreed experience in the owning project. Reuse established components. Exercise the real workflow and verify the rendered result. |
| **critique** | Inspect the requested state and its neighboring interactions. Return prioritized findings with evidence, user impact and precise corrections. Make no source edits. |
| **refine** | Capture before, improve the approved scope, inspect after and compare. Keep unrelated design decisions intact. |
| **verify** | Exercise the interface and report passed, failed, skipped and blocked checks separately. Preserve baselines and source unless explicitly asked to change them. |

A bare invocation in an existing project defaults to inspection. Honor a combined brief and existing approvals. Follow repository instructions first. When a project uses Project Flow, follow its local coordinator, worktree, resource and approval rules. This skill can also operate independently.

## Make the right design decision

1. **Orient.** Inspect instructions, status, target route, surrounding screens and established tokens. Use [project discovery](references/project.md) to find the actual component hierarchy and local stack. Decide whether the request is **Explore** (new identity), **Extend** (existing product, default), or **Refine** (targeted improvement). Do not silently switch modes.
2. **Resolve conflicts.** Preserve explicit scope, data integrity and applicable accessibility requirements. Explain genuine conflicts. Within those constraints, respect the approved product identity and user's task before applying aesthetic heuristics. Expose a material tradeoff before redesign. Distinguish a standards failure, a project-rule violation, a usability risk and a matter of taste.
3. **Compose.** Use [composition and art direction](references/composition.md) for new screens and [visual foundations](references/foundations.md) for spacing, color, typography and optical judgment. Prefer concrete product content. Map choices to actual tokens. Use one distinct visual idea where it helps the task.
4. **Specify behavior.** Use [interactions](references/interactions.md) for forms, navigation, destructive actions and recovery, [data and content](references/data.md) for complex records, and [accessibility and responsive behavior](references/accessibility.md) for applicable checks. Include only states that can occur. Never promise a successful write, undo, offline retry or permission the underlying system cannot provide.
5. **See the result.** For meaningful UI changes use the [browser procedure](references/browser.md). Before launching anything, honor the user's current browser or tab choice, then their optional `~/.config/frontend-skill/preferences.json` browser setting. Otherwise use the available browser skill or host tool best suited to the task. Follow its instructions. The standalone Playwright helper is optional. Open the intended build and exercise the critical interaction. Inspect actual screenshots using an image viewer. Use [critique and refinement](references/critique.md) for judging findings, comparing changes and classifying feedback. The browser runner checks measurable symptoms. Visual judgment remains a separate step.

Keep small edits small. For a single adjustment inspect the affected component and an adjacent breakpoint or state. A broad redesign merits a larger matrix. If browser access is unavailable, finish independent checks, name the limitation and avoid claiming visual acceptance.

## Deliver evidence

Lead with the result or most consequential defect. Include relevant screenshots or preview links when safe, browser used, state and known viewport, what changed or should change, and remaining uncertainty. Mark fixtures as simulated and distinguish browser emulation from physical-device testing. Keep user data, private URLs and secrets out of artifacts. Avoid universal quality scores.

[Source notes](references/sources.md) document the Design Motion synthesis, independent guidance and the limits of the evidence.
