import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage']});
const p = await b.newPage(); await p.setViewport({width:390,height:844});
const url='https://amrsaadmaro-create.github.io/rezq-suez/?z='+Date.now();
await p.goto(url,{waitUntil:'networkidle2',timeout:45000});
await new Promise(r=>setTimeout(r,2500));
await p.evaluate(()=>{localStorage.setItem('rezq.skip.v1','1');localStorage.setItem('rezq.onboarded.v1','true');});
await p.goto(url+'&r=11#/jobs',{waitUntil:'networkidle2',timeout:45000});
await new Promise(r=>setTimeout(r,6000));
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='تخطي'); if(x)x.click();});
await new Promise(r=>setTimeout(r,1200));
// search box: type FLEX
const res = await p.evaluate(async()=>{
  const inp=document.querySelector('input');
  if(inp){inp.focus(); inp.value='FLEX'; inp.dispatchEvent(new Event('input',{bubbles:true}));}
  await new Promise(r=>setTimeout(r,1500));
  return [...document.querySelectorAll('.sj-contact')].map(e=>({t:e.textContent,w:Math.round(e.getBoundingClientRect().width),sw:e.scrollWidth,cw:Math.round(e.closest('.sj-card').getBoundingClientRect().width)})).filter(x=>x.t.includes('@'));
});
console.log(JSON.stringify(res,null,1));
await b.close();
