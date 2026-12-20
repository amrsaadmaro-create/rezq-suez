import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const tabs = ['بياناتي','سيرتي','الوظايف','شغلني','للشركات','متابعة','شكوى'];
for (const width of [360, 390]) {
  const p = await (await b.createBrowserContext()).newPage();
  await p.setViewport({ width, height:1200, isMobile:true, hasTouch:true });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e).slice(0,80)));
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
  await new Promise(r=>setTimeout(r,800));
  for (const tab of tabs) {
    await p.evaluate((t)=>{ const b=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()===t); if(b) b.click(); }, tab);
    await new Promise(r=>setTimeout(r,600));
    const info = await p.evaluate(()=>({ scroll: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
    console.log(width, tab, JSON.stringify(info));
  }
  console.log(width, 'ERRORS:', JSON.stringify(errs.slice(0,2)));
  await p.close();
}
await b.close();
