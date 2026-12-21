import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4262,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4262/#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,900));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,500));
const info = await p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const nr = nav.getBoundingClientRect();
  const vb = [...document.querySelectorAll('button')].find(x => /حدّث التحقق/.test(x.textContent));
  const r = vb ? vb.getBoundingClientRect() : null;
  return { navTop: Math.round(nr.top), verify: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), clear: Math.round(nr.top - r.bottom) } : 'not-found' };
});
await p.screenshot({ path: '/downloads/rezq/Z-390-job-top.png' });
await b.close(); srv.close();
console.log(JSON.stringify(info));
