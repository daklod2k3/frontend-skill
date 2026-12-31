# Frontend

Design, build and review web interfaces in Codex. The skill looks at the existing product, reuses its components and checks how people move through the rendered interface, including errors and recovery.

## Install for Codex

Run this once from a terminal with Node.js and npm available.

```sh
npx skills add daklod2k3/frontend-skill -a codex -g -y
```

For a Git-only install, use this alternative in a macOS or Linux shell. The skill name is `frontend`.

```sh
git clone https://github.com/daklod2k3/frontend-skill.git "${CODEX_HOME:-$HOME/.codex}/skills/frontend"
```

Choose one method. If you already have a personal copy, check it for custom changes before installing. Open a new Codex chat in a web project and try this read-only prompt.

```text
$frontend critique the sign-up screen on mobile and desktop. Try submitting
an empty form, then check whether recovery is clear. Use sample data.
Show the three most important issues with evidence. Leave the code unchanged.
```

## Choose a browser

Name your preferred browser or browser skill in the prompt, or let the agent use an available browser integration. You can also save a default locally in `~/.config/frontend-skill/preferences.json`. For example, to prefer the Codex in-app browser when available, use the following setting.

```json
{"browser":"Codex in-app browser"}
```

Ordinary interactive reviews work without a separate Chrome installation. The skill reports which checks it could run. [Browser guidance](references/browser.md) covers screenshots, keyboard checks, test data and optional automated comparisons.

## Update or test

For the npm-based installation, run `npx skills update frontend -g`. For a Git installation, run `git pull --ff-only` inside the skill checkout.

The optional capture tools require Node.js 20+ and a compatible browser. Run these commands from a clone of this repository, outside your application.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

With no installed Playwright engine, local tests skip the browser integration case. To include it with an existing Chrome installation, run `FRONTEND_BROWSER=chrome npm test`. The [browser guide](references/browser.md) lists other renderers.

[Skill instructions](SKILL.md) · [Design references](references/sources.md) · [Companion Project Flow skill](https://github.com/daklod2k3/project-flow)

## License

[MIT](LICENSE) © 2026 daklod2k3.
