import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:360,height:800,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true');
 localStorage.setItem('rezq.profile.v2', JSON.stringify({name:'عمرو سعد',phone:'01554888862',qualification:'بكالوريوس',military:'معافى',gender:'ذكر',experience:'عندي خبرة',area:'السويس'})); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
p.on('console',m=>{const t=m.text(); if(/خطأ في الصفحة/.test(t)) errs.push(t.slice(0,200));});
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim()==='الوظايف'); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
for(let k=0;k<20;k++){ const m=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/شوف المزيد|وظايف كمان|المزيد/.test(e.innerText)); if(b){b.click(); return true;} return false;}); if(!m) break; await new Promise(r=>setTimeout(r,250)); }
// كارت مصنع الملابس
const idx = await p.evaluate(()=>[...document.querySelectorAll('.sj-list .sj-company')].findIndex(e=>e.innerText.trim()==='مصنع ملابس'));
console.log('IDX', idx);
await p.evaluate((i)=>{ const c=[...document.querySelectorAll('.sj-list .sj-card')][i]; c.scrollIntoView({block:'center'}); }, idx);
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/rezq/S4-live-chinese-card.png'});
// نفتح أقدم وظيفة فيها لينك تقديم (الوظايف الجديدة) ونصوّر صفحتها
await p.evaluate((i)=>{ const c=[...document.querySelectorAll('.sj-list .sj-card')][i]; const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); }, idx);
await new Promise(r=>setTimeout(r,1000));
const bars = await p.evaluate(()=>document.body.innerText.split('\n').filter(l=>l.trim()==='تحديث').length);
console.log('BARS', bars, 'ERRS', errs.join('|').slice(0,200));
await p.screenshot({path:'/downloads/rezq/S5-live-jobpage-fixed.png'});
await b.close(); process.exit(0);
