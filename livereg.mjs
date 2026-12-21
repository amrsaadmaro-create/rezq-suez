import puppeteer from 'puppeteer-core';
const URL='https://amrsaadmaro-create.github.io/rezq-suez/?v=';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out={};
for (const [w,h,tag] of [[390,844,'390'],[1920,1080,'1920']]) {
  const p = await b.newPage();
  const errors=[]; p.on('pageerror', e=>errors.push(String(e).slice(0,120)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: w===390?2:1 });
  await p.goto(URL + Math.random(), { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,3000));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,300)); }
  out[tag] = await p.evaluate(() => ({ heading: document.querySelector('.file-group-label')?.textContent, chips: document.querySelectorAll('.hchip').length,
    ver: document.querySelector('.made-ver')?.textContent, docH: document.documentElement.scrollHeight }));
  await p.evaluate(() => window.scrollTo(0,0));
  await new Promise(r=>setTimeout(r,300));
  await p.screenshot({ path: `/downloads/rezq/FA-${tag}-register-top.png` });
  if (tag === '390') {
    await p.evaluate(() => window.scrollTo(0, 760));
    await new Promise(r=>setTimeout(r,400));
    await p.screenshot({ path: '/downloads/rezq/FB-390-register-mid.png' });
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await new Promise(r=>setTimeout(r,400));
    await p.screenshot({ path: '/downloads/rezq/FC-390-register-bottom.png' });
  }
  out[tag+'Errors']=errors;
  await p.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
