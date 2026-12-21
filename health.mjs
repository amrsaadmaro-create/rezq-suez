import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+String(e).slice(0,160)));
p.on('console',m=>{ const t=m.text(); if(/خطأ في الصفحة|Cannot read|is not a function|Uncaught/.test(t)&&!/deprecated/.test(t)) errs.push(t.slice(0,160)); });
const out={};
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
out.header = await p.evaluate(()=>{ const e=document.querySelector('.file-count'); return e?e.innerText.replace(/\n/g,' '):'none'; });
out.nearby = await p.evaluate(()=>{ const e=[...document.querySelectorAll('.sj-count')][0]; return e?e.innerText.replace(/\n/g,' · '):'none'; });
await p.screenshot({path:'/downloads/rezq/K01-home.png'});
// الوظايف
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
out.jobsHeader = await p.evaluate(()=>{ const e=document.querySelector('.file-count'); return e?e.innerText.replace(/\n/g,' '):'none'; });
out.jobsLine = await p.evaluate(()=>{ const e=[...document.querySelectorAll('.sj-count')][0]; return e?e.innerText.replace(/\n/g,' · '):'none'; });
out.cards = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
await p.screenshot({path:'/downloads/rezq/K02-jobs.png'});
// فلتر
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button')].filter(x=>!x.closest('.sj-card')).find(x=>x.innerText.trim().split('\n')[0].trim()==='السخنة'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,900));
out.filteredHeader = await p.evaluate(()=>{ const e=document.querySelector('.file-count'); return e?e.innerText.replace(/\n/g,' '):'none'; });
await p.screenshot({path:'/downloads/rezq/K03-filtered.png'});
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button')].filter(x=>!x.closest('.sj-card')).find(x=>x.innerText.trim().split('\n')[0].trim()==='الكل'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,800));
// صفحة وظيفة
await p.evaluate(()=>{ const c=document.querySelector('.sj-list .sj-card'); const btn=[...c.querySelectorAll('button')].find(x=>/التفاصيل والتقديم/.test(x.innerText)); btn.click(); });
await new Promise(r=>setTimeout(r,900));
out.jobUrl = p.url();
out.jobTitle = await p.evaluate(()=>document.body.innerText.split('\n').slice(0,6).join(' | ').slice(0,120));
await p.screenshot({path:'/downloads/rezq/K04-jobpage.png'});
// شارك
await p.evaluate(()=>{ const btn=[...document.querySelectorAll('button')].find(x=>/شارك الوظيفة/.test(x.innerText)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.shareLabel = await p.evaluate(()=>{ const btn=[...document.querySelectorAll('button')].find(x=>/اتنسخ اللينك|شارك الوظيفة/.test(x.innerText)); return btn?btn.innerText.trim():'none'; });
// تقديماتي
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/تقديماتي/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1400));
out.followText = (await p.evaluate(()=>document.body.innerText)).slice(0,200).replace(/\n+/g,' | ');
await p.screenshot({path:'/downloads/rezq/K05-follow.png'});
// QR
await p.evaluate(()=>{ const m=[...document.querySelectorAll('button.bn')].find(x=>/القائمة/.test(x.innerText)); if(m) m.click(); });
await new Promise(r=>setTimeout(r,900));
out.menuItems = await p.evaluate(()=>[...document.querySelectorAll('.menu-sheet button, .menu-sheet a')].map(e=>e.innerText.trim()).slice(0,20));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('.menu-sheet button')].find(x=>/كارت QR/.test(x.innerText)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,2200));
out.qr = await p.evaluate(()=>{ const i=document.querySelector('.qr-img'); return i?{w:i.naturalWidth,h:i.naturalHeight}:null; });
await p.screenshot({path:'/downloads/rezq/K06-qr.png'});
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.qr-card button')].find(x=>/إغلاق/.test(x.innerText)); if(b) b.click(); });
// صفحة صاحب العمل
await p.evaluate(()=>{ const m=[...document.querySelectorAll('button.bn')].find(x=>/القائمة/.test(x.innerText)); if(m) m.click(); });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('.menu-sheet button, .menu-sheet a')].find(x=>/للشركات/.test(x.innerText)); if(el) el.click(); });
await new Promise(r=>setTimeout(r,1200));
out.employer = (await p.evaluate(()=>document.body.innerText)).slice(0,160).replace(/\n+/g,' | ');
await p.screenshot({path:'/downloads/rezq/K07-employer.png'});
// PWA
out.pwa = await p.evaluate(async()=>{
  const mf=document.querySelector('link[rel=manifest]');
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration().then(r=>!!r).catch(()=>false) : false;
  return { manifest: mf?mf.getAttribute('href'):null, sw: reg };
});
out.errs = errs;
console.log(JSON.stringify(out,null,1).slice(0,3000));
await b.close(); process.exit(0);
