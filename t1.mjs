import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,120)));
await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,9000));
async function testJob(q){
  await p.goto('http://localhost:4221/', { waitUntil:'domcontentloaded' });
  await new Promise(r=>setTimeout(r,7000));
  let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
  await inp.click(); await inp.type(q,{delay:35});
  await new Promise(r=>setTimeout(r,1200));
  await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
  await new Promise(r=>setTimeout(r,1200));
  const cardBtns = await p.evaluate(()=>{
    const card=document.querySelector('.sj-card');
    if(!card) return 'no card';
    return [...card.querySelectorAll('a,button')].map(e=>({t:e.innerText.trim().slice(0,28), h:(e.getAttribute('href')||'').slice(0,60)}));
  });
  const detail = await p.evaluate(()=>{
    const btns=[...document.querySelectorAll('button')].filter(e=>e.innerText.trim()==='التفاصيل والتقديم');
    if(btns[0]){ btns[0].click(); return true;} return false;
  });
  await new Promise(r=>setTimeout(r,1500));
  const page = await p.evaluate(()=>{
    const t=document.body.innerText.replace(/\s+/g,' ');
    return { onJob: t.includes('قدّم على الوظيفة'), applyRow: (t.match(/طريقة التقديم[^أ-ي]{0,60}/)||[''])[0].slice(0,80),
      links: [...document.querySelectorAll('a')].map(a=>a.getAttribute('href')||'').filter(h=>/^(tel:|mailto:|https:\/\/wa\.me)/.test(h)).slice(0,4) };
  });
  console.log('['+q+']', JSON.stringify({cardBtns, detail, page}));
}
await testJob('ذهب سيناء');
await testJob('شيف شرقي');
console.log('ERRS', JSON.stringify(errs.slice(0,3)));
await p.screenshot({path:'/downloads/rezq/R1-local-jobpage.png'});
await b.close();
