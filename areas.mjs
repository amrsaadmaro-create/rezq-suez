import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
let errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
const areas=['السويس','السخنة','الأدبية','رأس سدر','الأربعين','عتاقة','فيصل','الجناين','مكان غير مذكور'];
const out=[];
for (const a of areas) {
  const clicked = await p.evaluate((name)=>{ const b=[...document.querySelectorAll('button')].find(x=>{ const t=x.innerText.trim().split('\n')[0]; return t===name; }); if(!b) return false; b.click(); return true; }, a);
  await new Promise(r=>setTimeout(r,700));
  const n = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
  const head = await p.evaluate(()=>{ const m=document.body.innerText.match(/(\d+)\s*وظيفة متاحة/); return m?m[1]:'?'; });
  out.push(`${a}: clicked=${clicked} cards=${n} count=${head}`);
}
console.log(out.join('\n'));
console.log('ERRS', errs.join('|').slice(0,150));
await b.close(); process.exit(0);
