import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,140)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'domcontentloaded' });
await new Promise(r=>setTimeout(r,8000));
await p.evaluate(()=>{ const c=document.querySelector('.sj-card'); const btns=[...c.querySelectorAll('button')]; btns[btns.length-1].click(); });
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/خطوة بخطوة/.test(e.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,800));
async function typeInto(label, value){
  const ok = await p.evaluate((label)=>{
    const inputs=[...document.querySelectorAll('input,textarea')];
    const el=inputs.find(i=>{ const f=i.closest('.file-field'); return f && f.innerText.includes(label); });
    if(!el) return false; el.scrollIntoView({block:'center'}); el.focus(); return true;
  }, label);
  if(!ok) return false;
  await p.keyboard.type(value, {delay: 20});
  return true;
}
async function tap(text){
  return p.evaluate((t)=>{ const b=[...document.querySelectorAll('button')].find(e=>e.innerText.trim()===t); if(b){b.click(); return true;} return false; }, text);
}
console.log('name', await typeInto('الاسم الرباعي','محمد أحمد علي حسن'));
console.log('phone', await typeInto('رقم الموبايل','01000000000'));
console.log('age', await typeInto('السن','28'));
for (const t of ['بكالوريوس','معافى','ذكر','بدون خبرة','السويس']) console.log('tap', t, await tap(t));
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/التالي: السيرة/.test(e.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,900));
console.log('skills', await typeInto('المهارات','صيانة لوحات كهرباء وقراءة مخططات'));
await new Promise(r=>setTimeout(r,500));
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>/التالي: ابعت التقديم/.test(e.innerText)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,900));
const s3 = await p.evaluate(()=>{ const g=[...document.querySelectorAll('.file-group')].find(x=>/خطوة \d من 3/.test(x.innerText)); return g? g.innerText.replace(/\s+/g,' ').slice(0,220):'none'; });
console.log('STEP3', s3);
// دوس قدّمت خلاص من غير موافقة
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(e=>e.innerText.trim()==='قدّمت خلاص'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1000));
console.log('WARN', await p.evaluate(()=>({shown: document.body.innerText.includes('اختار الأول: أوافق ولا مش موافق'), txt:(document.body.innerText.match(/اختار الأول[^\n]{0,90}/)||[''])[0]})));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('.file-callout')].find(c=>/اختار الأول/.test(c.innerText)); if(el) el.scrollIntoView({block:'center'}); });
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/rezq/Z2-consent-warning.png'});
console.log('ERRS', JSON.stringify(errs.slice(0,3)));
await b.close();
