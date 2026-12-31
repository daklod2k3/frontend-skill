// Only the optional offline capture tool uses Playwright. Interactive browser
// skills run in the host and are selected by the agent before this step.
import { chromium, firefox, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'

const engines = { chromium, firefox, webkit }
export class MissingRenderer extends Error {}

export function selectRenderer(env = process.env, installed = existsSync) {
  const choice = env.FRONTEND_BROWSER || 'auto'
  const executablePath = env.FRONTEND_CHROME
  if (executablePath) {
    if (!['auto', 'chromium', 'chrome'].includes(choice))
      throw new Error('FRONTEND_CHROME conflicts with FRONTEND_BROWSER')
    return { name: 'custom-chromium', engine: chromium, options: { executablePath } }
  }
  if (choice === 'chrome' || choice === 'msedge')
    return { name: choice, engine: chromium, options: { channel: choice } }
  if (choice !== 'auto' && !Object.hasOwn(engines, choice))
    throw new Error('For interactive browsers use the host skill. Capture supports auto, chromium, firefox, webkit, chrome or msedge.')
  for (const [name, engine] of Object.entries(engines)) {
    const path = engine.executablePath()
    if (choice === name || (choice === 'auto' && installed(path)))
      return { name, engine, options: { executablePath: path } }
  }
  throw new MissingRenderer('No Playwright engine found. Use the host browser, or explicitly select an installed capture renderer with FRONTEND_BROWSER.')
}

export async function launchRenderer() {
  const { name, engine, options } = selectRenderer()
  const browser = await engine.launch({
    headless: true, ...options, ...(engine === chromium ? { chromiumSandbox: true } : {})
  })
  return { browser, name }
}
