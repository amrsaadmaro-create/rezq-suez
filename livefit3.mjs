import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => {
  try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch (e) {}
});
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
const list = await p.evaluate(() => ({ groups:[...document.querySelectorAll('.file-group-label')].map(e=>e.textContent), cards: document.querySelectorAll('.sj-card').length,
  reasons: [...document.querySelectorAll('.fit-reason')].slice(0,5).map(e=>e.textContent.trim()) }));
await p.screenshot({ path: '/downloads/rezq/W3-live-390-fit-list.png' });
// صفحة الوظايف + الفلتر
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1000));
const clicked = await p.evaluate(() => { const el=[...document.querySelectorAll('button')].find(b=>/^المناسب ليّا$/.test(b.textContent.trim())); if(el){el.click(); return true;} return false; });
await new Promise(r=>setTimeout(r,1000));
const filtered = await p.evaluate(() => ({ count: (document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1), cards: document.querySelectorAll('.sj-card').length }));
await p.evaluate(() => { const el=[...document.querySelectorAll('.sj-count')][0]; if (el) el.scrollIntoView({block:'center'}); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path: '/downloads/rezq/W4-live-390-fit-filter.png' });
await b.close();
console.log(JSON.stringify({list, clicked, filtered, errors}, null, 1));
