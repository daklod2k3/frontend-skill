// Exact pixel comparison. Reports changes for review, never approves them.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { review } from './review.mjs'
import { PNG } from 'pngjs'

export function diff(a,b){
  const {width,height}=a
  if(width!==b.width || height!==b.height) throw new Error('Mismatched image dimensions')
  const out=new PNG({width,height})
  let count=0,left=width,top=height,right=-1,bottom=-1
  for(let p=0;p<width*height;p++){
    const i=p*4
    const same=[0,1,2,3].every(j=>a.data[i+j]===b.data[i+j])
    if(!same){
      count++
      const x=p%width,y=Math.floor(p/width)
      left=Math.min(left,x);right=Math.max(right,x)
      top=Math.min(top,y);bottom=Math.max(bottom,y)
      out.data[i]=220;out.data[i+1]=0;out.data[i+2]=90
    } else {
      const gray=184+Math.round((a.data[i]+a.data[i+1]+a.data[i+2])/12)
      out.data[i]=out.data[i+1]=out.data[i+2]=gray
    }
    out.data[i+3]=255
  }
  return {image:out,changed:count,total:width*height,box:count?{left,top,right,bottom}:null}
}

export function compare(before,after,folder){
  const load=dir=>JSON.parse(readFileSync(join(dir,'report.json'),'utf8'))
  const a=load(before),b=load(after)
  for(const r of [a,b]){
    if(!r.frames?.length || r.errors?.length || r.blockedOrigins?.length || !r.browser || !r.recipe)
      throw new Error('Only compare complete, unblocked captures')
  }
  if(['recipe','renderer','browser','platform','arch','version'].some(k=>a[k]!==b[k]) || a.frames.length!==b.frames.length)
    throw new Error('Use the same recipe, renderer and environment')
  mkdirSync(folder,{mode:0o700})
  const visual=[]
  const frames=a.frames.map(({file},i)=>{
    if(!/^[\w-]+\.[\w-]+\.png$/.test(file) || file!==b.frames[i].file) throw new Error('Invalid frame pair')
    const pngs=[before,after].map(dir=>readFileSync(join(dir,file)))
    const {image,...stats}=diff(...pngs.map(buf=>PNG.sync.read(buf)))
    if(stats.changed){
      pngs.push(PNG.sync.write(image))
      writeFileSync(join(folder,file),pngs[2],{mode:0o600,flag:'wx'})
    }
    visual.push({file,...stats,pngs})
    return {file,...stats}
  })
  writeFileSync(join(folder,'review.html'),review(a,b,visual),{mode:0o600,flag:'wx'})
  const result={frames,changedFrames:frames.filter(f=>f.changed).length}
  writeFileSync(join(folder,'changes.json'),JSON.stringify(result,null,2),{mode:0o600,flag:'wx'})
  return result
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv.length!==5) throw new Error('Usage: node compare.mjs BEFORE AFTER NEW_FOLDER')
    const result=compare(...process.argv.slice(2))
    console.log(JSON.stringify(result,null,2))
    process.exitCode=result.changedFrames?1:0
  }catch(e){console.error(e.message);process.exitCode=2}
}
