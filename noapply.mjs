import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4291,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[];
p.on('pageerror', e => errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4291/#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1800));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,600));
const info = await p.evaluate(() => {
  const t = document.body.innerText;
  return { applyWords: ['قدّم على الوظيفة','قدّم من التطبيق','انسخ الرسالة','السيرة ناقصة','قدّمت خلاص','خطوة 1 من 3','أوافق'].filter(w=>t.includes(w)),
    navItems: [...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent),
    groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
    docH: document.documentElement.scrollHeight };
});
await p.evaluate(() => window.scrollTo(0,0));
await p.screenshot({ path: '/downloads/rezq/P1-local-390-noapply.png' });
await p.evaluate(() => window.scrollTo(0, 700));
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path: '/downloads/rezq/P2-local-390-noapply-mid.png' });
await b.close(); srv.close();
console.log(JSON.stringify({info, errors}, null, 1));
