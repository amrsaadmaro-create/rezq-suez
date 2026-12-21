import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const out={};
// صفحة وظيفة من غير نص تقديم حقيقي
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,800));
out.noApplyText = await p.evaluate(() => ({
  applyRow: [...document.querySelectorAll('.file-row')].map(r=>r.textContent.trim()).find(t=>/طريقة التقديم/.test(t)) || null,
  status: document.querySelector('.sj-status, .sj-tag')?.textContent?.trim() || null,
  ver: document.querySelector('.made-ver')?.textContent,
  groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
  nav: [...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent),
}));
await p.evaluate(() => window.scrollTo(0,0));
await p.screenshot({ path: '/downloads/rezq/T1-live-390-job-final.png' });
await p.evaluate(() => window.scrollTo(0, 560));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path: '/downloads/rezq/T2-live-390-job-final-mid.png' });
// وظيفة فيها نص تقديم حقيقي
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-01', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2000));
out.withApplyText = await p.evaluate(() => ({
  applyRow: [...document.querySelectorAll('.file-row')].map(r=>r.textContent.trim()).find(t=>/طريقة التقديم/.test(t)) || null,
  ver: document.querySelector('.made-ver')?.textContent,
}));
out.errors = errors;
await b.close();
console.log(JSON.stringify(out, null, 1));
