import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const refs = ['RZ-1221-173','RZ-1221-144'];
const out = {};
for (const ref of refs) {
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-' + ref, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,1300));
  for (let i=0;i<4;i++) {
    const clicked = await p.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find(x => /تخطي|تخطى/.test(x.textContent) && x.offsetParent);
      if (btn) { btn.click(); return true; } return false;
    });
    if (!clicked) break;
    await new Promise(r=>setTimeout(r,350));
  }
  await new Promise(r=>setTimeout(r,400));
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await new Promise(r=>setTimeout(r,700));
  out[ref] = await p.evaluate(() => {
    const nav = document.querySelector('.bottom-nav');
    const navTop = Math.round(nav.getBoundingClientRect().top);
    const vb = [...document.querySelectorAll('button, a')].find(x => /حدّث التحقق/.test(x.textContent));
    const r = vb ? vb.getBoundingClientRect() : null;
    let maxBottom = 0, who = '';
    document.querySelectorAll('#root *').forEach(el => {
      if (el === nav || nav.contains(el) || el.contains(nav)) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
      const b = el.getBoundingClientRect();
      if (b.height < 2 || b.width < 2) return;
      if (b.bottom > maxBottom) { maxBottom = b.bottom; who = (typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName); }
    });
    return { navTop, docH: document.documentElement.scrollHeight, lastBottom: Math.round(maxBottom), who,
      verify: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), fullyAbove: Math.round(r.bottom) <= navTop } : 'not-found',
      scrolled: Math.round(window.scrollY) };
  });
  await p.screenshot({ path: `/downloads/rezq/X-390-short-${ref}.png` });
}
await b.close();
console.log(JSON.stringify(out, null, 1));
