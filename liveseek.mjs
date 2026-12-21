import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true })); } catch(e){} });
  await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,3200));
  for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
  await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
  await new Promise(r=>setTimeout(r,1500));
  out[tag] = await p.evaluate(() => ({ name: document.querySelector('.seeker-name')?.textContent,
    facts: [...document.querySelectorAll('.seeker-fact')].map(e=>e.textContent), reveal: !!document.querySelector('.seeker-reveal'),
    ver: document.querySelector('.made-ver')?.textContent }));
  await p.screenshot({ path: `/downloads/rezq/MA-${tag}-seekers.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
