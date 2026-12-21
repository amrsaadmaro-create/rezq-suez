import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true })); } catch(e){} });
await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await new Promise(r=>setTimeout(r,800));
const out={};
out.ver = await p.evaluate(() => document.querySelector('.made-ver')?.textContent);
await p.screenshot({ path: '/downloads/rezq/KA-390-home-final.png' });
// القائمة
await p.evaluate(() => { const el=document.querySelector('.menu-btn'); if(el) el.click(); });
await new Promise(r=>setTimeout(r,700));
out.menu = await p.evaluate(() => { const rows=[...document.querySelectorAll('.menu-row')]; const last=rows[rows.length-1]; const lr=last.getBoundingClientRect(); return { rows: rows.length, lastBottom: Math.round(lr.bottom), fits: Math.round(lr.bottom) <= window.innerHeight }; });
await p.screenshot({ path: '/downloads/rezq/KB-390-menu-final.png' });
await p.evaluate(() => { const ov=document.querySelector('.menu-overlay'); if(ov) ov.click(); });
await new Promise(r=>setTimeout(r,400));
// صفحة وظيفة
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('الوظايف')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(() => { const b=[...document.querySelectorAll('.sj-card .file-button')].find(x=>/التفاصيل/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,600));
out.similar = await p.evaluate(() => ({ cards: [...document.querySelectorAll('.sj-card .sj-title')].map(e=>e.textContent.trim()).slice(0,3), empty: /مفيش وظيفة شبهها/.test(document.body.innerText) }));
await p.screenshot({ path: '/downloads/rezq/KC-390-job-similar.png' });
out.errors=errors;
await b.close();
console.log(JSON.stringify(out, null, 1));
