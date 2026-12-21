import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4282,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.goto('http://127.0.0.1:4282/', { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,2500));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  await new Promise(r=>setTimeout(r,700));
  out[tag] = await p.evaluate(() => {
    const strip = document.querySelector('.chip-strip');
    const cs = getComputedStyle(strip);
    const chips = [...strip.querySelectorAll('.hchip')];
    const rects = chips.map(c => { const r = c.getBoundingClientRect(); return { t: c.textContent.trim().slice(0,24), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; });
    const rows = [...new Set(rects.map(r => r.top))];
    return { cols: cs.gridTemplateColumns.split(' ').length, overflowX: strip.scrollWidth > strip.clientWidth + 1,
      count: chips.length, rows: rows.length, perRow: rects.filter(r=>r.top===rows[0]).length,
      maxH: Math.max(...rects.map(r=>r.h)), first: rects[0], longChip: rects.find(r=>/لوجستيات/.test(r.t)) || null,
      minW: Math.min(...rects.map(r=>r.w)),
      clamped: chips.filter(c=>{const n=c.firstElementChild; return n.scrollHeight > n.clientHeight + 1;}).map(c=>c.textContent.trim().slice(0,26)) };
  });
  await p.evaluate(() => { const s=document.querySelector('.chip-strip'); s.scrollIntoView({block:'center'}); });
  await new Promise(r=>setTimeout(r,400));
  await p.screenshot({ path: `/downloads/rezq/M-${tag}-chips.png` });
  await p.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
