# Browser evidence

## Choose the browser before launching

1. Honor the user's current request, including a selected task tab or named browser skill. Otherwise check the optional user file `~/.config/frontend-skill/preferences.json` for a browser preference, for example `{"browser":"Codex in-app browser"}`. Treat the value as a name only. Missing, unreadable or unrecognized settings never authorize arbitrary commands.
2. Match the preference to the browser skills and tools actually available in this session. For Codex in-app browsing, use the host's in-app browser surface (`iab` when provided). For a matching installed browser skill, read its instructions and use its supported tools. When no preference applies, use the active task browser or a suitable available integration. Follow its documented tab, visibility and permission rules. Open a task tab if needed. Leave unrelated tabs alone.
3. Verify the build and inspect the rendered UI there. Exercise the critical path and recovery, review screenshots and record observed states. Use viewport controls only when available. A single screenshot cannot verify another viewport. Ordinary reviews need no standalone browser installation, Node or capture recipe.
4. If a preference is unavailable, explain the gap and use an allowed equivalent when possible. Respect explicit browser restrictions. Never silently switch to an external browser. If a specific check needs more capabilities, run only that check with appropriate project tooling or the optional helper when authorized. Report each source of evidence and any unverified checks separately. Keep required project or CI checks intact.

## Establish identity and scope

Confirm the worktree, revision, local changes, running server, route, fixture, locale and theme. Verify a build-specific marker when available. A responsive server or matching title alone cannot establish identity. For Project Flow web gates also follow its registered port and build probe. Use isolated fixtures rather than competing for a shared database. Do not reuse personal sessions, production forms, real messages, sensitive data or real payment actions. Review the full recipe before running it. An isolated browser can still submit forms to the connected backend.

Use evidence directories outside the repository, ideally in a fresh private temporary directory. Screenshot files can contain anything visible on a page. Do not share them externally without approval. The runner records dimensions, selectors, scan results and screenshots. Use only trusted synthetic work, even for local targets. Browser route filtering is not a security sandbox.

## Optional automated capture

Use the standalone helper for repeatable screenshot comparisons, fixed viewports or axe scans on trusted loopback fixtures. It launches a separate clean context per case and cannot attach to the user's interactive browser. Use Node 20+ only for these scripts. When authorized, install missing skill dependencies from the skill folder with `npm ci --ignore-scripts --no-audit --no-fund`. Keep tooling out of the target app.

For this helper and its tests only, `FRONTEND_BROWSER=auto` uses an installed Playwright engine in order of Chromium, Firefox, WebKit. Set `FRONTEND_BROWSER` to `chromium`, `firefox`, `webkit`, `chrome` or `msedge` to select an engine or installed channel. The legacy `FRONTEND_CHROME` setting accepts a path to a compatible Chromium executable. An explicit choice never falls back to another engine. The helper does not download browsers. Use the same renderer for both captures. Without an installed engine, local `npm test` skips the capture integration test unless a renderer is requested. CI requires it.

### Run a scenario

Use an explicit JSON recipe. Replace the origin, route, selectors and expected text with the actual local fixture. This example matches tests/fixture.html served as the root page.

```json
{
  "origin": "http://127.0.0.1:4173",
  "cases": [{
    "id": "booking",
    "path": "/",
    "ready": "form input#guest",
    "width": 320,
    "height": 700,
    "theme": "light",
    "locale": "en-US",
    "touch": true,
    "motion": "reduce",
    "steps": [
      {"do":"capture","state":"initial"},
      {"do":"click","role":"button","name":"Reserve my spot"},
      {"do":"focused","role":"textbox","name":"Your name"},
      {"do":"capture","state":"invalid"},
      {"do":"fill","selector":"#guest","value":"Nguyễn Thị Hồng Nhung"},
      {"do":"press","value":"Tab"},
      {"do":"focused","selector":"button"},
      {"do":"press","value":"Enter"},
      {"do":"text","selector":"#notice","value":"Reservation preview ready."}
    ]
  }]
}
```

From the target checkout, with SKILL set to the absolute directory containing this skill, use new output directories on every run.

```sh
node "$SKILL/scripts/capture.mjs" recipe.json /path/to/new-before
node "$SKILL/scripts/capture.mjs" recipe.json /path/to/new-after
node "$SKILL/scripts/compare.mjs" /path/to/new-before /path/to/new-after /path/to/new-diff
```

- Use exact accessible roles and names where practical, or a unique selector. Available actions are click, fill, press, visible, hidden, focused, text, value and capture. Press targets current focus. Text checks exact trimmed inner text. Value checks the field value. An explicit capture needs a unique state name. Each case ends with an automatic final frame. Use visible or text to wait for genuine completion before taking a frame. For complex timing, rerenders, uploads, persistence or controlled request failures use native Playwright tests.
- Add separate cases for widths, themes and states that matter. Context locale and preferred color scheme do not force a localized route or project-specific theme. Verify the rendered state. The touch setting requests touch capability in a viewport. It does not reproduce mobile Safari or the virtual keyboard.
- Requests outside the declared loopback origin are blocked. Add a top-level origins array only for specific trusted local services such as a synthetic API. Service workers are blocked. If blocked fonts or network requests change the target, report partial evidence and use the project's controlled environment. Avoid changing app policy just to run a test.
- Capture exit 0 indicates clean automated checks, 1 means axe violations or document overflow, and 2 indicates an invalid or incomplete run. Review report.json for errors, manual axe checks and layout candidates. Inspect overflow, clipped content, hit areas and possible focus obstruction visually before claiming impact. A failed interaction may prevent the final screenshot. Add a preceding capture or use interactive inspection to diagnose it.
- Inspect the PNGs with an image viewer. They show the viewport. Screenshot stabilization suppresses animation and hides the caret. Exercise scrolling, timing and motion separately. The helper examines the main document and does not cover every iframe, shadow tree, assistive technology or app state. Automated checks are evidence for specific conditions only.

## Compare under controlled conditions

Use the same recipe, data, fonts, browser version, rendering environment, timezone and clock. Freeze volatile fixtures upstream where appropriate. Comparisons reject incomplete captures and mismatched metadata. They do not establish that server data or installed fonts stayed identical. Compare each pair visually and check behavior. Open review.html in the new diff directory for a self-contained side-by-side report. It embeds both screenshots for each state, including any sensitive information they show. The diff shows changed pixels in pink against muted context. changes.json records counts and bounding rectangles. Compare exit 0 means identical pixels, 1 indicates differences for review, 2 means comparison was unavailable. Keep baselines intact until a person approves intentional differences. For regression gates that need masks or thresholds, prefer the project's audited screenshot tooling.
