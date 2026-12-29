const fixture = require('./fixture.cjs');
const fs = require('node:fs');
(async()=>{
  const {browser,root,close}=await fixture();
  try {
    fs.mkdirSync('results',{recursive:true});
    console.log('Browser',browser.version());
    const p=await browser.newPage({viewport:{width:1280,height:800},locale:'ko-KR',timezoneId:'Asia/Seoul'});
    await p.goto(root);
    console.log('TITLE',await p.title());
    await p.screenshot({path:'results/smoke.jpg'});
  } finally {await close()}
})().catch(e=>{console.error(e);process.exitCode=1})