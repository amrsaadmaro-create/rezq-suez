import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:900, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
await p.evaluate(()=>{ const c=[...document.querySelectorAll('button,a')].find(n=>/قدّم/.test(n.textContent)&&n.offsetParent); if(c)c.click(); });
await new Promise(r=>setTimeout(r,800));
const btns = await p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(n=>n.offsetParent).map(n=>n.textContent.trim()).filter(Boolean));
console.log('BUTTONS:', btns.join(' | '));
// click through next steps
for (let i=0;i<4;i++){
  const clicked = await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(n=>/التالي|كمّل|قدّم التقديم|ابعت/.test(n.textContent)&&n.offsetParent&&!n.disabled); if(el){el.click(); return el.textContent.trim();} return null;});
  console.log('clicked:', clicked);
  await new Promise(r=>setTimeout(r,500));
}
const info = await p.evaluate(()=>({ copy:[...document.querySelectorAll('button,a')].filter(n=>n.offsetParent&&/انسخ/.test(n.textContent)).map(n=>n.textContent.trim()), body: document.body.innerText.replace(/\n+/g,' / ').slice(0,600) }));
console.log('COPY BUTTONS:', JSON.stringify(info.copy));
console.log('BODY:', info.body);
await p.screenshot({ path:'/downloads/rezq/12-single-copy-button.png' });
await b.close();
