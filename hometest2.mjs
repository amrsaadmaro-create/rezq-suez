import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4331,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true })); localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.onboard.v1','1'); } catch(e){} });
  await p.goto('http://127.0.0.1:4331/', { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,2600));
  for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى|×|✕/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
  await new Promise(r=>setTimeout(r,900));
  out[tag+'Text'] = await p.evaluate(() => document.body.innerText.replace(/\s+/g,' ').slice(0,200));
  out[tag] = await p.evaluate(() => ({
    nav: [...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent),
    navCount: document.querySelectorAll('.bottom-nav .bn').length,
    menuBtn: !!document.querySelector('.menu-btn'),
    sections: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
    fitMini: document.querySelectorAll('.fit-mini').length,
    promos: [...document.querySelectorAll('.promo-title')].map(e=>e.textContent),
    cards: document.querySelectorAll('.sj-card').length,
    headSub: document.querySelector('.home-sub')?.textContent?.trim(),
  }));
  await p.screenshot({ path: `/downloads/rezq/GB-${tag}-home-new.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
