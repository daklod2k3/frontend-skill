// Self-contained, local-only visual evidence for a matched pair.
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function findings(frame) {
  const layout=frame.layout
  const issues=frame.scan.violations.map(x=>escape(x.id)+' ('+Number(x.count)+')')
  return [
    layout.scrollWidth>layout.view+1 ? 'Horizontal overflow of '+Number(layout.scrollWidth-layout.view)+' px' : 'No document overflow',
    issues.length ? 'axe findings · '+issues.join(', ') : 'No axe violations detected',
    layout.candidates.length+' layout flags · '+frame.scan.manual.length+' axe checks to review'
  ].map(s=>'<li>'+s+'</li>').join('')
}

export function review(before,after,frames) {
  const sections=frames.map(({file,changed,total,pngs},i)=>{
    const a=before.frames[i],b=after.frames[i]
    const card=(name,src,info)=>'<figure><figcaption>'+name+'</figcaption><img alt="'+escape(name+' '+file)+'" src="data:image/png;base64,'+src.toString('base64')+'"><ul>'+info+'</ul></figure>'
    const description='<li>'+changed.toLocaleString('en-US')+' of '+total.toLocaleString('en-US')+' pixels changed</li><li>Pink marks changed pixels.</li>'
    return '<section><h2>'+escape(a.id)+' <span> / '+escape(a.state)+'</span></h2><p>'+
      [a.width+' × '+a.height+' px',a.theme,a.locale].map(escape).join(' · ')+'</p><div class="row">'+
      card('Before',pngs[0],findings(a))+card('After',pngs[1],findings(b))+
      (changed?card('Difference',pngs[2],description):'')+'</div></section>'
  })
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>Frontend · Visual review</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f8f8f5;color:#172521;font:16px/1.5 system-ui,sans-serif}
main{max-width:1340px;margin:auto;padding:clamp(20px,4vw,58px)}
header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px}
header strong{letter-spacing:.16em;font-size:13px}h1{font:normal clamp(34px,5vw,66px)/1.05 Georgia,serif;margin:28px 0 16px;letter-spacing:-.04em}
p,span,ul{color:#4b5a54}p{max-width:68ch;margin:0}h2{margin:0 0 3px;font-size:24px;letter-spacing:-.03em;overflow-wrap:anywhere}
h2 span{font-weight:400}section{border-top:1px solid #b7bfb9;margin-top:38px;padding-top:24px}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:24px;margin:18px 0}
figure{min-width:0;margin:0}figcaption{font-weight:650;margin-bottom:10px}
img{display:block;max-width:100%;height:auto;outline:1px solid #cad0cb}
ul{list-style:none;font-size:14px;padding:0;margin:14px 0 0}li{margin:4px 0}
footer{color:#4b5a54;border-top:1px solid #b7bfb9;padding-top:18px;font-size:14px}
</style></head>
<body><main><header><strong>FRONTEND / REVIEW</strong><span>${escape(before.renderer ?? 'Legacy capture')} ${escape(before.browser)} · ${escape(before.platform)}</span></header>
<h1>Visual comparison</h1><p>${frames.filter(s=>s.changed).length} of ${frames.length} views changed. Check the differences against the intended design. A pixel change alone cannot establish a regression.</p>
${sections.join('')}
<footer>Local browser captures · Automated findings need human review. This report may contain private screenshots.</footer>
</main></body></html>`
}
