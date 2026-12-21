import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1400));
for (let i=0;i<4;i++) {
  const clicked = await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(x => /تخطي|تخطى/.test(x.textContent) && x.offsetParent);
    if (btn) { btn.click(); return true; } return false;
  });
  if (!clicked) break;
  await new Promise(r=>setTimeout(r,350));
}
await new Promise(r=>setTimeout(r,600));
const blocks = await p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const navTop = Math.round(nav.getBoundingClientRect().top);
  const out = [];
  document.querySelectorAll('#root *').forEach(el => {
    if (el === nav || nav.contains(el)) return;
    const cs = getComputedStyle(el);
    if (cs.display==='none'||cs.visibility==='hidden') return;
    const r = el.getBoundingClientRect();
    if (r.height < 8 || r.width < 40) return;
    if (!['DIV','SECTION','NAV','H1','H2','P','BUTTON'].includes(el.tagName)) return;
    if (r.top < 900 && r.top > -50) out.push({ tag: el.tagName, cls: (typeof el.className==='string'?el.className:'').slice(0,30), top: Math.round(r.top), bottom: Math.round(r.bottom), txt: (el.textContent||'').trim().slice(0,35) });
  });
  return { navTop, out: out.slice(0, 40) };
});
await p.screenshot({ path: '/downloads/rezq/Y1-390-job-top.png' });
await b.close();
console.log(JSON.stringify(blocks, null, 1));
