import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4301,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); } catch(e){} });
await p.goto('http://127.0.0.1:4301/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2500));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الرئيسية/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1800));
const before = await p.evaluate(() => ({ cards: document.querySelectorAll('.avail-card').length, heading: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent) }));
await p.evaluate(() => { const el=[...document.querySelectorAll('.avail-card')].find(c=>/^السويس/.test(c.textContent)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1800));
const after = await p.evaluate(() => ({ shown:(document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
  active:[...document.querySelectorAll('.sj-frow[aria-checked="true"]')].map(r=>r.textContent.trim().replace(/\s+/g,' ')),
  head: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
  snippet: document.body.innerText.replace(/\s+/g,' ').slice(0,300) }));
await p.screenshot({ path: '/downloads/rezq/AL-390-area-only.png' });
await b.close(); srv.close();
console.log(JSON.stringify({before, after, errors}, null, 1));
