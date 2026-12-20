import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1000, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
p.on('requestfailed', r=>console.log('FAILED:', r.url().slice(0,80)));
p.on('response', r=>{ if(r.status()>=400) console.log('HTTP', r.status(), r.url().slice(0,90)); });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='متابعة'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
const labels = await p.evaluate(()=>[...document.querySelectorAll('.file-label, .sj-label, button')].map(n=>n.textContent.trim()).filter(Boolean).slice(0,14));
console.log('FOLLOW UI:', JSON.stringify(labels));
const inp = await p.evaluate(()=>{ const i=[...document.querySelectorAll('input')].find(n=>n.offsetParent); return i ? i.placeholder || 'input' : null; });
console.log('input placeholder:', inp);
if (inp) {
  await p.evaluate(()=>{ const i=[...document.querySelectorAll('input')].find(n=>n.offsetParent); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(i,'01016923305'); i.dispatchEvent(new Event('input',{bubbles:true})); });
  await new Promise(r=>setTimeout(r,300));
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(n=>/اتفضل|شوف|دور|اعرض|بحث/.test(n.textContent)); if(b) b.click(); });
  await new Promise(r=>setTimeout(r,10000));
  const body = await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' / ').slice(0,900));
  console.log('RESULT:', body);
  await p.screenshot({ path:'/downloads/rezq/19-follow-apps.png' });
}
await b.close();
