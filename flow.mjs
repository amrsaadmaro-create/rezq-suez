import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,160))); p.on('console', m=>{ if(m.type()==='error') errs.push('C:'+m.text().slice(0,140)); });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout:45000 });
await new Promise(r=>setTimeout(r,9000));
// افتح أول وظيفة
await p.evaluate(()=>{ const c=document.querySelector('.sj-card'); const btns=[...c.querySelectorAll('button')]; btns[btns.length-1].click(); });
await new Promise(r=>setTimeout(r,1800));
console.log('STEP0 onJob', await p.evaluate(()=>document.body.innerText.includes('قدّم على الوظيفة')));
await p.screenshot({path:'/downloads/rezq/Y1-apply-jobpage.png'});
// دوس «قدّم من التطبيق خطوة بخطوة»
const clickedStep = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/خطوة بخطوة/.test(e.innerText)); if(b){b.click(); return true;} return false; });
await new Promise(r=>setTimeout(r,1200));
console.log('STEP1 clicked step-by-step', clickedStep);
const form = await p.evaluate(()=>({
  inputs: [...document.querySelectorAll('input,textarea,select')].map(i=>({t:i.type,ph:i.placeholder||'',lab:(i.closest('.file-field')||{}).innerText?.slice(0,24)||''})).slice(0,12),
  buttons: [...document.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(Boolean).slice(0,14),
  stepText: (document.body.innerText.match(/خطوة \d من 3[^\n]{0,20}/)||[''])[0]
}));
console.log('FORM', JSON.stringify(form));
await p.screenshot({path:'/downloads/rezq/Y2-apply-form.png'});
console.log('ERRS', JSON.stringify(errs.slice(0,4)));
await b.close();
