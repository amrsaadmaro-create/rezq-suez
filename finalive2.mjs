import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const out = {};
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const shots = [['job','/job/emp-RZ-1221-09'],['jobs','/'],['apps','/follow']];
for (const [name, route] of shots) {
  await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#' + route, { waitUntil: 'networkidle2' });
  await new Promise(r=>setTimeout(r,1500));
  for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
  await new Promise(r=>setTimeout(r,400));
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await new Promise(r=>setTimeout(r,600));
  out['390-'+name] = await p.evaluate(() => {
    const nav = document.querySelector('.bottom-nav');
    const nr = nav.getBoundingClientRect();
    let maxBottom = 0, who = '';
    document.querySelectorAll('#root *').forEach(el => {
      if (el === nav || nav.contains(el) || el.contains(nav)) return;
      const cs = getComputedStyle(el);
      if (cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed') return;
      const r = el.getBoundingClientRect();
      if (r.height < 2 || r.width < 2) return;
      if (r.bottom > maxBottom) { maxBottom = r.bottom; who = (typeof el.className==='string'?'.'+el.className.split(' ')[0]:el.tagName); }
    });
    return { navTop: Math.round(nr.top), navFlush: Math.round(nr.bottom) === window.innerHeight, lastBottom: Math.round(maxBottom), who, clearance: Math.round(nr.top - maxBottom),
      google: [...document.querySelectorAll('a')].filter(a=>/docs\.google\.com/.test(a.getAttribute('href')||'')).length,
      chip: [...document.querySelectorAll('.sj-source-link')].map(a=>({t:a.textContent.trim(), h:a.getAttribute('href')})) };
  });
  await p.screenshot({ path: `/downloads/rezq/F1-live-390-${name}-bottom.png` });
}
await p.close();
const w = await b.newPage();
await w.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await w.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random(), { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1600));
await w.evaluate(() => window.scrollTo(0, 0));
await new Promise(r=>setTimeout(r,500));
out['1920-home'] = await w.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const nr = nav.getBoundingClientRect();
  return { navTop: Math.round(nr.top), navW: Math.round(nr.width), navFlush: Math.round(nr.bottom) === window.innerHeight,
    rootW: Math.round(document.querySelector('#root').getBoundingClientRect().width),
    google: [...document.querySelectorAll('a')].filter(a=>/docs\.google\.com/.test(a.getAttribute('href')||'')).length };
});
await w.screenshot({ path: '/downloads/rezq/F2-live-1920-home.png' });
await w.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1400));
await w.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,600));
out['1920-job-bottom'] = await w.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const nr = nav.getBoundingClientRect();
  let maxBottom = 0;
  document.querySelectorAll('#root *').forEach(el => {
    if (el === nav || nav.contains(el) || el.contains(nav)) return;
    const cs = getComputedStyle(el);
    if (cs.display==='none'||cs.visibility==='hidden'||cs.position==='fixed') return;
    const r = el.getBoundingClientRect();
    if (r.height < 2 || r.width < 2) return;
    if (r.bottom > maxBottom) maxBottom = r.bottom;
  });
  return { navTop: Math.round(nr.top), navFlush: Math.round(nr.bottom) === window.innerHeight, clearance: Math.round(nr.top - maxBottom),
    chip: [...document.querySelectorAll('.sj-source-link')].map(a=>({t:a.textContent.trim(), h:a.getAttribute('href')})),
    google: [...document.querySelectorAll('a')].filter(a=>/docs\.google\.com/.test(a.getAttribute('href')||'')).length };
});
await w.screenshot({ path: '/downloads/rezq/F3-live-1920-job.png' });
await b.close();
console.log(JSON.stringify(out, null, 1));
