# Discover the product before designing

## Short inspection

Identify the owning checkout, branch, instructions, local edits, active assignments and allowed write scope. Start with the real entry point and follow it to one product screen, one relevant shared component, one primitive and their token definitions. Check for approved previews and recent decisions. A screenshot alone cannot establish what the code reuses. Code alone cannot establish how the result looks.

For a local inventory run `node <skill>/scripts/discover.mjs <project-or-app-root> --all`. Replace <skill> with the directory containing this SKILL.md. The helper reads files without importing app code. Omit --all for a small summary. It reports manifest frameworks, script names, component hints, CSS variable names, previews and test paths. It skips symlinks, generated/dependency directories, most hidden files and sources over 512 KB, and stops at 9,000 entries. Check skipped and truncated entries. Dynamic exports, nonstandard components and custom token systems require inspection. Do not send inventories to third parties.

Inspect existing styling conventions, keyboard handling, focus management, responsiveness, language support and how the current UI reports asynchronous writes. Confirm the existing dev/test commands and versions. For isolated browser fixtures, first establish which services, profiles, ports and data stores can be shared. Run only trusted commands in scope.

## Reuse decisions

- Prefer a shared semantic control (for example a project's money input) over a generic primitive. Check whether a variant already covers the case. Layout belongs to its container, repeated control geometry belongs to the control.
- If a component needs a new variant, inspect existing consumers, especially dense and mobile layouts. Reserve shared files in coordinated projects. Test at least one unchanged consumer. Use a focused local implementation for a genuinely unique interaction. Extract after reuse is demonstrated.
- For shadcn projects inspect components.json, actual aliases, style, primitive library, icon set and local modifications. Follow the project’s block and installation conventions. Never overwrite customized primitives just to match upstream examples.
- For React and Next.js inspect the installed version, boundaries of client code, locale navigation, hydration, loading paths, and existing form patterns. Profile waterfalls and large bundles when relevant. Avoid a new global store for local state.
- For Vue, Svelte, native HTML or another stack use that project’s established reactive, routing, styling, form and testing conventions. Preserve semantic HTML and platform controls when they serve the task. Do not introduce React or shadcn simply to use this skill.

## Remember only confirmed decisions

If asked to persist a design profile, extend the owning design guide. In the absence of an existing convention use one small approved file. Link to live component and token sources instead of copying their current values.

    Product, audience, priority action and high-cost failure
    Approved identity and reference views, including what must remain stable
    Token source, shared components and exceptions
    Behaviors by viewport, input method, locale and theme
    Reproduction route, safe fixture and verification recipe
    Decisions, evidence, scope and open questions

Keep personal preferences outside project files unless explicitly requested. A Project Flow stream can record a sanitized summary and links to approved evidence. Do not write to its database manually or auto-register a new gate.
