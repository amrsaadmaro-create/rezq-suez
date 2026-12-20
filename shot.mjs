import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:900, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,800));
// open first job card
const opened = await p.evaluate(()=>{ const c=[...document.querySelectorAll('button,a')].find(n=>/قدّم|التفاصيل|شوف/.test(n.textContent)&&n.offsetParent); if(c){c.click(); return c.textContent.trim();} return null;});
await new Promise(r=>setTimeout(r,700));
// go through steps to the apply actions
for (let i=0;i<3;i++){
  await p.evaluate(()=>{ const el=[...document.querySelectorAll('button')].find(n=>/^(التالي|قدّم|كمّل)/.test(n.textContent.trim())&&n.offsetParent); if(el) el.click(); });
  await new Promise(r=>setTimeout(r,400));
}
const info = await p.evaluate(()=>{
  const btns=[...document.querySelectorAll('button,a')].filter(n=>n.offsetParent&&/انسخ/.test(n.textContent));
  return { found: btns.map(n=>({t:n.textContent.trim(), r:n.getBoundingClientRect().toJSON()})), body: document.body.innerText.slice(0,400) };
});
console.log(JSON.stringify(info.found,null,1));
console.log('---'); console.log(info.body.replace(/\n+/g,' / '));
await p.screenshot({ path:'/downloads/rezq/12-single-copy-button.png', fullPage:false });
await b.close();
