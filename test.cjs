const pw=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const file=__dirname+'/index.html';
const server=require('node:http').createServer((req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(fs.readFileSync(file));
});
async function test(name,url){
 const browser=await pw[name].launch(name==='chromium'?{channel:'chrome'}:{});
 try{
 const page=await browser.newPage({colorScheme:'light',reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('file:')) errors.push(req.url())});
 const click=id=>page.locator('#'+id).click({timeout:3000});
 const check=async(a,b)=>assert.deepEqual(await page.locator('.value').allTextContents(),[a,b].map(n=>n+' receipt'+(n===1?'':'s')));
 await page.goto(require('node:url').pathToFileURL(file).href);
 await check(1,1);await click('retry');await check(2,1);await click('theme');
 await page.goto(url);
 await click('reset'); await click('retry');await check(2,1);
 for(let [width,height] of [[320,640],[390,812],[760,900],[768,600],[1120,700],[1440,900]]){
  await page.setViewportSize({width,height});
  for(let theme of ['light','dark']){
   await page.emulateMedia({colorScheme:theme});
   await page.waitForFunction(t=>document.querySelector('#theme').ariaPressed===String(t==='dark'),theme,{timeout:2500});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+width);
   if(name==='chromium'&&[390,1120].includes(width)){
    await page.evaluate(()=>document.fonts.ready);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+theme+'.png',fullPage:true});
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>(await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    assert.deepEqual(violations,[]);
   }
  }
 }
 await click('retry');await check(3,1);await click('new');await check(4,2);
 await click('retry');await check(5,2);await click('reset');
 await page.evaluate(()=>{for(let i=0;i<20;i++)document.querySelector('#retry').click()});
 await check(21,1);
 await page.locator('#reset').press('Enter');await check(1,1);
 await page.locator('#theme').press('Space');await page.reload();
 assert.equal(await page.locator('#theme').getAttribute('aria-pressed'),'false');
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}}));
 await page.reload();await click('theme');await click('new');await check(2,2);
 assert.deepEqual(errors,[]);console.log(name,'passed');
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',async()=>{
 for(let name of ['chromium','firefox','webkit'])try{await test(name,'http://127.0.0.1:'+server.address().port+'/')}catch(e){console.error(name,String(e.stack).slice(0,600));process.exitCode=1}
 server.close();
});
