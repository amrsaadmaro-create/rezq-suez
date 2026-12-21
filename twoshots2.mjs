import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const out = {};
for (const [ref, file] of [['emp-RZ-1221-09','H1-live-390-job-with-link.png'],['emp-RZ-1221-173','H2-live-390-job-no-link.png'],['emp-RZ-1221-144','H3-live-390-job-no-link2.png']]) {
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/' + ref, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,1600));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  await new Promise(r=>setTimeout(r,400));
  out[ref] = await p.evaluate(() => ({
    notFound: /مش موجودة/.test(document.body.textContent.slice(0,600)),
    chip: [...document.querySelectorAll('.sj-source-link')].map(a=>a.textContent.trim()),
    title: document.querySelector('.file-text')?.textContent?.trim().slice(0,40),
    sheetLinks: [...document.querySelectorAll('a')].filter(a=>/docs\.google|spreadsheets/.test(a.getAttribute('href')||'')).length,
    ver: document.querySelector('.made-ver')?.textContent,
    applyBlock: /قدّم على الوظيفة|قدّم من التطبيق/.test(document.body.textContent),
  }));
  await p.screenshot({ path: '/downloads/rezq/' + file });
}
await b.close();
console.log(JSON.stringify(out, null, 1));
