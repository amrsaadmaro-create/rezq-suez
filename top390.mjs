import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1800));
const info = await p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const navTop = Math.round(nav.getBoundingClientRect().top);
  const btns = [...document.querySelectorAll('button')].map(x => ({ t: x.textContent.trim().slice(0,20), top: Math.round(x.getBoundingClientRect().top) })).filter(x=>x.top>500 && x.top<900);
  return { navTop, btns, docH: document.documentElement.scrollHeight };
});
await p.screenshot({ path: '/downloads/rezq/V0-live-390-top.png' });
await b.close();
console.log(JSON.stringify(info, null, 1));
