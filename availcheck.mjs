import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4297,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
// أ) أول زيارة من غير تسجيل
let p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4297/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
out.firstVisit = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent,
  fields: [...document.querySelectorAll('.sj-label, .file-field-label, label')].map(e=>e.textContent.trim()).slice(0,10),
  hasSkip: [...document.querySelectorAll('button')].some(b=>/من غير تسجيل/.test(b.textContent)) }));
await p.screenshot({ path: '/downloads/rezq/AF-390-register-empty.png', fullPage: false });
// ب) تخطي → القايمة من غير شارات
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/من غير تسجيل/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1200));
out.skipped = await p.evaluate(() => ({ badges: document.querySelectorAll('.sj-fit-badge').length, total: (document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1],
  avail: [...document.querySelectorAll('.avail-card')].slice(0,6).map(c=>c.textContent.trim()) }));
// ج) الأرقام
out.numbers = await p.evaluate(() => {
  const read = () => [...document.querySelectorAll('.avail-card')].map(c=>({n:c.querySelector('.avail-name').textContent.trim(), c:Number(c.querySelector('.avail-count').textContent)}));
  const areas = read();
  const catTab = [...document.querySelectorAll('.avail-tab')].find(t=>/بالمجالات/.test(t.textContent));
  if (catTab) catTab.click();
  return { areas };
});
await new Promise(r=>setTimeout(r,500));
out.numbers.cats = await p.evaluate(() => [...document.querySelectorAll('.avail-card')].map(c=>({n:c.querySelector('.avail-name').textContent.trim(), c:Number(c.querySelector('.avail-count').textContent)})));
await p.screenshot({ path: '/downloads/rezq/AG-390-available.png' });
await p.close();
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
