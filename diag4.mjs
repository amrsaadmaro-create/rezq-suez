import puppeteer from 'puppeteer-core';
const routes=['#/','#/jobs','#/fit','#/cv','#/register','#/seekers','#/employer','#/follow','#/contact','#/notif-settings'];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:390,height:844});
let errs=[];
p.on('console', m=>{ const t=m.text(); if(/خطأ في الصفحة|Error|error/.test(t)) errs.push('C '+m.type()+': '+t.slice(0,300)); });
p.on('pageerror', e=>errs.push('PAGEERROR: '+e.message+' @ '+String(e.stack).split('\n')[1]));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?x='+Date.now(), {waitUntil:'networkidle2', timeout:45000}).catch(e=>errs.push('GOTO '+e.message));
await new Promise(r=>setTimeout(r,5000));
// dismiss onboarding
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='تخطي'); if(b)b.click();});
await new Promise(r=>setTimeout(r,1500));
console.log('AFTER SKIP:', (await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,120))));
for (const r of routes) {
  errs=[];
  await p.evaluate(h=>{location.hash=h;}, r);
  await new Promise(x=>setTimeout(x,2000));
  const body = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,90));
  console.log(r.padEnd(15),'|',body, errs.length?('|| '+errs.join(' ; ')):'');
}
// seed stale state and reload
await p.evaluate(()=>{ localStorage.setItem('rezq.sheetjobs.v1', JSON.stringify([{title:'قديم',company:'شركة',place:'فيصل',category:'أمن',req:'',salary:'',phone:'',email:'',contact:'',ref:'old-1',date:'2026-01-01',posted:''}])); localStorage.setItem('rezq.fit.v1', JSON.stringify({field:'أمن',area:'فيصل',exp:'3'})); });
errs=[];
await p.reload({waitUntil:'networkidle2'}).catch(e=>errs.push('RELOAD '+e.message));
await new Promise(r=>setTimeout(r,5000));
console.log('STALE RELOAD:', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,120)), errs.join(' ; ')||'no errors');
await b.close();
