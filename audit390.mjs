import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const routes = [['jobs','/'],['job','/job/emp-RZ-1221-09'],['profile','/register'],['cv','/cv'],['apps','/follow'],['seekers','/seekers'],['employer','/employer']];
const results = {};
for (const [name, route] of routes) {
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#' + route, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,1200));
  for (let i=0;i<4;i++) {
    const clicked = await p.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find(x => /تخطي|تخطى/.test(x.textContent) && x.offsetParent);
      if (btn) { btn.click(); return true; } return false;
    });
    if (!clicked) break;
    await new Promise(r=>setTimeout(r,400));
  }
  await new Promise(r=>setTimeout(r,500));
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await new Promise(r=>setTimeout(r,700));
  results[name] = await p.evaluate(() => {
    const nav = document.querySelector('.bottom-nav');
    const navTop = nav ? Math.round(nav.getBoundingClientRect().top) : null;
    let maxBottom = 0, who = '';
    document.querySelectorAll('#root *').forEach(el => {
      if (nav && (el === nav || nav.contains(el) || el.contains(nav))) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
      const r = el.getBoundingClientRect();
      if (r.height < 2 || r.width < 2) return;
      if (r.bottom > maxBottom) { maxBottom = r.bottom; who = (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName) + ' :: ' + (el.textContent||'').trim().slice(0,40); }
    });
    const anchors = [...document.querySelectorAll('a')].map(a => a.getAttribute('href')||'');
    return { navTop, lastBottom: Math.round(maxBottom), who, clears: navTop ? Math.round(maxBottom) <= navTop : null,
      gap: navTop ? Math.round(navTop - maxBottom) : null,
      atBottom: Math.round(window.scrollY) >= Math.round(document.documentElement.scrollHeight - window.innerHeight) - 2,
      googleLinks: anchors.filter(h => /docs\.google\.com/.test(h)).length,
      docH: document.documentElement.scrollHeight };
  });
  await p.screenshot({ path: `/downloads/rezq/W-390-${name}.png` });
}
await b.close();
console.log(JSON.stringify(results, null, 1));
