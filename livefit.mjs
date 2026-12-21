import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3000));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
const out={};
out.home = await p.evaluate(() => ({ total:(document.body.innerText.match(/(\d+)\s*وظيفة متاحة/)||['',''])[1], ver: document.querySelector('.made-ver')?.textContent,
  nav:[...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent) }));
// تاب مناسب ليك
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,700));
await p.screenshot({ path: '/downloads/rezq/W1-live-390-fit-setup.png' });
out.setup = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent, chips: document.querySelectorAll('.hchip').length }));
// فلتر المناسب ليا في صفحة الوظايف
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,800));
const filter = await p.evaluate(() => {
  const rows=[...document.querySelectorAll('.sj-frow, .sj-fcard, button')].filter(b=>/المناسب ليّا/.test(b.textContent));
  if (rows.length) { rows[0].click(); return true; } return false;
});
await new Promise(r=>setTimeout(r,900));
out.filter = await p.evaluate(() => ({ clicked: true, count: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
  cards: document.querySelectorAll('.sj-card').length }));
await p.evaluate(() => window.scrollTo(0, 900));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({ path: '/downloads/rezq/W2-live-390-fit-filter.png' });
out.errors = errors;
await b.close();
console.log(JSON.stringify(out, null, 1));
