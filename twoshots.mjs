import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const base = 'https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random();
await p.goto(base + '#/', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,2000));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
// اجمع لينكات الوظايف من القايمة
const ids = await p.evaluate(() => [...document.querySelectorAll('a[href*="#/job/"]')].map(a=>a.getAttribute('href')).slice(0,24));
const found = { withChip: null, withoutChip: null };
for (const href of ids) {
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + href, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,900));
  const has = await p.evaluate(() => !!document.querySelector('.sj-source-link'));
  const valid = await p.evaluate(() => !/مش موجودة/.test(document.body.textContent.slice(0,400)));
  if (!valid) continue;
  if (has && !found.withChip) { found.withChip = href; await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({ path: '/downloads/rezq/H1-live-390-job-with-link.png' }); }
  if (!has && !found.withoutChip) { found.withoutChip = href; await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({ path: '/downloads/rezq/H2-live-390-job-no-link.png' }); }
  if (found.withChip && found.withoutChip) break;
}
const meta = await p.evaluate(() => ({ ver: document.querySelector('.made-ver')?.textContent }));
await b.close();
console.log(JSON.stringify({found, meta, scanned: ids.length}));
