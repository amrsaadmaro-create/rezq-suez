import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/#/job/emp-RZ-1221-09',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9500));
const sheets = await p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href).filter(h=>/docs\.google\.com/.test(h)));
console.log('SHEET_LINKS_390', JSON.stringify(sheets));
console.log('LASTUPDATE', await p.evaluate(()=>{ const e=document.querySelector('.file-refresh-when'); return e?e.innerText:''; }));
await p.screenshot({path:'/downloads/rezq/S1-live-390.png'});
// لابتوب
await p.setViewport({width:1920,height:1000,deviceScaleFactor:1});
await new Promise(r=>setTimeout(r,900));
await p.screenshot({path:'/downloads/rezq/S2-live-1920.png'});
// كروت القايمة على ١٩٢٠
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,9000));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button.bn')].find(e=>/الوظايف/.test(e.innerText)); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
console.log('ROOT_W', await p.evaluate(()=>Math.round(document.getElementById('root').getBoundingClientRect().width)));
console.log('COLS', await p.evaluate(()=>getComputedStyle(document.querySelector('.sj-list')).gridTemplateColumns));
await p.evaluate(()=>{ const l=document.querySelector('.sj-list'); if(l) l.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/rezq/S3-live-1920-cards.png'});
console.log('ERRS', errs.join('|').slice(0,120));
await b.close(); process.exit(0);
