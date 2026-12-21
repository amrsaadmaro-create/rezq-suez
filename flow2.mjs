import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,160)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded', timeout:45000 });
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const c=document.querySelector('.sj-card'); const btns=[...c.querySelectorAll('button')]; btns[btns.length-1].click(); });
await new Promise(r=>setTimeout(r,1800));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/خطوة بخطوة/.test(e.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1000));
// املا خطوة 1
async function fill(label, value){
  const done = await p.evaluate((label, value)=>{
    const inputs=[...document.querySelectorAll('input,textarea')];
    const el=inputs.find(i=>{ const f=i.closest('.file-field'); return f && f.innerText.includes(label); });
    if(!el) return false;
    const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
    setter.call(el, value);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    return true;
  }, label, value);
  return done;
}
console.log('fill name', await fill('الاسم الرباعي','محمد أحمد علي حسن'));
console.log('fill phone', await fill('رقم الموبايل','01000000000'));
console.log('fill age', await fill('السن','28'));
await new Promise(r=>setTimeout(r,800));
const st1 = await p.evaluate(()=>({buttons:[...document.querySelectorAll('button')].map(x=>x.innerText.trim()).filter(Boolean).slice(-8), caption:(document.body.innerText.match(/ناقص[^\n]{0,60}|اكتب[^\n]{0,50}/)||[''])[0]}));
console.log('STEP1', JSON.stringify(st1));
await p.screenshot({path:'/downloads/rezq/Y3-step1-filled.png'});
console.log('ERRS', JSON.stringify(errs.slice(0,3)));
await b.close();
