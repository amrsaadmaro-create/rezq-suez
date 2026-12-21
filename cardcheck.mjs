import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4294,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
  await p.goto('http://127.0.0.1:4294/', { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,2500));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  // صفحة الوظايف
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,900));
  out[tag] = await p.evaluate(() => {
    const eduRows=[...document.querySelectorAll('.sj-frow')].map(r=>r.textContent.trim().replace(/\s+/g,' ')).filter(t=>/مؤهل|غير محدد|بدون/.test(t));
    const clipped=[...document.querySelectorAll('.sj-card *')].filter(el=>{
      const cs=getComputedStyle(el);
      return (cs.textOverflow==='ellipsis' && el.scrollWidth > el.clientWidth+1) || (cs.webkitLineClamp && cs.webkitLineClamp!=='none');
    }).map(el=>({cls:el.className, txt:(el.textContent||'').trim().slice(0,40)})).slice(0,6);
    const salaries=[...document.querySelectorAll('.sj-card .sj-salary')].slice(0,4).map(el=>({t:el.textContent.trim(), clipped: el.scrollWidth > el.clientWidth+1}));
    return { eduRows, clipped, salaries };
  });
  await p.screenshot({ path: `/downloads/rezq/Y-${tag}-jobs-cards.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
