import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
// ٣٩٠: تسجيل فاضي → بعد الحفظ → الشارات → الوظايف المتاحة
let p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3000));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
out.registerHeading = await p.evaluate(() => document.querySelector('.file-group-label')?.textContent);
await p.screenshot({ path: '/downloads/rezq/BA-390-register-empty.png' });
// املأ البيانات
await p.evaluate(() => {
  const inputs=[...document.querySelectorAll('input[type="text"], input:not([type])')];
  const set=(el,v)=>{ const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); };
  if (inputs[0]) set(inputs[0],'محمد احمد علي');
  if (inputs[1]) set(inputs[1],'01012345678');
});
await new Promise(r=>setTimeout(r,400));
await p.evaluate(() => { const btn=[...document.querySelectorAll('button')].find(x=>/^مؤهل عالي$/.test(x.textContent.trim())); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,300));
await p.evaluate(() => { const chips=[...document.querySelectorAll('.hchip')]; const e=chips.find(c=>/^هندسة/.test(c.textContent)); const i=chips.find(c=>/إنتاج وتشغيل/.test(c.textContent)); const a=chips.find(c=>/السخنة/.test(c.textContent)); if(e)e.click(); if(i)i.click(); if(a)a.click(); });
await new Promise(r=>setTimeout(r,400));
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/احفظ واعرض/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1400));
out.afterSave = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent, cards: document.querySelectorAll('.sj-card').length,
  count: (document.body.innerText.match(/(\d+) وظيفة مناسبة/)||['',''])[1] }));
await p.screenshot({ path: '/downloads/rezq/BB-390-after-save.png' });
// الشارات في القايمة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.badges = await p.evaluate(() => ({ badges: document.querySelectorAll('.sj-fit-badge').length, cards: document.querySelectorAll('.sj-card').length }));
await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظائف/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,600));
await p.screenshot({ path: '/downloads/rezq/BC-390-badges.png' });
// الوظايف المتاحة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الرئيسية/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1400));
await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظايف المتاحة/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,600));
await p.screenshot({ path: '/downloads/rezq/BD-390-available.png' });
out.available = await p.evaluate(() => {
  const cards=[...document.querySelectorAll('.avail-card')].map(c=>({n:c.querySelector('.avail-name').textContent.trim(), c:Number(c.querySelector('.avail-count').textContent)}));
  const areasStart = cards.findIndex(c=>/^(السويس|السخنة|الأدبية|عتاقة|الأربعين|مكان غير مذكور)$/.test(c.n));
  return { cats: cards.slice(0, areasStart), areas: cards.slice(areasStart) };
});
out.errors = errors;
await p.close();
await b.close();
console.log(JSON.stringify(out, null, 1));
