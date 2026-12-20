import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const bad=[];
p.on('response', r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url().slice(0,120)); });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle2', timeout: 45000 }).catch(()=>{});
await new Promise(r=>setTimeout(r,6000));
console.log('BAD', JSON.stringify(bad.slice(0,6)));
async function openJob(query){
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded' });
  await new Promise(r=>setTimeout(r,6000));
  let inp=null; for(let i=0;i<12 && !inp;i++){ inp=await p.$('input'); if(!inp) await new Promise(r=>setTimeout(r,500)); }
  await inp.click(); await inp.type(query,{delay:35});
  await new Promise(r=>setTimeout(r,1400));
  await p.evaluate(()=>{ const el=[...document.querySelectorAll('button,a')].find(e=>e.innerText.trim()==='الوظايف'); if(el) el.click(); });
  await new Promise(r=>setTimeout(r,1200));
  const clicked = await p.evaluate(()=>{ const btns=[...document.querySelectorAll('button')].filter(e=>e.innerText.trim()==='قدّم من التطبيق'); if(btns[0]){btns[0].click(); return btns.length;} return 0; });
  await new Promise(r=>setTimeout(r,1400));
  const info = await p.evaluate(()=>{
    const links=[...document.querySelectorAll('a')].map(a=>({t:a.innerText.trim().slice(0,32), h:(a.getAttribute('href')||'').slice(0,90)}))
      .filter(l=>/^(tel:|mailto:|https?:)/.test(l.h) && !l.h.includes('amrsaadmaro-create.github.io'));
    const callouts=[...document.querySelectorAll('.callout, [class*=callout]')].map(c=>c.innerText.replace(/\s+/g,' ').slice(0,150));
    const applyRow=[...document.querySelectorAll('.file-row')].filter(r=>r.innerText.includes('طريقة التقديم')).map(r=>r.innerText.replace(/\s+/g,' ').slice(0,120));
    const h=document.body.innerText;
    return { onJobPage: h.includes('قدّم على الوظيفة'), links: links.slice(0,6), applyRow, callouts: callouts.slice(0,2) };
  });
  console.log('JOB['+query+'] cards='+clicked, JSON.stringify(info));
}
await openJob('ذهب سيناء');
await openJob('شيف شرقي');
await openJob('كلارك');
await b.close();
