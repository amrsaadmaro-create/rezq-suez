import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4296,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
await p.goto('http://127.0.0.1:4296/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2500));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
const out={};
// قايمة الوظايف: شارات
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,900));
out.list = await p.evaluate(() => ({ badges: document.querySelectorAll('.sj-fit-badge').length, cards: document.querySelectorAll('.sj-card').length,
  filterCount: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1) }));
await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظائف/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path: '/downloads/rezq/AD-390-jobs-badge.png' });
// فلتر المناسب
await p.evaluate(() => { const el=[...document.querySelectorAll('.sj-frow')].find(b=>/المناسب ليّا/.test(b.textContent)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,800));
out.filtered = await p.evaluate(() => ({ count: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1), badges: document.querySelectorAll('.sj-fit-badge').length }));
// مناسب ليك: العدد + فتح وظيفة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.fit = await p.evaluate(() => ({ cards: document.querySelectorAll('.sj-card').length }));
await p.evaluate(() => { const b=[...document.querySelectorAll('.sj-card .file-button')][0]; if(b) b.click(); });
await new Promise(r=>setTimeout(r,1200));
out.jobPage = await p.evaluate(() => ({ hash: window.location.hash, groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent).slice(0,4), hasApply: /قدّم على الوظيفة/.test(document.body.innerText) }));
await p.screenshot({ path: '/downloads/rezq/AE-390-job-from-fit.png' });
out.errors=errors;
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
