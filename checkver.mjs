import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]);
  if (u === '/build.json') { res.writeHead(200,{'content-type':'application/json'}); res.end(JSON.stringify({build:'9999999999999'})); return; }
  let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html');
  res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res);
});
await new Promise(r=>srv.listen(4271,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://127.0.0.1:4271/#/job/emp-RZ-1221-173', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1500));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,900));
const info = await p.evaluate(() => {
  const ver = document.querySelector('.made-ver');
  const bar = document.querySelector('.new-build-bar');
  const br = bar ? bar.getBoundingClientRect() : null;
  const nav = document.querySelector('.bottom-nav').getBoundingClientRect();
  return { ver: ver ? ver.textContent : null, barShown: !!bar, barText: bar ? bar.textContent.trim() : null,
    barBottom: br ? Math.round(br.bottom) : null, navTop: Math.round(nav.top),
    barClearsNav: br ? Math.round(br.bottom) <= Math.round(nav.top) : null,
    sheetBtn: [...document.querySelectorAll('a')].filter(a=>/docs\.google|spreadsheets/.test(a.getAttribute('href')||'')).length,
    sourceRow: !!document.querySelector('.sj-source-link'),
    buttons: [...document.querySelectorAll('button, a')].map(x=>x.textContent.trim()).filter(t=>/افتح|شيت|الشيت|الإعلان/.test(t)).slice(0,6) };
});
await p.screenshot({ path: '/downloads/rezq/G1-local-390-newbuild.png' });
await b.close(); srv.close();
console.log(JSON.stringify(info, null, 1));
