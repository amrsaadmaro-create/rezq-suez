import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1800));
const before = await p.evaluate(() => ({ h: document.documentElement.scrollHeight, title: document.title, h1: document.querySelector('h1')?.textContent }));
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,900));
const out = await p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const navTop = nav ? Math.round(nav.getBoundingClientRect().top) : null;
  const anchors = [...document.querySelectorAll('a')].map(a => a.getAttribute('href') || '');
  const chip = [...document.querySelectorAll('.sj-source-link')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') }));
  const verifyBtn = [...document.querySelectorAll('button, a')].find(x => /حدّث التحقق/.test(x.textContent));
  const vr = verifyBtn ? verifyBtn.getBoundingClientRect() : null;
  return {
    navTop, googleLinks: anchors.filter(h => /docs\.google\.com/.test(h)).length,
    chip, verifyVisible: vr ? (vr.bottom <= navTop) : 'not-found',
    verifyRect: vr ? { top: Math.round(vr.top), bottom: Math.round(vr.bottom) } : null,
    scrollY: Math.round(window.scrollY), maxScroll: Math.round(document.documentElement.scrollHeight - window.innerHeight),
  };
});
await p.screenshot({ path: '/downloads/rezq/V1-live-390-bottom.png' });
await b.close();
console.log(JSON.stringify({before, out}, null, 1));
