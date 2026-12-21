import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4263,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out = {};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  for (const [name, route] of [['jobs','/'],['job','/job/emp-RZ-1221-09'],['profile','/register'],['cv','/cv'],['apps','/follow'],['seekers','/seekers'],['employer','/employer']]) {
    await p.goto('http://127.0.0.1:4263/#' + route, { waitUntil: 'networkidle2' });
    await new Promise(r=>setTimeout(r,800));
    for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
    await new Promise(r=>setTimeout(r,400));
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await new Promise(r=>setTimeout(r,500));
    out[`${tag}-${name}`] = await p.evaluate(() => {
      const nav = document.querySelector('.bottom-nav');
      const nr = nav.getBoundingClientRect();
      let maxBottom = 0, who = '';
      document.querySelectorAll('#root *').forEach(el => {
        if (el === nav || nav.contains(el) || el.contains(nav)) return;
        const cs = getComputedStyle(el);
        if (cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed') return;
        const r = el.getBoundingClientRect();
        if (r.height < 2 || r.width < 2) return;
        if (r.bottom > maxBottom) { maxBottom = r.bottom; who = (typeof el.className==='string'?'.'+el.className.split(' ')[0]:el.tagName); }
      });
      const ft = document.querySelector('.ft-bar');
      const fr = ft ? ft.getBoundingClientRect() : null;
      return { navFlush: Math.round(nr.bottom) === window.innerHeight, navW: Math.round(nr.width),
        lastBottom: Math.round(maxBottom), who, clearance: Math.round(nr.top - maxBottom),
        ftBar: fr ? { top: Math.round(fr.top), bottom: Math.round(fr.bottom), clearsNav: Math.round(fr.bottom) <= Math.round(nr.top) } : null,
        google: [...document.querySelectorAll('a')].filter(a=>/docs\.google\.com/.test(a.getAttribute('href')||'')).length };
    });
    await p.screenshot({ path: `/downloads/rezq/Z2-${tag}-${name}.png` });
  }
  await p.close();
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
