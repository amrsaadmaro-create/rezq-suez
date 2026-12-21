import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4293,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.goto('http://127.0.0.1:4293/', { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,2500));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  // نروح لتاب «مناسب ليك»
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,800));
  out[tag+'Setup'] = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent,
    hasSave: [...document.querySelectorAll('button')].some(b=>/اعرض المناسب/.test(b.textContent)),
    chips: document.querySelectorAll('.hchip').length }));
  await p.screenshot({ path: `/downloads/rezq/U-${tag}-fit-setup.png` });
  // نختار شهادة ومجالين ونحفظ
  await p.evaluate(() => {
    const btns=[...document.querySelectorAll('button')];
    const edu = btns.find(b=>/^مؤهل عالي$/.test(b.textContent.trim()));
    if (edu) edu.click();
  });
  await new Promise(r=>setTimeout(r,300));
  await p.evaluate(() => {
    const btns=[...document.querySelectorAll('.hchip')];
    const eng = btns.find(b=>/هندسة/.test(b.textContent));
    const prod = btns.find(b=>/إنتاج وتشغيل/.test(b.textContent));
    if (eng) eng.click(); if (prod) prod.click();
    const input = document.querySelector('input[type="text"], input:not([type])');
    if (input) { input.value='5'; input.dispatchEvent(new Event('input',{bubbles:true})); }
  });
  await new Promise(r=>setTimeout(r,500));
  await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/اعرض المناسب/.test(x.textContent)); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,900));
  out[tag+'List'] = await p.evaluate(() => ({
    groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
    cards: document.querySelectorAll('.sj-card').length,
    reasons: [...document.querySelectorAll('.fit-reason')].slice(0,4).map(e=>e.textContent.trim()),
  }));
  await p.screenshot({ path: `/downloads/rezq/V-${tag}-fit-list.png` });
  out[tag+'Errors'] = errors;
  await p.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
