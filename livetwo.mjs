import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,3200));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  out[tag+'Home'] = await p.evaluate(() => ({ updateBtns: [...document.querySelectorAll('button')].filter(b=>/تحديث/.test(b.textContent.trim())).length, bar: !!document.querySelector('.update-bar'), ver: document.querySelector('.made-ver')?.textContent }));
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,1200));
  out[tag+'Fit'] = await p.evaluate(() => ({ cards: document.querySelectorAll('.sj-card').length,
    salaries: [...document.querySelectorAll('.sj-card .sj-salary')].slice(0,3).map(e=>e.textContent.trim()),
    clipped: [...document.querySelectorAll('.sj-card *')].filter(el=>{const cs=getComputedStyle(el); return (cs.textOverflow==='ellipsis' && el.scrollWidth>el.clientWidth+1);}).length,
    updateBtns: [...document.querySelectorAll('button')].filter(b=>/تحديث/.test(b.textContent.trim())).length }));
  await p.screenshot({ path: `/downloads/rezq/AC-${tag}-fit-final.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
