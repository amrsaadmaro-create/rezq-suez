import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:390, height:1000, isMobile:true, hasTouch:true });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
const chips = await p.evaluate(()=>{ const g=[...document.querySelectorAll('*')].find(n=>n.textContent.trim()==='المنطقة'); return null;});
const areaChips = await p.evaluate(()=>[...document.querySelectorAll('button')].filter(n=>n.offsetParent).map(n=>n.textContent.trim()).filter(t=>['السويس','السخنة','الأدبية','رأس سدر','الأربعين','عتاقة','فيصل','الجناين'].includes(t)));
console.log('AREA CHIPS:', JSON.stringify(areaChips));
async function search(q){
  await p.evaluate(()=>{ const inp=[...document.querySelectorAll('input')].find(n=>n.offsetParent); if(inp){const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(inp,''); inp.dispatchEvent(new Event('input',{bubbles:true}));} });
  await new Promise(r=>setTimeout(r,250));
  await p.evaluate((q)=>{ const inp=[...document.querySelectorAll('input')].find(n=>n.offsetParent); const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(inp,q); inp.dispatchEvent(new Event('input',{bubbles:true})); }, q);
  await new Promise(r=>setTimeout(r,450));
  return await p.evaluate(()=>{ const m=document.body.innerText.match(/(\d+)\s*وظيفة/); return m?m[1]:'?'; });
}
for (const q of ['محاسب','اداري','أمن','صيانة','سائق','إيفا']) console.log(q, '->', await search(q), 'jobs');
await search('محاسب');
await p.screenshot({ path:'/downloads/rezq/13-search-areas.png' });
await b.close();
