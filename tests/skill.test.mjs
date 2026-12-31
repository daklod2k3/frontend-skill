import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,symlinkSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {launchRenderer,selectRenderer,MissingRenderer} from '../scripts/renderer.mjs'
import {PNG} from 'pngjs'
import {discover} from '../scripts/discover.mjs'
import {capture,validate} from '../scripts/capture.mjs'
import {compare,diff} from '../scripts/compare.mjs'

function scratch(t){
  const dir=mkdtempSync(join(tmpdir(),'frontend-skill-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
const local='http://127.0.0.1:3087'
const base={id:'mobile',width:320,height:700,path:'/',ready:'h1',touch:true}
const recipe=(one=base)=>({origin:local,cases:[one]})
test('finds components and tokens without executing project scripts or following links',t=>{
  const d=scratch(t)
  mkdirSync(join(d,'shared'))
  writeFileSync(join(d,'shared/field.tsx'),'export function NameField(){}')
  writeFileSync(join(d,'theme.css'),':root { --accent: black }')
  writeFileSync(join(d,'package.json'),'{"dependencies":{"react":"18"},"scripts":{"build":"exit 1"}}')
  writeFileSync(join(d,'components.json'),'{"style":"vega","iconLibrary":"lucide"}')
  symlinkSync(d,join(d,'loop'))
  const r=discover(d)
  assert.deepEqual(r.components[0].exports,['NameField'])
  assert.deepEqual(r.packages[0].scripts,['build'])
  assert.equal(r.tokens[0].examples[0],'--accent')
  assert.equal(r.libraries[0].icons,'lucide')
  assert.equal(r.filesSeen,5)
})
test('recipe rejects remote URLs, ambiguous actions and duplicate output names',()=>{
  assert.doesNotThrow(()=>validate(recipe()))
  for(const example of [
    {...recipe(),origin:'https://example.org'},recipe({...base,path:'//example.org'}),
    recipe({...base,path:'/\\example.org'}),recipe({...base,id:'../unsafe'}),recipe({...base,width:10}),
    {...recipe(),cases:[base,base]},recipe({...base,steps:[{do:'execute'}]}),
    recipe({...base,steps:[{do:'click',role:'button',selector:'button'}]})
  ]) assert.throws(()=>validate(example))
})
test('optional capture selects installed engines and honors overrides without switching browsers',()=>{
  for(const name of ['chromium','firefox','webkit']){
    const selected=selectRenderer({FRONTEND_BROWSER:name},()=>false)
    assert.equal(selected.engine.name(),name)
    assert.equal(selectRenderer({},p=>p===selected.options.executablePath).name,name)
  }
  for(const channel of ['chrome','msedge'])
    assert.equal(selectRenderer({FRONTEND_BROWSER:channel}).options.channel,channel)
  assert.equal(selectRenderer({FRONTEND_CHROME:'/test/path'}).options.executablePath,'/test/path')
  assert.throws(()=>selectRenderer({},()=>false),/No Playwright engine/)
  assert.throws(()=>selectRenderer({FRONTEND_BROWSER:'iab'}),/host skill/)
  assert.throws(()=>selectRenderer({FRONTEND_BROWSER:'webkit',FRONTEND_CHROME:'a'}),/conflicts/)
})
test('pixel diff reports exact bounds and preserves both sources',()=>{
  const a=new PNG({width:4,height:4}),b=new PNG({width:4,height:4})
  a.data.fill(0); b.data.fill(0)
  assert.equal(diff(a,b).changed,0)
  b.data[4]=100;b.data[60]=100
  const result=diff(a,b)
  assert.equal(result.changed,2)
  assert.deepEqual(result.box,{top:0,left:1,right:3,bottom:3})
  assert.equal(a.data[4],0)
  assert.throws(()=>diff(a,new PNG({width:1,height:4})))
})
test('render, find defects, follow keyboard recovery, compare and protect baselines',async t=>{
  try {selectRenderer()} catch(error) {
    if(error instanceof MissingRenderer && !process.env.CI && !process.env.FRONTEND_BROWSER && !process.env.FRONTEND_DEMO_DIR)
      return t.skip(error.message)
    throw error
  }
  const tmp=scratch(t)
  const good=readFileSync(new URL('fixture.html',import.meta.url),'utf8')
  const bad=good.replace('for="guest"','').replace('input {color','input {min-width:420px;color')
  let html=bad
  const server=createServer((req,res)=>{
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
    res.end(html)
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const origin='http://127.0.0.1:'+server.address().port
  const before=join(tmp,'before'),after=join(tmp,'after')
  const r={origin,cases:[base,{...base,id:'desktop',touch:false,width:1200,height:840,theme:'dark'}]}
  const old=await capture(r,before)
  assert.deepEqual(old.errors,[])
  assert.equal(old.ok,false)
  assert.ok(old.frames[0].layout.problems.includes('document-horizontal-overflow'))
  assert.ok(old.frames[0].scan.violations.some(v=>v.id==='label'))
  html=good
  const next=await capture(r,after)
  assert.equal(next.ok,true,JSON.stringify(next))
  await assert.rejects(()=>capture(r,before),/EEXIST/)
  assert.equal(compare(before,after,join(tmp,'changes')).changedFrames,2)
  const reportHtml=readFileSync(join(tmp,'changes/review.html'),'utf8')
  assert.equal(reportHtml.split('src="data:image/png;base64,').length,7)
  assert.ok(reportHtml.includes('Horizontal overflow of 122 px'))
  assert.ok(reportHtml.includes(next.renderer+' '+next.browser))
  const other=join(tmp,'other')
  mkdirSync(other)
  writeFileSync(join(other,'report.json'),JSON.stringify({...next,renderer:'different'}))
  assert.throws(()=>compare(after,other,join(tmp,'incompatible')),/same recipe/)
  const {browser}=await launchRenderer()
  try {
    const page=await browser.newPage()
    await page.goto(pathToFileURL(join(tmp,'changes/review.html')).href)
    for(const width of [320,1440]){
      await page.setViewportSize({width,height:800})
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      assert.ok(await page.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)))
    }
  } finally {await browser.close()}
  assert.equal(compare(after,after,join(tmp,'same')).changedFrames,0)
  const user={role:'textbox',name:'Your name'}
  const button={role:'button',name:'Reserve my spot'}
  const flow={origin,cases:[{...base,steps:[
    {do:'click',...button},{do:'focused',...user},{do:'capture',state:'invalid'},
    {do:'fill',...user,value:'Nguyễn Thị Hồng Nhung'},{do:'press',value:'Tab'},
    {do:'focused',...button},{do:'press',value:'Enter'},
    {do:'text',selector:'#notice',value:'Reservation preview ready.'},
    {do:'value',...user,value:'Nguyễn Thị Hồng Nhung'}
  ]}]}
  const journey=join(tmp,'flow')
  const actual=await capture(flow,journey)
  assert.equal(actual.ok,true,JSON.stringify(actual))
  assert.deepEqual(actual.frames.map(x=>x.state),['invalid','final'])
  assert.throws(()=>compare(before,journey,join(tmp,'mismatch')),/same recipe/)
  const invalid=await capture({origin,cases:[{...base,steps:[{do:'visible',selector:'[bad'}]}]},join(tmp,'broken'))
  assert.equal(invalid.ok,false)
  assert.equal(invalid.errors[0].at,'step 1 visible')
  if(process.env.FRONTEND_DEMO_DIR){
    const {cpSync}=await import('node:fs')
    cpSync(tmp,process.env.FRONTEND_DEMO_DIR,{recursive:true,force:false,errorOnExist:true})
  }
})
