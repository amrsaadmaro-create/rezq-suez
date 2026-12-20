import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1200, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,120)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
// refresh control
const before = await p.evaluate(()=>document.querySelector('.file-refresh-when')?.textContent.trim());
await p.evaluate(()=>{ const b=document.querySelector('.file-refresh-btn'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,2500));
const after = await p.evaluate(()=>document.querySelector('.file-refresh-when')?.textContent.trim());
console.log('REFRESH:', before, '->', after);
for (const tab of ['بياناتي','سيرتي','الوظايف','شغلني','للشركات','متابعة','شكوى']) {
  await p.evaluate((t)=>{ const b=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()===t); if(b) b.click(); }, tab);
  await new Promise(r=>setTimeout(r,700));
  const info = await p.evaluate(()=>{
    const overflow = document.documentElement.scrollWidth > 360;
    const tiny = [...document.querySelectorAll('button,a')].filter(n=>n.offsetParent && n.getBoundingClientRect().height>0 && n.getBoundingClientRect().height<40).length;
    return { overflow, tiny };
  });
  console.log(tab, JSON.stringify(info));
}
// empty field message
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='الوظايف'); if(b) b.click(); });
await new Promise(r=>setTimeout(r,700));
await p.evaluate(()=>{ const rows=[...document.querySelectorAll('.sj-frow')]; const zero=rows.find(r=>/برمجة وشبكات/.test(r.textContent)); if(zero) zero.click(); });
await new Promise(r=>setTimeout(r,700));
const empty = await p.evaluate(()=>{ const el=document.querySelector('.sj-empty-red'); return el ? {text: el.textContent.trim(), color: getComputedStyle(el).color} : null; });
console.log('EMPTY:', JSON.stringify(empty));
console.log('PAGE ERRORS:', JSON.stringify(errs.slice(0,3)));
await p.screenshot({ path:'/downloads/rezq/23-sweep.png' });
await b.close();
