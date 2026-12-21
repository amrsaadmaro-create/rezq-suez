import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/?v=' + Math.random() + '#/job/emp-RZ-1221-09', { waitUntil: 'networkidle2' });
await new Promise(r=>setTimeout(r,1400));
for (let i=0;i<4;i++) { const c = await p.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>/تخطي|تخطى/.test(x.textContent)&&x.offsetParent); if(btn){btn.click();return true;} return false;}); if(!c) break; await new Promise(r=>setTimeout(r,350)); }
await new Promise(r=>setTimeout(r,500));
const read = () => p.evaluate(() => {
  const nav = document.querySelector('.bottom-nav');
  const r = nav.getBoundingClientRect();
  const cs = getComputedStyle(nav);
  const made = document.querySelector('.made-by');
  const mr = made ? made.getBoundingClientRect() : null;
  const root = document.querySelector('#root');
  return { navTop: Math.round(r.top), navH: Math.round(r.height), navPos: cs.position, navBottom: cs.bottom,
    madeTop: mr ? Math.round(mr.top) : null, madeBottom: mr ? Math.round(mr.bottom) : null,
    rootPadBottom: getComputedStyle(root).paddingBottom, rootH: Math.round(root.getBoundingClientRect().height),
    clientH: document.documentElement.clientHeight, innerH: window.innerHeight, scrollY: Math.round(window.scrollY),
    docH: document.documentElement.scrollHeight, bodyH: document.body.scrollHeight };
});
const atTop = await read();
await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise(r=>setTimeout(r,600));
const atBottom = await read();
await b.close();
console.log(JSON.stringify({atTop, atBottom}, null, 1));
