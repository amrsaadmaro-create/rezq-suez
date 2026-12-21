import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const ctx = b.defaultBrowserContext();
await ctx.overridePermissions('https://amrsaadmaro-create.github.io', ['clipboard-read','clipboard-write']);
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,140))); p.on('console',m=>{const t=m.text(); if(/خطأ في الصفحة/.test(t)) errs.push(t.slice(0,140));});
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1000));
await p.evaluate(()=>{ const c=[...document.querySelectorAll('.sj-list .sj-card')].find(x=>/واتساب/.test(x.innerText)); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); });
await new Promise(r=>setTimeout(r,900));
const actions = await p.evaluate(()=>[...document.querySelectorAll('.sj-actions a, .sj-actions button')].map(e=>({t:(e.innerText||'').trim().slice(0,28), href:e.getAttribute('href')||''})));
console.log('ACTIONS', JSON.stringify(actions));
// نجرّب الأزرار اللي مش بتنقل (نسخ)
const copy = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/انسخ/.test(x.innerText)); if(!b) return 'NO'; b.click(); return 'ok'; });
await new Promise(r=>setTimeout(r,700));
console.log('COPY', copy, await p.evaluate(()=>document.body.innerText.includes('اتنسخت')||document.body.innerText.includes('انسخت')||document.body.innerText.includes('تم النسخ')));
// حدّث التحقق
const chk = await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/حدّث التحقق/.test(x.innerText)); if(!b) return 'NO'; b.click(); return 'ok'; });
await new Promise(r=>setTimeout(r,2500));
console.log('CHECK', chk, await p.evaluate(()=>document.body.innerText.includes('طلب التحديث')));
// رجوع من المتصفح
await p.goBack(); await new Promise(r=>setTimeout(r,1200));
console.log('BACK_OK', (await p.evaluate(()=>document.body.innerText)).slice(0,80).replace(/\n/g,' | '));
console.log('ERRS', errs.join('|').slice(0,200));
await b.close(); process.exit(0);
