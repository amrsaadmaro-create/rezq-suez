import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:390,height:844, deviceScaleFactor:2});
let errs=[];
p.on('console', m=>{const t=m.text(); if(/خطأ في الصفحة|TypeError|is not a function/.test(t)) errs.push(t.slice(0,200));});
p.on('pageerror', e=>errs.push('PAGEERROR '+e.message));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?z='+Date.now(), {waitUntil:'networkidle2', timeout:45000});
await new Promise(r=>setTimeout(r,5000));
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='تخطي'); if(x)x.click();});
await new Promise(r=>setTimeout(r,1500));
console.log('HOME TEXT:', (await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,150))));
await p.screenshot({path:'/downloads/rezq-home-live.png'});
// open filters
const opened = await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/الفلترة/.test(e.textContent)); if(b){b.click(); return true;} return false;});
await new Promise(r=>setTimeout(r,1200));
console.log('filter button clicked:', opened);
await p.screenshot({path:'/downloads/rezq-filter-open.png'});
// pick السويس
const picked = await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='السويس'||e.textContent.trim().startsWith('السويس\n')); if(b){b.click(); return b.textContent.trim().slice(0,20);} return null;});
await new Promise(r=>setTimeout(r,1500));
console.log('picked:', picked, '| count line:', await p.evaluate(()=>{const m=document.body.innerText.match(/بيظهر[^\n]*/); return m?m[0]:null;}));
await p.screenshot({path:'/downloads/rezq-filter-suez.png'});
// stale state crash test on live
await p.evaluate(()=>{localStorage.setItem('rezq.fit.v1', JSON.stringify({field:'أمن',area:'فيصل',exp:'3'}));});
errs=[];
await p.reload({waitUntil:'networkidle2'});
await new Promise(r=>setTimeout(r,4500));
console.log('STALE LIVE:', (await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,110))), '| errors:', errs.join(';')||'none');
await b.close();
