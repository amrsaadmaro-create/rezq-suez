import puppeteer from 'puppeteer-core';
const [START,END]=process.argv.slice(2).map(Number);
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let msgs=[];
p.on('console', m=>{ const t=m.text(); if(!/deprecated/.test(t)) msgs.push(t.slice(0,400)); });
p.on('pageerror', e=>msgs.push('PAGEERROR '+String(e).slice(0,400)));
const expand = async ()=>{ for(let k=0;k<20;k++){ const m=await p.evaluate(()=>{const btns=[...document.querySelectorAll('button')]; const b=btns.find(e=>/شوف المزيد|وظايف كمان|المزيد/.test(e.innerText)); if(b){b.click(); return true;} return false;}); if(!m) break; await new Promise(r=>setTimeout(r,250)); } };
await p.goto('http://localhost:4222/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,7000));
await expand();
const total = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
console.log('cards', total);
const bad=[];
for (let i=START; i<Math.min(END,total); i++){
  msgs=[];
  const info = await p.evaluate((idx)=>{
    const cards=[...document.querySelectorAll('.sj-list .sj-card')];
    const c=cards[idx]; if(!c) return null;
    const t=(c.querySelector('.sj-title')||{}).innerText||'';
    const co=(c.querySelector('.sj-company')||{}).innerText||'';
    const btns=[...c.querySelectorAll('button')];
    const target = btns.find(b=>/التفاصيل والتقديم|افتح/.test(b.innerText)) || btns[btns.length-1];
    if(target) target.click();
    return {title:t, company:co, clicked: !!target};
  }, i);
  if(!info){ console.log('stopped at', i); break; }
  await new Promise(r=>setTimeout(r,520));
  const state = await p.evaluate(()=>({ crashed: document.body.innerText.includes('حصلت فيها مشكلة'), jobPage: document.body.innerText.includes('قدّم على الوظيفة')||document.body.innerText.includes('التقديم بالتليفون') }));
  if(state.crashed || !state.jobPage){ bad.push({...info, state, err: msgs.filter(m=>/خطأ في الصفحة|PAGEERROR/.test(m)).join(' || ').slice(0,400)}); }
  await p.evaluate(()=>{ const btns=[...document.querySelectorAll('button')]; const b=btns.find(e=>/رجوع للوظايف/.test(e.innerText)) || btns.find(e=>/حاول تاني/.test(e.innerText)); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,260));
}
console.log('BAD', JSON.stringify(bad,null,1).slice(0,2500));
await b.close();
