import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:390,height:844});
let errs=[];
p.on('console', m=>{const t=m.text(); if(/خطأ في الصفحة|TypeError|is not/.test(t)) errs.push(t.slice(0,200));});
p.on('pageerror', e=>errs.push('PAGEERROR '+e.message));
const base='http://localhost:8099/';
await p.goto(base, {waitUntil:'networkidle2'});
await p.evaluate(()=>{
  localStorage.setItem('rezq.fit.v1', JSON.stringify({field:'أمن',area:'فيصل',exp:'3'}));
  localStorage.setItem('rezq.sheetjobs.v1', JSON.stringify([{title:'قديم',company:'شركة',place:'فيصل',category:'أمن',req:'',salary:'',phone:'',email:'',contact:'',ref:'old-1',date:'2026-01-01',posted:''}]));
  localStorage.setItem('rezq.onboarded.v1','true');
});
errs=[];
await p.reload({waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,3500));
console.log('HOME:', (await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,140))));
console.log('errors:', errs.join(' ; ')||'none');
for (const r of ['#/fit','#/seekers','#/cv','#/jobs']) {
  errs=[];
  await p.evaluate(h=>{location.hash=h;}, r);
  await new Promise(x=>setTimeout(x,1800));
  console.log(r, '->', (await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,90))), errs.join(';')||'ok');
}
await b.close();
