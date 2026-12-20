import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:800, isMobile:true, deviceScaleFactor:2 });
await p.goto('http://localhost:4184/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const x=document.querySelector('.on-close'); if(x) x.click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.bottom-nav .bn')].find(n=>n.textContent.includes('تقديماتي')); b.click(); });
await new Promise(r=>setTimeout(r,700));
const info = await p.evaluate(()=>{
  const el = document.elementFromPoint(180, 165);
  const chain = [];
  let n = document.querySelector('.ft-title');
  while (n && n !== document.documentElement) { const cs = getComputedStyle(n); chain.push({cls: n.className||n.tagName, ov: cs.overflow, pos: cs.position, z: cs.zIndex, tf: cs.transform, clip: cs.clipPath}); n = n.parentElement; }
  return { topEl: el ? (el.className||el.tagName) : null, chain };
});
console.log(JSON.stringify(info,null,1));
// جرّب زقّ المحتوى لتحت
await p.addStyleTag({ content: '.sj-hero{margin-bottom:22px!important} .ft-head{padding-top:10px!important}' });
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/tmp/diag-fix.png' });
await b.close();
