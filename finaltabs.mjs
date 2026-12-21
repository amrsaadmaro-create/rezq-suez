import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[{company:'شركة السويس للأسمنت',role:'مهندس إنتاج',years:'3'}], certs:'دورة PLC', done:true })); localStorage.setItem('rezq.skip.v1','1'); } catch(e){} });
await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await new Promise(r=>setTimeout(r,900));
await p.screenshot({ path: '/downloads/rezq/IA-390-home.png' });
// صفحة وظيفة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('الوظايف')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(() => { const b=[...document.querySelectorAll('.sj-card .file-button')].find(x=>/التفاصيل/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1400));
out.job = await p.evaluate(() => ({ hash: location.hash, hasBack: [...document.querySelectorAll('button')].some(b=>/رجوع/.test(b.textContent)), title: document.querySelector('h1, .file-title')?.textContent?.slice(0,40) }));
await p.screenshot({ path: '/downloads/rezq/IB-390-job.png' });
// السيرة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('مناسب ليك')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(() => { const el=document.querySelector('.menu-btn'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(() => { const r=[...document.querySelectorAll('.menu-row')].find(x=>/سيرتي/.test(x.textContent)); if(r) r.click(); });
await new Promise(r=>setTimeout(r,1200));
out.cv = await p.evaluate(() => ({ hasBack: [...document.querySelectorAll('button')].some(b=>/رجوع/.test(b.textContent)), sheet: !!document.querySelector('.cv-sheet') }));
await p.screenshot({ path: '/downloads/rezq/IC-390-cv.png' });
// شغلني
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.seekers = await p.evaluate(() => ({ hasBack: [...document.querySelectorAll('button')].some(b=>/رجوع/.test(b.textContent)), groups: [...document.querySelectorAll('.file-group-label')].map(e=>e.textContent) }));
await p.screenshot({ path: '/downloads/rezq/ID-390-seekers.png' });
// قايمة الوظايف (التسلسل البصري)
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('الوظايف')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1000));
out.cardType = await p.evaluate(() => { const t=document.querySelector('.sj-card .sj-title'); const c=document.querySelector('.sj-card .sj-company'); const g=document.querySelector('.sj-card .sj-tag');
  const f=(el)=>el?getComputedStyle(el).fontSize:null; return { title:f(t), company:f(c), tag:f(g) }; });
await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظائف/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,500));
await p.screenshot({ path: '/downloads/rezq/IE-390-jobs-cards.png' });
out.errors=errors;
await p.close(); await b.close();
console.log(JSON.stringify(out, null, 1));
