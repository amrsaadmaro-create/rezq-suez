import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome-stable', headless:'new', args:['--no-sandbox','--disable-gpu']});
const p = await (await b.createBrowserContext()).newPage();
await p.setViewport({ width:360, height:1400, isMobile:true, hasTouch:true, deviceScaleFactor:2 });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/', { waitUntil:'networkidle0' });
await new Promise(r=>setTimeout(r,900));
await p.evaluate(()=>{ const t=[...document.querySelectorAll('button.sj-nav-link')].find(n=>n.textContent.trim()==='بياناتي'); if(t) t.click(); });
await new Promise(r=>setTimeout(r,700));
// add a skill and a computer skill, tick a licence
const added = await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.sj-cards')];
  const setV=(el,v)=>{ const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; s.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); };
  const skillInput=cards[0].querySelector('.sj-skill-input'); setV(skillInput,'انجليزي');
  [...cards[0].querySelectorAll('button')].find(b=>b.textContent.trim()==='أضف').click();
  const compInput=cards[1].querySelector('.sj-skill-input'); setV(compInput,'إكسل');
  [...cards[1].querySelectorAll('button')].find(b=>b.textContent.trim()==='أضف').click();
  const lic=[...document.querySelectorAll('.sj-license-chip')].find(c=>c.textContent.includes('خاصة')); if(lic) lic.click();
  return true;
});
await new Promise(r=>setTimeout(r,600));
const state = await p.evaluate(()=>({
  skills: [...document.querySelectorAll('.sj-skill-card')].map(c=>c.textContent.replace(/\s+/g,' ').trim()).slice(0,4),
  licences: [...document.querySelectorAll('.sj-license-chip.is-on')].map(c=>c.textContent.trim()),
  overflow: document.documentElement.scrollWidth > 360,
}));
console.log(JSON.stringify(state));
await p.evaluate(()=>{ const el=[...document.querySelectorAll('.file-label')].find(n=>n.textContent.includes('المهارات')); if(el) el.scrollIntoView({block:'start'}); });
await new Promise(r=>setTimeout(r,300));
await p.screenshot({ path:'/downloads/rezq/26-skills-360.png' });
await b.close();
