import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await new Promise(r=>setTimeout(r,800));
const info = await p.evaluate(() => {
  const t = document.body.innerText;
  return { applyWords: ['قدّم على الوظيفة','قدّم من التطبيق','انسخ الرسالة','السيرة ناقصة','قدّمت خلاص'].filter(w=>t.includes(w)),
    nav: [...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent),
    groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent),
    ver: document.querySelector('.made-ver')?.textContent,
    chip: document.querySelector('.sj-source-link')?.textContent,
    total: (t.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1] };
});
await p.evaluate(() => window.scrollTo(0,0));
await p.screenshot({ path: '/downloads/rezq/Q1-live-390-job-no-apply.png' });
await b.close();
console.log(JSON.stringify({info, errors}, null, 1));
