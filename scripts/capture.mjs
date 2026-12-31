// Run explicit, local-only test recipes against isolated synthetic data.
import { launchRenderer } from './renderer.mjs'
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
const require = createRequire(import.meta.url)
const axe = readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')
const ensure = (value,message) => { if(!value) throw new Error(message) }
const safe = s => typeof s==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(s)
const nonempty = s => typeof s==='string' && s.trim().length>0
const keys = (obj, allowed) => {
  ensure(obj && typeof obj==='object' && !Array.isArray(obj),'Expected an object')
  for (const key of Object.keys(obj)) ensure(allowed.includes(key),'Unknown field '+key)
}
const pairs = o => JSON.stringify(o, null, 2)
function localOrigin(raw) {
  const u=new URL(raw)
  ensure(['127.0.0.1','[::1]','localhost'].includes(u.hostname) && ['http:','https:'].includes(u.protocol)
    && !u.username && !u.password && u.origin===raw, 'Expected a loopback origin without a path or credentials')
  return u.origin
}
export function validate(recipe) {
  keys(recipe,['origin','origins','cases'])
  localOrigin(recipe.origin)
  ensure(Array.isArray(recipe.origins??[]),'origins must be an array')
  for (const other of recipe.origins??[]) localOrigin(other)
  ensure(Array.isArray(recipe.cases) && recipe.cases.length>0 && recipe.cases.length<=32,'Expected 1–32 cases')
  const names=new Set()
  for (const c of recipe.cases) {
    keys(c,['id','path','width','height','theme','locale','touch','motion','steps','ready'])
    ensure(safe(c.id)&&!names.has(c.id),'Invalid or repeated case ID')
    names.add(c.id)
    ensure(nonempty(c.path) && c.path.startsWith('/') && !c.path.startsWith('//') &&
      new URL(c.path,recipe.origin).origin===recipe.origin,'Invalid case path')
    for (const x of [c.width,c.height]) ensure(Number.isInteger(x)&&x>=240&&x<=4096,'Invalid viewport')
    ensure(['light','dark'].includes(c.theme??'light') && typeof(c.touch??false)==='boolean' &&
      ['reduce','no-preference'].includes(c.motion??'reduce') && nonempty(c.locale??'en-US'),'Invalid context')
    ensure(nonempty(c.ready),'Set ready to a visible CSS selector for the intended page')
    ensure(Array.isArray(c.steps??[])&&(c.steps??[]).length<=60,'Too many steps')
    const states=new Set()
    for (const s of c.steps??[]) {
      keys(s,['do','selector','role','name','value','state'])
      ensure(['click','fill','press','visible','hidden','focused','text','value','capture'].includes(s.do),'Unknown step')
      if(s.do==='capture') {
        ensure(safe(s.state)&&!states.has(s.state)&&s.state!=='final','Invalid or repeated state')
        states.add(s.state)
      } else if(s.do!=='press'){
        ensure(Boolean(nonempty(s.selector))!==Boolean(nonempty(s.role)),'Use one selector or role')
      } else ensure(!s.selector&&!s.role,'press operates on current keyboard focus')
      if(['fill','press','text','value'].includes(s.do)) ensure(typeof s.value==='string','Step needs a value')
    }
  }
}

function inspect() {
  const view=document.documentElement.clientWidth
  const candidates=[], problems=[]
  const all=document.querySelectorAll('body *')
  const names=new Set()
  const css=(el)=>getComputedStyle(el)
  for(const el of all){
    const r=el.getBoundingClientRect()
    if(!r.width||!r.height||el.closest('[hidden],[inert],[aria-hidden=true]')||
        ['SCRIPT','STYLE','LINK','META'].includes(el.tagName)) continue
    const style=css(el)
    if(style.visibility!=='visible'||style.opacity==='0') continue
    const tag=el.tagName.toLowerCase()
    const hint=tag+(el.id?'#'+el.id:'')+(el.hasAttribute('role')?'[role='+el.getAttribute('role')+']':'')
    const reasons=[]
    if(r.left < -1 || r.right>view+1) reasons.push('outside-horizontal-viewport')
    if(el.clientWidth && el.scrollWidth>el.clientWidth+1 && ['hidden','clip'].includes(style.overflowX))
      reasons.push('possible-clipped-content')
    if(el.matches('button, input:not([type=hidden]), select, textarea, [role=button], [role=checkbox], [role=switch]') &&
      (r.width<24 || r.height<24)) reasons.push('inspect-hit-area-and-spacing')
    if(reasons.length && candidates.length<40)
      candidates.push({element:hint,x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),reasons})
    if(el.matches('body > *,button,input,h1,h2,h3,p,label')) names.add(style.fontFamily)
  }
  const scrollWidth=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)
  if(scrollWidth>view+1) problems.push('document-horizontal-overflow')
  const active=document.activeElement
  if(active && ![document.body,document.documentElement].includes(active)){
    const r=active.getBoundingClientRect()
    const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    if(!top || !(top===active||active.contains(top))) candidates.push({element:active.tagName,reasons:['inspect-focus-obstruction']})
  }
  return {view,scrollWidth,lang:document.documentElement.lang,fonts:[...names],problems,candidates}
}

async function step(page,s) {
  if(s.do==='press') return page.keyboard.press(s.value)
  const loc=s.selector?page.locator(s.selector):page.getByRole(s.role,{name:s.name,exact:true})
  switch(s.do) {
    case 'click': return loc.click()
    case 'fill': return loc.fill(s.value)
    case 'visible': case 'hidden': return loc.waitFor({state:s.do})
    case 'focused': case 'text': case 'value':
      await loc.waitFor({state:'visible'})
      return page.waitForFunction(({el,kind,value})=>{
        if(kind==='focused') return document.activeElement===el
        if(kind==='value') return el.value===value
        return (el.innerText??el.textContent).trim()===value
      },{el:await loc.elementHandle(),kind:s.do,value:s.value})
  }
}

export async function capture(recipe,output) {
  validate(recipe)
  const folder=resolve(output)
  mkdirSync(folder,{mode:0o700}) // refuse existing output, including approved baselines
  const report={version:1,platform:process.platform,arch:process.arch,
    recipe:createHash('sha256').update(JSON.stringify(recipe)).digest('hex'),
    frames:[],errors:[],blockedOrigins:[],browser:null}
  const allowed=new Set([recipe.origin,...(recipe.origins??[])])
  let browser
  try {
    const launched=await launchRenderer()
    browser=launched.browser
    report.renderer=launched.name
    report.browser=browser.version()
    for(const c of recipe.cases){
      const context=await browser.newContext({viewport:{width:c.width,height:c.height},
        hasTouch:c.touch??false,colorScheme:c.theme??'light',locale:c.locale??'en-US',
        reducedMotion:c.motion??'reduce',serviceWorkers:'block',acceptDownloads:false,deviceScaleFactor:1})
      const page=await context.newPage()
      page.setDefaultTimeout(5500)
      let at='navigation'
      const blocked = new Set()
      const errors=[]
      try {
        await context.route('**/*',async route=>{
          const url=new URL(route.request().url())
          if(allowed.has(url.origin) || ['data:','blob:'].includes(url.protocol)) return route.continue()
          blocked.add(url.origin)
          await route.abort()
        })
        await context.routeWebSocket('**/*', ws=>{
          const u=new URL(ws.url())
          u.protocol=u.protocol==='wss:'?'https:':'http:'
          if(allowed.has(u.origin)) ws.connectToServer()
          else {blocked.add(u.origin);void ws.close()}
        })
        page.on('pageerror',()=>errors.push('uncaught-page-error'))
        const response=await page.goto(new URL(c.path,recipe.origin).href,{waitUntil:'domcontentloaded',timeout:15000})
        ensure(response?.ok() && new URL(page.url()).origin===recipe.origin,'Wrong target or failed navigation')
        at='ready'
        await page.locator(c.ready).waitFor({state:'visible'})
        async function frame(state){
          ensure(new URL(page.url()).origin===recipe.origin,'Unexpected origin')
          await page.evaluate(async()=>{
            await document.fonts.ready
            await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
          })
          const layout=await page.evaluate(inspect)
          const file=c.id+'.'+state+'.png'
          const image=await page.screenshot({animations:'disabled',caret:'hide',scale:'css',timeout:10000})
          writeFileSync(join(folder,file),image,{flag:'wx',mode:0o600})
          if(!await page.evaluate(()=>Boolean(window.axe?.run))) await page.evaluate(axe)
          const scan=await page.evaluate(async()=>{
            const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
            const pack=x=>({id:x.id,impact:x.impact,count:x.nodes.length,targets:x.nodes.slice(0,6).map(n=>n.target),help:x.helpUrl})
            return {violations:result.violations.map(pack),manual:result.incomplete.map(pack)}
          })
          report.frames.push({id:c.id,state,file,width:c.width,height:c.height,
            theme:c.theme??'light',locale:c.locale??'en-US',touch:c.touch??false,motion:c.motion??'reduce',layout,scan})
        }
        for(const [i,s] of (c.steps??[]).entries()){
          at='step '+(i+1)+' '+s.do
          if(s.do==='capture') await frame(s.state)
          else await step(page,s)
        }
        at='final'
        await frame('final')
      } catch(e) {
        report.errors.push({id:c.id,at,problem:e.name==='TimeoutError'?'timeout':'execution error'})
      } finally {
        if(errors.length) report.errors.push({id:c.id,problem:'uncaught-page-error',count:errors.length})
        report.blockedOrigins.push(...blocked)
        await context.close()
      }
    }
  } finally {
    await browser?.close()
    report.ok=Boolean(report.browser && report.frames.length && !report.errors.length &&
      !report.blockedOrigins.length && report.frames.every(f=>!f.layout.problems.length&&!f.scan.violations.length))
    writeFileSync(join(folder,'report.json'),pairs(report),{flag:'wx',mode:0o600})
  }
  return report
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [recipe,folder]=process.argv.slice(2)
    ensure(recipe&&folder,'Usage: node capture.mjs recipe.json NEW_FOLDER')
    const r=await capture(JSON.parse(readFileSync(recipe,'utf8')),folder)
    console.log(pairs({report:join(folder,'report.json'),frames:r.frames.length,errors:r.errors,
      violations:r.frames.reduce((n,f)=>n+f.scan.violations.length,0),
      overflow:r.frames.filter(f=>f.layout.problems.length).map(f=>f.file),blocked:r.blockedOrigins.length}))
    process.exitCode=r.errors.length||r.blockedOrigins.length?2:r.ok?0:1
  } catch(e) {console.error(e.message.split('\n')[0]);process.exitCode=2}
}
