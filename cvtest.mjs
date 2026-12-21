import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4310,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[{company:'شركة السويس للأسمنت', role:'مهندس إنتاج', years:'3'},{company:'مصنع بلاستيك', role:'مشرف خط', years:'2'}], certs:'دورة PLC، دورة سلامة وصحة مهنية', done:true })); } catch(e){} });
await p.goto('http://127.0.0.1:4310/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2600));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/القائمة/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,600));
const opened = await p.evaluate(() => { const el=[...document.querySelectorAll('button, a')].find(b=>/^سيرتي/.test(b.textContent.trim())); if(el){el.click(); return true;} return false; });
await new Promise(r=>setTimeout(r,1200));
const info = await p.evaluate(() => ({ opened: true, hasSheet: !!document.querySelector('.cv-sheet'),
  toolbar: [...document.querySelectorAll('.cv-toolbar *')].map(e=>e.textContent.trim()), lines: document.querySelector('.cv-sheet')?.innerText.slice(0,200) }));
await p.screenshot({ path: '/downloads/rezq/DA-390-cv.png' });
// PDF
await p.pdf({ path: '/downloads/rezq/cv-print.pdf', format: 'A4', printBackground: true });
const pdfSize = fs.statSync('/downloads/rezq/cv-print.pdf').size;
// صفحة الطباعة: نخفي الشاشة ونشوف @media print عن طريق emulateMediaType
await p.emulateMediaType('print');
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path: '/downloads/rezq/DB-390-cv-print.png' });
await p.emulateMediaType('screen');
await b.close(); srv.close();
console.log(JSON.stringify({opened, info, pdfSize, errors}, null, 1));
