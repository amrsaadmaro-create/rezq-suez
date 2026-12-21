import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/tmp/rezq-suez/dist';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{ const u=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html'); res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(4292,r));
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const out={};
const rawJobs = JSON.parse(fs.readFileSync('dist/jobs.json','utf8')); const jobs = Array.isArray(rawJobs) ? rawJobs : (rawJobs.jobs || []);
// واحدة فيها تليفون، واحدة فيها إيميل، وواحدة نصها «من التطبيق»
const pick = (fn) => jobs.find(fn);
const withPhone = pick(j => /01\d{9}/.test(String(j.phone||'')+String(j.contact||'')));
const withEmail = pick(j => !/01\d{9}/.test(String(j.phone||'')+String(j.contact||'')) && /@/.test(String(j.email||'')+String(j.contact||'')));
for (const [tag, job] of [['phone', withPhone], ['email', withEmail], ['source-only', jobs.find(j=>j.sourceUrl)]]) {
  if (!job) { out[tag]='not found'; continue; }
  await p.goto('http://127.0.0.1:4292/#/job/emp-' + job.ref, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,1200));
  out[tag] = await p.evaluate(() => {
    const rows = [...document.querySelectorAll('.file-row')].map(r=>r.textContent.trim().replace(/\s+/g,' ').slice(0,70));
    return { applyRow: rows.find(r=>/طريقة التقديم/.test(r)) || null, status: document.querySelector('.sj-status, .sj-tag')?.textContent?.trim() || null,
      chip: document.querySelector('.sj-source-link')?.textContent };
  });
}
// شاشات بياناتي وسيرتي
for (const [tag, route] of [['register','/register'],['cv','/cv']]) {
  await p.goto('http://127.0.0.1:4292/#' + route, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,900));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,250)); }
  await new Promise(r=>setTimeout(r,400));
  out[tag] = await p.evaluate(() => ({ applyWords: ['تقديم','قدّم','قدّمت'].filter(w=>document.body.innerText.includes(w)),
    text: document.body.innerText.replace(/\s+/g,' ').slice(0,240) }));
  await p.screenshot({ path: `/downloads/rezq/S-${tag}.png` });
}
await b.close(); srv.close();
console.log(JSON.stringify(out, null, 1));
