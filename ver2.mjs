import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:1000, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
async function run(q){
  await p.evaluate((q)=>{ const inp=[...document.querySelectorAll('input')].find(n=>n.offsetParent); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(inp,q); inp.dispatchEvent(new Event('input',{bubbles:true})); }, q);
  await new Promise(r=>setTimeout(r,500));
  const t = await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' / '));
  const cards = (t.match(/قدّم/g)||[]).length;
  return { cards, head: t.slice(t.indexOf('نسخة تجريبية'), t.indexOf('نسخة تجريبية')+120) };
}
for (const q of ['','محاسب','اداري','أمن','صيانة','سائق','إيفا','زززز']) { const r = await run(q); console.log(JSON.stringify(q), '=> cards:', r.cards, '|', r.head); }
await b.close();
