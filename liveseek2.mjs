import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try {
  localStorage.setItem('rezq.skip.v1','1');
  localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'محمد احمد علي', phone:'01012345678', edu:'مؤهل عالي', years:'5', fields:['هندسة','إنتاج وتشغيل'], area:'السخنة', exp:[], certs:'', done:true }));
  localStorage.setItem('rezq.seeklist.v1', JSON.stringify([{ id:'YBXDQD7D', name:'محمد احمد علي', specialty:'هندسة، إنتاج وتشغيل', years:'5', area:'السخنة', phone:'01012345678', code:'YBXDQD7D', at:new Date().toISOString() }]));
  localStorage.setItem('rezq.seekcode.v1', JSON.stringify('YBXDQD7D'));
  localStorage.setItem('rezq.seekpub.v1', JSON.stringify(true));
} catch(e){} });
await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1500));
const out = await p.evaluate(() => ({ published: !!document.querySelector('.seeker-published'), code: document.querySelector('.seeker-code b')?.textContent,
  listCards: [...document.querySelectorAll('.seeker-list .seeker-name')].map(e=>e.textContent), ver: document.querySelector('.made-ver')?.textContent }));
await p.screenshot({ path: '/downloads/rezq/PA-390-seekers-published.png' });
console.log(JSON.stringify({out, errors}, null, 1));
await b.close();
