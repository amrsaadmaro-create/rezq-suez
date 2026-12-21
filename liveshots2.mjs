import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
  await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,3200));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  // بعد الحفظ: مناسب ليك
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,1300));
  out[tag+'Fit'] = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent,
    count: (document.body.innerText.match(/(\d+) وظيفة مناسبة ليك/)||['',''])[1], cards: document.querySelectorAll('.sj-card').length }));
  await p.screenshot({ path: `/downloads/rezq/CA-${tag}-after-save.png` });
  // الشارات
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,1200));
  out[tag+'Badges'] = await p.evaluate(() => ({ badges: document.querySelectorAll('.sj-fit-badge').length, cards: document.querySelectorAll('.sj-card').length }));
  await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظائف/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
  await new Promise(r=>setTimeout(r,600));
  await p.screenshot({ path: `/downloads/rezq/CB-${tag}-badges.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
