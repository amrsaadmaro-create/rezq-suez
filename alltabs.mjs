import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,140)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true })); localStorage.setItem('rezq.skip.v1','1'); } catch(e){} });
  await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,3200));
  for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
  await new Promise(r=>setTimeout(r,800));
  const tabs=[['home','الرئيسية'],['jobs','الوظايف'],['fit','مناسب ليك'],['seekers','شغلني']];
  for (const [name,label] of tabs) {
    await p.evaluate((l) => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.trim().includes(l)); if(btn) btn.click(); }, label);
    await new Promise(r=>setTimeout(r,1300));
    await p.evaluate(() => window.scrollTo(0,0));
    await new Promise(r=>setTimeout(r,400));
    await p.screenshot({ path: `/downloads/rezq/HA-${tag}-${name}.png` });
    out[`${tag}-${name}`] = await p.evaluate(() => ({ groups:[...document.querySelectorAll('.file-group-label')].map(e=>e.textContent).slice(0,5), cards: document.querySelectorAll('.sj-card').length }));
  }
  // القائمة
  await p.evaluate(() => { const el=document.querySelector('.menu-btn'); if(el) el.click(); });
  await new Promise(r=>setTimeout(r,700));
  out[`${tag}-menu`] = await p.evaluate(() => ({ open: !!document.querySelector('.menu-sheet'), rows: [...document.querySelectorAll('.menu-row')].map(e=>e.textContent.trim()).slice(0,8) }));
  await p.screenshot({ path: `/downloads/rezq/HB-${tag}-menu.png` });
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
