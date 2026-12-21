import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rezq.onboarded.v1','true'); }catch(e){} });
await p.goto('https://amrsaadmaro-create.github.io/rezq-suez/',{waitUntil:'domcontentloaded'});
await new Promise(r=>setTimeout(r,8500));
await p.evaluate(()=>{ const n=[...document.querySelectorAll('button,a,div[role=button]')].find(e=>e.innerText.trim().startsWith('الوظايف')); if(n) n.click(); });
await new Promise(r=>setTimeout(r,1200));
const info = await p.evaluate(()=>{
  const el=[...document.querySelectorAll('*')].find(e=>e.children.length===0 && e.innerText && e.innerText.trim()==='السخنة');
  if(!el) return 'NOT_FOUND';
  let node=el; const chain=[];
  for(let i=0;i<4 && node;i++){ chain.push(node.tagName+'.'+String(node.className).slice(0,30)); node=node.parentElement; }
  return chain.join(' < ');
});
console.log('CHAIN', info);
const res=[];
for (const a of ['السخنة','عتاقة','الأدبية','رأس سدر','الأربعين','فيصل','الجناين','السويس']) {
  const c = await p.evaluate((name)=>{
    const el=[...document.querySelectorAll('*')].find(e=>e.children.length===0 && e.innerText && e.innerText.trim()===name);
    if(!el) return 'NO';
    let node=el; for(let i=0;i<4;i++){ if(node.tagName==='BUTTON'||node.getAttribute('role')==='button'||node.tagName==='A'){ node.click(); return 'clicked-'+node.tagName; } node=node.parentElement; }
    el.click(); return 'leaf-click';
  }, a);
  await new Promise(r=>setTimeout(r,800));
  const n = await p.evaluate(()=>document.querySelectorAll('.sj-list .sj-card').length);
  const head = await p.evaluate(()=>{ const m=document.body.innerText.match(/(\d+)\s*وظيفة متاحة/); return m?m[1]:'?'; });
  res.push(`${a}: ${c} cards=${n} total=${head}`);
}
console.log(res.join('\n'));
await b.close(); process.exit(0);
