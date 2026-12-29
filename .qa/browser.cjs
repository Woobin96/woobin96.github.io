const fixture = require('./fixture.cjs');
const fs = require('node:fs');
const failures=[], errors=[];
const check=(name,ok,detail='')=>{
  console.log(ok?'PASS':'FAIL',name,JSON.stringify(detail));
  if(!ok)failures.push(name);
};
(async()=>{
const {browser,root,close}=await fixture();
try {
  fs.mkdirSync('results',{recursive:true});
  console.log('Browser',browser.version());
  const sizes=[[1280,800],[1920,1080],[1440,900],[1024,768],[768,1024],[430,932],[390,844],[360,740]];
  const context=await browser.newContext({locale:'ko-KR',timezoneId:'Asia/Seoul',acceptDownloads:true});
  const p=await context.newPage();
  p.setDefaultTimeout(5500);
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',resp=>{if(resp.status()>=400)errors.push(resp.url())});
  const role=(type,name)=>p.getByRole(type,{name,exact:true});
  const nav=target=>p.locator('nav a[href="#'+target+'"]').click();
  const key=k=>p.keyboard.press(k);
  const shot=async name=>{
    const jpeg = await p.screenshot({path:'results/'+name+'.jpg',quality:80});
    if (['before-1280','before-390','after-1280','after-390','cases-1280','jira-360','tools-390','tools-1280','career-1280','lead-1280','cases-390'].includes(name)) {
      for(const part of jpeg.toString('base64').match(/.{1,6000}/g))console.log('SCREEN '+name+' '+part);
    }
  };
  const digits=()=>p.locator('.stats .digits').allTextContents();
  const settle=()=>p.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.timeline!==document.timeline));
  const card=selector=>p.locator(selector).first();
  const closePanel=async (mode='button')=>{
    if(mode==='button')await p.locator('dialog[open] .dialog-bar button').last().click();
    else if(mode==='esc')await key('Escape');
    else await p.mouse.click(3,3);
    await p.waitForFunction(()=>!document.querySelector('dialog[open]'));
    await settle();
  };
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    if([1280,390].includes(width)){
      await p.goto(root+'before-index.html');
      await shot('before-'+width);
    }
    await p.goto(root);
    const frames=await p.evaluate(async()=>{
      const records=[]; const start=performance.now();
      while(performance.now()-start<1620){
        await new Promise(requestAnimationFrame);
        const stats=document.querySelector('.stats');
        records.push([Math.round(performance.now()-start),...Array.from(stats.querySelectorAll('.digits'),n=>n.textContent),stats.getBoundingClientRect().height]);
      }
      return records;
    });
    const end=frames.at(-1);
    const n=await p.evaluate(()=> {
      const [y,m]=document.querySelector('#as-of').textContent.split('.').map(Number);
      const qa=12*(y-2024)+m-3,lead=12*(y-2025)+m-4;
      return [24+qa,qa,lead].flatMap(x=>[Math.floor(x/12),x%12]).map(String);
    });
    check('motion-'+width,frames.some(a=>a[7]!=='2,062') && frames.every((a,i)=>[1,3,5].every(j=>Number(a[j+1])<12 && (!i || Number(a[j])*12+Number(a[j+1])>=Number(frames[i-1][j])*12+Number(frames[i-1][j+1])))) && end.slice(1,8).join('|')===n.concat('2,062').join('|') && new Set(frames.map(f=>f[8])).size===1,[frames[0],end]);
    const layout=await p.evaluate(()=>{
      const doc=document.documentElement;
      const tooWide=[...document.querySelectorAll('header nav,main section,main article,footer,.stats>div,.intro h1,.log-summary,.flow')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className||el.tagName);
      return [doc.scrollWidth-doc.clientWidth,tooWide,document.querySelector('.basis').getBoundingClientRect().bottom];
    });
    check('layout-'+width,layout[0]<=1&&!layout[1].length,layout);
    if([1280,390,360,768].includes(width))await shot('after-'+width);
    if([1280,390].includes(width)){
      await nav('career');
      await p.waitForFunction(()=>document.querySelector('#career .row.entered'));
      const reveal=await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='enter').length);
      await settle();
      check('reveal-'+width,reveal>0,reveal);
      await shot('career-'+width);
      if(width===1280) {
        await nav('leadership');
        await p.waitForFunction(()=>document.querySelector('.lead-summary .digits').textContent==='5');
        await shot('lead-1280');
      }
      await nav('connected');
      await p.waitForFunction(()=>document.querySelector('#connected article.entered'));
      await settle();
      check('case-visible-'+width,await p.locator('#connected article').first().evaluate(el=>getComputedStyle(el).opacity==='1'&&getComputedStyle(el.closest('section')).opacity==='1'));
      await shot('cases-'+width);
      const progress=await p.evaluate(()=>[document.querySelector('.reading-progress').getBoundingClientRect().width/document.querySelector('header').clientWidth,window.scrollY/(document.documentElement.scrollHeight-innerHeight),document.querySelector('[aria-current]')?.hash]);
      check('nav-progress-'+width,Math.abs(progress[0]-progress[1])<.005&&progress[2]==='#connected',progress);
      await nav('ai');
      await p.waitForFunction(()=>document.querySelector('.log-summary .digits')?.textContent==='5');
      await shot('tools-'+width);
      check('log-'+width,(await p.locator('.log-summary .digits').allTextContents()).join()=='5,520,91');
      await key('End');
      await p.waitForFunction(()=>Math.abs(document.querySelector('.reading-progress').getBoundingClientRect().width-document.querySelector('header').clientWidth)<2);
      await role('link','맨 위로 ↑').click();
      check('return-'+width,(await digits()).at(-1)==='2,062' && await p.evaluate(()=>scrollY===0));
    }
  }
  await p.setViewportSize({width:1280,height:800});
  await nav('achievements');await settle();
  const first=card('.showcase article');
  await first.hover();
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.showcase article')).transform.includes('-3)'));
  check('hover',await first.evaluate(el=>getComputedStyle(el).boxShadow!=='none'));
  await first.click({position:{x:40,y:51}});
  check('card',p.url().endsWith('#connected'));
  await nav('top');
  await p.locator('nav .brand').focus();
  await p.keyboard.press('Tab');
  check('keyboard',await p.evaluate(()=>document.activeElement.hash==='#achievements'));
  for(const loc of await p.locator('a[download]').all()){
    const [download]=await Promise.all([p.waitForEvent('download'),loc.click()]);
    const data=fs.readFileSync(await download.path());
    check('resume',data.equals(fs.readFileSync('woobin-qa-resume.pdf'))&&data.toString('ascii',0,5)==='%PDF-',[download.suggestedFilename(),data.length,await loc.getAttribute('href')]);
  }
  for(const width of [1280,360]){
    await p.setViewportSize({width,height:800});
    await p.goto(root);
    const launchers=await p.locator('.open-case').all();
    for(const [i,button] of launchers.entries()){
      const id=await button.getAttribute('aria-controls');
      await button.evaluate(el=>el.scrollIntoView({block:'center'}));await settle();
      await button.focus();
      const origin=await p.evaluate(()=>scrollY);
      if(i===0)await key('Enter');else await button.click();
      const dialog=p.locator('dialog[open]');
      await dialog.waitFor();
      const initial=await dialog.evaluate(d=>[d.id,d.contains(document.activeElement),getComputedStyle(document.documentElement).overflow,d.querySelector('.dialog-body').scrollWidth-d.querySelector('.dialog-body').clientWidth]);
      check('dialog-'+width+'-'+id,initial[0]===id&&initial[1]&&initial[2]==='hidden'&&initial[3]<=1,initial);
      if(i===0){
        await p.waitForTimeout(400);
        const fraction=await dialog.evaluate(d=>[d.querySelector('.digits').textContent,parseFloat(getComputedStyle(d.querySelector('.issue-bar')).transform.split('(')[1])]);
        check('synced-'+width,Math.abs(Number(fraction[0].replace(',',''))/2062-fraction[1])<.01&&fraction[1]>0&&fraction[1]<1,fraction);
        await p.waitForFunction(()=>document.querySelector('dialog[open] .digits').textContent==='2,062');
        await shot('jira-'+width);
        await key('Tab');await key('End');
        await p.waitForFunction(()=>document.querySelector('dialog[open] tfoot .digits').textContent==='2,062');
        check('scroll-locked-'+width,await p.evaluate(y=>window.scrollY===y&&document.querySelector('dialog[open] .dialog-body').scrollTop>0,origin));
      }
      for(const img of await dialog.locator('img').all()){
        await img.scrollIntoViewIfNeeded();
        await img.evaluate(el=>el.decode());
      }
      if(i===1){
        await dialog.locator('.visual-link').first().click();
        await p.locator('#case-zoom[open]').waitFor();
        await key('Escape');
        await p.locator('#case-zoom[open]').waitFor({state:'detached'});
        check('nested-zoom',await dialog.count()===1);
      }
      await closePanel(['esc','outside','button'][i%3]);
      check('restore-'+id,await button.evaluate(el=>document.activeElement===el));
      if(!i){
        await button.click();
        check('replay',await dialog.locator('.digits').first().innerText()!=='2,062');
        await closePanel();
      }
    }
    for(const trigger of await p.locator('.tool-preview').all()){
      await trigger.click();await p.locator('#case-zoom[open] img').evaluate(img=>img.decode());await closePanel();
    }
    check('images-'+width,await p.evaluate(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0)));
  }
  await p.setViewportSize({width:1280,height:800});
  await p.goto(root);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>!document.querySelector('.prepare-enter'));
  check('end-motion-early',(await digits()).at(-1)==='2,062');
  await p.goto(root);
  check('reduced-motion',(await digits()).at(-1)==='2,062');
  await nav('ai');
  check('reduced-motion-tools',(await p.locator('.log-summary .digits').allTextContents()).join()==='5,520,91'&&await p.evaluate(()=>!document.getAnimations().some(a=>a.animationName==='enter')));
  await p.goto(root+'cases.html#connected');
  await p.locator('#case-connected[open]').waitFor();
  await closePanel('esc');
  check('legacy',p.url()===root+'#connected',p.url());
  check('console',!errors.length,errors);
  const touch=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  await touch.goto(root);
  await touch.locator('nav a[href="#ai"]').tap();
  await touch.locator('.tool-preview').first().tap();
  await touch.locator('#case-zoom[open] img').evaluate(el=>el.decode());
  await touch.locator('#case-zoom .dialog-bar button').tap();
  check('mobile-touch',await touch.locator('dialog[open]').count()===0);
  await touch.close();
}finally{await close()}
if(failures.length)throw Error(failures.join(', '));
})().catch(e=>{console.error(e);process.exitCode=1});
