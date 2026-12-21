import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let lastErr='';
p.on('console', m=>{ const t=m.text(); if(/خطأ في الصفحة|Error|undefined|Cannot/.test(t)) lastErr=t.slice(0,300); });
p.on('pageerror', e=>{ lastErr=String(e).slice(0,300); });
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,9000));
// نجيب كل الوظايف في القايمة بالكامل: نضغط «شوف المزيد» لحد ما تخلص
for (let i=0;i<12;i++){
  const more = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/وظايف كمان/.test(e.innerText)); if(b){b.click(); return true;} return false; });
  if(!more) break;
  await new Promise(r=>setTimeout(r,600));
}
await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1200));
const total = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
console.log('cards in list', total);
const bad=[];
for (let i=0;i<total;i++){
  const ok = await p.evaluate((idx)=>{
    const cards=[...document.querySelectorAll('.sj-list .sj-card')];
    const c=cards[idx]; if(!c) return null;
    const title=(c.querySelector('.sj-title')||{}).innerText||'';
    const company=(c.querySelector('.sj-company')||{}).innerText||'';
    const btns=[...c.querySelectorAll('button')]; if(!btns.length) return {title, company, clicked:false};
    btns[btns.length-1].click();
    return {title, company, clicked:true};
  }, i);
  if(!ok) break;
  await new Promise(r=>setTimeout(r,650));
  const state = await p.evaluate(()=>({ crashed: document.body.innerText.includes('حصلت فيها مشكلة'), onJob: document.body.innerText.includes('قدّم على الوظيفة') }));
  if (state.crashed || !state.onJob) { bad.push({...ok, state, err:lastErr}); lastErr=''; }
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/حاول تاني/.test(e.innerText)||/رجوع للوظايف/.test(e.innerText)); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,400));
  // لو الشاشة قفلت (fallback) نرجّع القايمة
  const back = await p.evaluate(()=>document.body.innerText.includes('الوظايف'));
  if(!back){ await p.goto('http://localhost:4221/',{waitUntil:'domcontentloaded'}); await new Promise(r=>setTimeout(r,6000)); await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); }); await new Promise(r=>setTimeout(r,900)); for(let k=0;k<12;k++){ const m=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/وظايف كمان/.test(e.innerText)); if(b){b.click(); return true;} return false;}); if(!m) break; await new Promise(r=>setTimeout(r,500)); } }
  if (bad.length >= 3) break;
}
console.log('BAD', JSON.stringify(bad, null, 1).slice(0,1500));
await b.close();
