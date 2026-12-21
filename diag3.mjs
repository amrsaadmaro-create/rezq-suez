import puppeteer from 'puppeteer-core';
const routes=['#/','#/jobs','#/fit','#/cv','#/register','#/seekers','#/employer','#/follow','#/contact','#/faq','#/privacy','#/install','#/notif-settings','#/complaint'];
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage();
await p.setViewport({width:390,height:844});
let logs=[];
p.on('console', m=>{ if(m.type()!=='warning'&&!/apple-mobile/.test(m.text())) logs.push('C '+m.type()+': '+m.text().slice(0,300)); });
p.on('pageerror', e=>logs.push('PAGEERROR: '+e.message+' || '+String(e.stack).split('\n')[1]));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?x='+Date.now(), {waitUntil:'networkidle2', timeout:45000}).catch(e=>logs.push('GOTO '+e.message));
await new Promise(r=>setTimeout(r,5000));
for (const r of routes) {
  logs=[];
  await p.evaluate(h=>{location.hash=h;}, r).catch(e=>logs.push('NAV '+e.message));
  await new Promise(x=>setTimeout(x,2500));
  const body = await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,110)).catch(e=>'EVAL '+e.message);
  console.log(r.padEnd(16), '|', body, logs.length?('|| ERR: '+logs.join(' ; ')):'');
}
// second visit with SW controlling
logs=[];
await p.reload({waitUntil:'networkidle2'}).catch(e=>logs.push('RELOAD '+e.message));
await new Promise(r=>setTimeout(r,5000));
const sw = await p.evaluate(async()=>{ const r=await navigator.serviceWorker.getRegistrations(); return r.map(x=>x.active&&x.active.scriptURL); });
console.log('RELOAD body:', await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,120)));
console.log('SW:', JSON.stringify(sw), 'errors:', logs.join(' ; ')||'none');
await b.close();
