import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { window.localStorage.setItem('rezq.fit.v1', JSON.stringify({ edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', done:true })); } catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
const out={};
// مناسب ليك
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/مناسب ليك/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1200));
out.fit = await p.evaluate(() => ({ cards: document.querySelectorAll('.sj-card').length,
  reasons: [...document.querySelectorAll('.fit-reason')].slice(0,4).map(e=>e.textContent.trim()),
  salaries: [...document.querySelectorAll('.sj-card .sj-salary')].slice(0,3).map(e=>({t:e.textContent.trim(), clipped:e.scrollWidth>e.clientWidth+1})),
  ver: document.querySelector('.made-ver')?.textContent }));
await p.screenshot({ path: '/downloads/rezq/Z1-live-390-fit.png' });
// الوظايف + الفلتر
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>/الوظايف/.test(b.textContent)); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,900));
const clicked = await p.evaluate(() => { const el=[...document.querySelectorAll('.sj-frow')].find(b=>/المناسب ليّا/.test(b.textContent)); if(el){el.click(); return true;} return false; });
await new Promise(r=>setTimeout(r,900));
out.filter = await p.evaluate(() => ({ count:(document.body.innerText.match(/بيظهر (\d+) من (\d+)/)||[]).slice(1),
  eduRows:[...document.querySelectorAll('.sj-frow')].map(r=>r.textContent.trim().replace(/\s+/g,' ')).filter(t=>/مؤهل|غير محدد/.test(t)) }));
// ننزل للكروت
await p.evaluate(() => { const h=[...document.querySelectorAll('.file-group-label')].find(e=>/الوظائف/.test(e.textContent)); if(h) h.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,600));
out.cards = await p.evaluate(() => ({
  clipped: [...document.querySelectorAll('.sj-card *')].filter(el=>{const cs=getComputedStyle(el); return (cs.textOverflow==='ellipsis' && el.scrollWidth>el.clientWidth+1)||(cs.webkitLineClamp && cs.webkitLineClamp!=='none');}).length,
  sample: [...document.querySelectorAll('.sj-card')].slice(0,2).map(c=>c.innerText.replace(/\s+/g,' ').slice(0,120)) }));
await p.screenshot({ path: '/downloads/rezq/Z2-live-390-jobs-filtered.png' });
out.errors = errors;
await b.close();
console.log(JSON.stringify(out, null, 1));
