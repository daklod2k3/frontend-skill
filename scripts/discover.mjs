// Read-only hints. No app imports, scripts, environment files or network access.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const skip = new Set(['node_modules','dist','vendor','coverage','build','target','out','__pycache__','generated'])
const fileLimit = 9000
const source = /\.(jsx?|tsx?|svelte|vue|astro|html|css|scss|sass|less)$/i
const known = ['next','react','react-dom','vite','vue','svelte','nuxt','astro','@angular/core',
  '@sveltejs/kit','solid-js','tailwindcss','@base-ui/react','radix-ui','lucide-react',
  '@mui/material','@chakra-ui/react','@playwright/test','playwright','@axe-core/playwright',
  'axe-core','storybook','vitest','cypress','@testing-library/react','next-intl','i18next']

export function discover(dir) {
  const root = fs.realpathSync(dir)
  const result = {root, packages:[], libraries:[], components:[], tokens:[], previews:[],
    tests:[], instructions:[], filesSeen:0, truncated:false, skipped:[]}
  const queue = ['']
  while (queue.length && result.filesSeen < fileLimit) {
    const sub = queue.shift()
    let entries
    try { entries = fs.readdirSync(path.join(root,sub),{withFileTypes:true}) }
    catch { result.skipped.push(sub); continue }
    for (const e of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      const name = e.name
      if (e.isSymbolicLink() || skip.has(name) ||
        (name.startsWith('.') && !['.storybook','.project-flow'].includes(name))) continue
      const rel = path.posix.join(sub,name)
      if (++result.filesSeen >= fileLimit) {result.truncated=true; break}
      if (e.isDirectory()) { queue.push(rel); continue }
      if (!e.isFile()) continue
      if (/^(AGENTS(\.override)?|CLAUDE|DESIGN|PATTERNS|PROJECT|CONTRIBUTING)\.md$/i.test(name)) result.instructions.push(rel)
      if (!source.test(name) && !['package.json','components.json'].includes(name)) continue
      if (/(\.stories\.|(?:^|\/)(preview|showcase|stories|\.storybook)\/)/i.test(rel)) result.previews.push(rel)
      if (/(playwright\.config|\.spec\.|\.test\.|(?:^|\/)(tests|e2e)\/)/i.test(rel)) result.tests.push(rel)
      const file = path.join(root,rel)
      try {
        if (fs.statSync(file).size>512000) {result.skipped.push(rel);continue}
        const text = fs.readFileSync(file,'utf8')
        if (name==='package.json') {
          const pkg=JSON.parse(text)
          const deps={...pkg.dependencies,...pkg.devDependencies,...pkg.peerDependencies}
          result.packages.push({path:rel, frameworks: known.filter(k=>Object.hasOwn(deps,k)),
            scripts:Object.keys(pkg.scripts||{}).filter(k=>/^(dev|start|lint|test|build|typecheck|preview|storybook|e2e)(:|$)/.test(k))})
        } else if (name==='components.json') {
          const c=JSON.parse(text)
          result.libraries.push({path:rel,style:c.style,icons:c.iconLibrary,css:c.tailwind?.css,
            ui:c.aliases?.ui,components:c.aliases?.components})
        } else {
          const variables=[...new Set(Array.from(text.matchAll(/(--[\w-]+)\s*:/g),m=>m[1]))]
          if (variables.length) result.tokens.push({path:rel,count:variables.length,examples:variables.slice(0,14)})
          const exports=[...new Set(Array.from(text.matchAll(/\bexport\s+(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+([A-Z]\w*)/g),m=>m[1]))]
          if (exports.length || /\.(svelte|vue|astro)$/.test(name) || /(?:^|\/)(components|ui|shared)\//.test(rel))
            result.components.push({path:rel,exports})
        }
      } catch { result.skipped.push(rel) }
    }
  }
  return result
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const data = discover(process.argv[2] || '.')
  if (!process.argv.includes('--all')) {
    for (const [key,value] of Object.entries(data)) if (Array.isArray(value) && value.length>16) {
      data[key+'Count']=value.length
      data[key]=value.slice(0,16)
    }
  }
  console.log(JSON.stringify(data,null,2))
}
