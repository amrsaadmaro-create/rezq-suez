import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
p.on('console',m=>{const t=m.text(); if(/خطأ في الصفحة|Cannot read/.test(t)) errs.push(t.slice(0,160));});
const set=(sel,v)=>p.evaluate((s,val)=>{ const el=document.querySelectorAll(s); return el.length; },sel,v);
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim().startsWith('الوظايف')); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
// نفتح أول وظيفة برقم تليفون (زراير واتساب)
const opened = await p.evaluate(()=>{ const cards=[...document.querySelectorAll('.sj-list .sj-card')]; const c=cards.find(x=>/واتساب/.test(x.innerText))||cards[0]; if(!c) return 'NO_CARD'; const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); if(!btn) return 'NO_BTN'; btn.click(); return (c.querySelector('.sj-title')||{}).innerText||'opened'; });
console.log('OPENED', opened);
await new Promise(r=>setTimeout(r,1000));
const jobTitle = await p.evaluate(()=>document.querySelector('.file-facts')?document.body.innerText.split('\n')[1]:'');
// خطوة ١
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>/قدّم من التطبيق خطوة بخطوة/.test(x.innerText)); b.click(); });
await new Promise(r=>setTimeout(r,600));
const fill = async (idx,val)=>p.evaluate((i,v)=>{ const inputs=[...document.querySelectorAll('.sj-form input')]; const el=inputs[i]; if(!el) return false; const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); return true; },idx,val);
await fill(0,'تجربة اختبار'); await fill(1,'01554888862'); await fill(3,'30');
const choose = async (label)=>p.evaluate((l)=>{ const b=[...document.querySelectorAll('.sj-form button, .sj-form .sj-btn')].find(x=>x.innerText.trim()===l); if(b){b.click(); return true;} return false; },label);
for (const l of ['بكالوريوس','معافى','ذكر','عندي خبرة','السويس']) { await choose(l); await new Promise(r=>setTimeout(r,120)); }
await new Promise(r=>setTimeout(r,300));
await p.screenshot({path:'/downloads/rezq/T-apply-step1.png'});
const stepClick = async (re)=>p.evaluate((r)=>{ const rx=new RegExp(r); const b=[...document.querySelectorAll('button')].find(x=>rx.test(x.innerText)); if(!b) return 'NO_BTN:'+[...document.querySelectorAll('button')].map(x=>x.innerText.trim().slice(0,20)).slice(-8).join('/'); b.click(); return 'ok'; }, re.source);
console.log('next1', await stepClick('التالي: السيرة الذاتية'));
await new Promise(r=>setTimeout(r,600));
console.log('next2', await stepClick('التالي: ابعت التقديم'));
console.log('STEP_BTNS', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.sj-form button, .sj-form .sj-btn')].map(b=>b.innerText.trim().slice(0,22)).slice(0,12))));
await new Promise(r=>setTimeout(r,700));
// (ب) من غير موافقة
console.log('apply1', await stepClick('قدّمت خلاص'));
await new Promise(r=>setTimeout(r,700));
const noConsent = await p.evaluate(()=>document.body.innerText.includes('اختار الأول: أوافق ولا مش موافق'));
await p.screenshot({path:'/downloads/rezq/T-apply-noconsent.png'});
// (أ) بموافقة
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.sj-form button, .sj-form .sj-btn')].find(x=>x.innerText.trim()==='أوافق'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,400));
console.log('apply2', await stepClick('قدّمت خلاص'));
await new Promise(r=>setTimeout(r,2500));
const done = await p.evaluate(()=>document.body.innerText.includes('تم التسجيل')||document.body.innerText.includes('قدّمت على الوظيفة دي'));
await p.screenshot({path:'/downloads/rezq/T-apply-done.png'});
// تقديماتي
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim().startsWith('تقديماتي')); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1500));
const mine = await p.evaluate(()=>document.body.innerText.slice(0,300).replace(/\n+/g,' | '));
await p.screenshot({path:'/downloads/rezq/T-applications.png'});
console.log(JSON.stringify({noConsentWarning:noConsent, applied:done, errs, mine: mine.slice(0,220)}, null, 1));
await b.close(); process.exit(0);
