import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4299,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4299/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
const out={};
out.firstScreen = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent, hasSkip: [...document.querySelectorAll('button')].some(b=>/من غير تسجيل/.test(b.textContent)) }));
await p.screenshot({ path: '/downloads/rezq/AH-390-register.png' });
// نتخطى التسجيل
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/من غير تسجيل/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1500));
const cards = await p.evaluate(() => [...document.querySelectorAll('.avail-card')].map(c=>({n:c.querySelector('.avail-name').textContent.trim(), c:Number(c.querySelector('.avail-count').textContent)})));
out.cards = cards;
out.catSum = cards.slice(0, cards.findIndex(c=>/السويس|السخنة|الأدبية/.test(c.n))).reduce((a,c)=>a+c.c,0);
// نضغط مجال «هندسة»
const eng = cards.find(c=>c.n==='هندسة');
await p.evaluate(() => { const el=[...document.querySelectorAll('.avail-card')].find(c=>/^هندسة/.test(c.textContent)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1500));
out.afterCategory = await p.evaluate(() => ({ shown:(document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
  areaFilter: [...document.querySelectorAll('.sj-frow')].filter(r=>/السويس|السخنة/.test(r.textContent) && r.getAttribute('aria-checked')==='true').map(r=>r.textContent.trim()) }));
await p.screenshot({ path: '/downloads/rezq/AI-390-category-filtered.png' });
out.engChip = eng;
// نرجع الرئيسية ونضغط منطقة «السويس»
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الرئيسية/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(() => { const el=[...document.querySelectorAll('.avail-card')].find(c=>/^السويس/.test(c.textContent)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1500));
out.afterArea = await p.evaluate(() => ({ shown:(document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
  catFilter: [...document.querySelectorAll('.sj-frow')].filter(r=>r.getAttribute('aria-checked')==='true').map(r=>r.textContent.trim()) }));
await p.screenshot({ path: '/downloads/rezq/AJ-390-area-filtered.png' });
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
