import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};
const srv=http.createServer((req,res)=>{ let f=path.join(root, decodeURIComponent(req.url.split('?')[0])); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4251,r));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('http://localhost:4251/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,6500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,900));
// وظيفة بلينك
await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); });
await new Promise(r=>setTimeout(r,900));
const info1 = await p.evaluate(()=>{
  window.scrollTo(0, document.body.scrollHeight);
  const nav=document.querySelector('.bn-bar, .bottom-nav, nav') || document.querySelector('.bn')?.closest('div');
  const navRect = nav?nav.getBoundingClientRect():null;
  const groups=[...document.querySelectorAll('.file-group')];
  const last=groups[groups.length-1];
  return { navTop: navRect? Math.round(navRect.top):null, lastBottom: last? Math.round(last.getBoundingClientRect().bottom):null, sourceLink: !!document.querySelector('.sj-source-link'), href: (document.querySelector('.sj-source-link')||{}).href||'' };
});
console.log('WITH_LINK', JSON.stringify(info1));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/rezq/Q1-jobpage-bottom.png'});
console.log('DONE');
await b.close(); srv.close(); process.exit(0);
