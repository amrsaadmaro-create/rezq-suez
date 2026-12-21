import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{
  localStorage.setItem('rezq.onboarded.v1','true');
  localStorage.setItem('rezq.profile.v2', JSON.stringify({name:'عمرو سعد',phone:'01554888862',qualification:'بكالوريوس',military:'معافى',gender:'ذكر',experience:'عندي خبرة',area:'السويس'}));
}catch(e){} });
let errs=[];
p.on('console',m=>{const t=m.text(); if(/خطأ في الصفحة|Error|Cannot/.test(t)&&!/deprecated/.test(t)) errs.push(t.slice(0,200));});
p.on('pageerror',e=>errs.push('PAGEERROR '+String(e).slice(0,200)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1500));
const open = async (idx)=>{
  const t = await p.evaluate((i)=>{ const c=[...document.querySelectorAll('.sj-list .sj-card')][i]; if(!c) return null; const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); if(btn) btn.click(); return (c.querySelector('.sj-title')||{}).innerText+' | '+((c.querySelector('.sj-company')||{}).innerText||''); }, idx);
  await new Promise(r=>setTimeout(r,900));
  const crashed = await p.evaluate(()=>document.body.innerText.includes('حصلت فيها مشكلة')||document.body.innerText.includes('حصلت مشكلة'));
  return {t, crashed};
};
const results=[];
for (const i of [0,3,7]) results.push(await open(i));
// آخر الوظايف (الجديدة) بالبحث
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const inp=document.querySelector('input'); if(inp){ const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; set.call(inp,'مترجم'); inp.dispatchEvent(new Event('input',{bubbles:true})); } });
await new Promise(r=>setTimeout(r,1200));
const r2 = await open(0);
await p.screenshot({path:'/downloads/rezq/S2-live-translator-job.png', fullPage:false});
console.log('RESULTS', JSON.stringify(results), JSON.stringify(r2));
console.log('ERRS', errs.join(' || ').slice(0,400));
console.log('URL', p.url());
await b.close(); process.exit(0);
