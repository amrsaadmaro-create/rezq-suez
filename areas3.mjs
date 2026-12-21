import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim().startsWith('الوظايف')); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
const chips = await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>!b.closest('.sj-card')).map(b=>b.innerText.replace(/\n/g,'·').trim()).slice(0,40));
console.log('CHIPS', JSON.stringify(chips));
const res=[];
for (const a of ['السخنة','عتاقة','الأدبية','الأربعين','فيصل','الجناين','السويس']) {
  const c = await p.evaluate((name)=>{ const b=[...document.querySelectorAll('button')].filter(x=>!x.closest('.sj-card')).find(x=>x.innerText.trim().split('\n')[0].trim()===name); if(!b) return 'NO'; b.click(); return 'ok'; }, a);
  await new Promise(r=>setTimeout(r,800));
  const n = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
  const head = await p.evaluate(()=>{ const m=document.body.innerText.match(/(\d+)\s*وظيفة متاحة/); return m?m[1]:'?'; });
  res.push(`${a}: ${c} cards=${n} total=${head}`);
}
console.log(res.join('\n'));
await p.screenshot({path:'/downloads/rezq/N3-area-filter.png'});
await b.close(); process.exit(0);
