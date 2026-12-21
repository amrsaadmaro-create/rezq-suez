import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
const net=[]; const errors=[];
p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
p.on('response', async r => { if (/web3forms/.test(r.url())) { let body=''; try { body=(await r.text()).slice(0,200); } catch(e){} net.push({status:r.status(), body}); } });
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { localStorage.setItem('rezq.skip.v1','1'); localStorage.setItem('rezq.fit.v1', JSON.stringify({ name:'تجربة — للاختبار', phone:'01000000000', edu:'مؤهل عالي', years:'1', fields:['هندسة'], area:'السويس', exp:[], certs:'', done:true })); } catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,3200));
for (let i=0;i<6;i++) { const c = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent.trim())&&x.offsetParent); if(el){el.click(); return true;} return false; }); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await p.evaluate(() => { const btn=[...document.querySelectorAll('.bottom-nav button')].find(b=>b.textContent.includes('شغلني')); if(btn) btn.click(); });
await new Promise(r=>setTimeout(r,1400));
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/انشر نفسك/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,600));
await p.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/انشر إعلاني/.test(x.textContent)); if(b) b.click(); });
await new Promise(r=>setTimeout(r,12000));
const out = await p.evaluate(() => ({ published: !!document.querySelector('.seeker-published'), note: [...document.querySelectorAll('.file-caption')].map(e=>e.textContent).join(' | '),
  error: document.querySelector('.sj-empty-red')?.textContent, code: document.querySelector('.seeker-code b')?.textContent,
  listCards: [...document.querySelectorAll('.seeker-list .seeker-name')].map(e=>e.textContent) }));
console.log(JSON.stringify({out, net, errors}, null, 1));
await b.close();
