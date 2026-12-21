import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => { try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
const info = await p.evaluate(() => ({ cols: getComputedStyle(document.querySelector('.sj-list')).gridTemplateColumns.split(' ').length, cards: document.querySelectorAll('.sj-card').length,
  nav: [...document.querySelectorAll('.bottom-nav .bn-label')].map(e=>e.textContent) }));
await p.screenshot({ path: '/downloads/rezq/X3-live-1920-fit.png' });
await b.close();
console.log(JSON.stringify(info));
