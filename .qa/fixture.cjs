const {chromium}=require('playwright-core');
const fs=require('fs');
const root='http://127.0.0.1:8850/';
async function fixture(){
 const server=require('http').createServer((req,res)=>{
   const file=new URL(req.url,root).pathname.slice(1)||'index.html';
   if (!/^(assets\/)?[\w.-]+\.(html|css|js|svg|ico|pdf|webp|png)$/.test(file)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
   const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',ico:'image/x-icon',pdf:'application/pdf',png:'image/png',webp:'image/webp'};
   res.writeHead(200,{'Content-Type':types[file.split('.').pop()]});res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(8850,'127.0.0.1',r));
 try{
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:20000});
 return {browser,server,root,close:async()=>{await browser.close(); server.close()}};
 }catch(e){server.close();throw e}
}
module.exports=fixture;

