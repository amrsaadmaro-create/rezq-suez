import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out = {};
let p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/#/job/emp-RZ-1221-09?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1500));
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise(r=>setTimeout(r,800));
out.bottom390 = await p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const navTop = nav ? Math.round(nav.getBoundingClientRect().top) : null;
  const anchors = [...document.querySelectorAll('a')].map(a => a.getAttribute('href') || '');
  const chip = [...document.querySelectorAll('.sj-source-link')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') }));
  const verifyBtn = [...document.querySelectorAll('button')].find(x => /حدّث التحقق/.test(x.textContent));
  const vr = verifyBtn ? verifyBtn.getBoundingClientRect() : null;
  return {
    navTop, googleLinks: anchors.filter(h => /docs\.google\.com/.test(h)).length,
    chip, verifyVisible: vr ? (vr.bottom <= navTop) : 'not-found',
    verifyRect: vr ? { top: Math.round(vr.top), bottom: Math.round(vr.bottom) } : null,
    scrollY: Math.round(window.scrollY), maxScroll: Math.round(document.documentElement.scrollHeight - window.innerHeight),
  };
});
await p.screenshot({ path: '/downloads/rezq/V1-live-390-bottom.png' });
await p.close();
p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1500));
out.wide = await p.evaluate(() => {
  const anchors = [...document.querySelectorAll('a')].map(a => a.getAttribute('href') || '');
  return { googleLinks: anchors.filter(h => /docs\.google\.com/.test(h)).length, rootWidth: Math.round(document.querySelector('#root')?.getBoundingClientRect().width || 0) };
});
await p.screenshot({ path: '/downloads/rezq/V2-live-1920.png' });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1200));
out.wideJob = await p.evaluate(() => [...document.querySelectorAll('.sj-source-link')].map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })));
await p.screenshot({ path: '/downloads/rezq/V3-live-1920-job.png' });
await b.close();
console.log(JSON.stringify(out, null, 1));
