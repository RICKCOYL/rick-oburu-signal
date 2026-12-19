const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [1120,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?812:710},colorScheme:width===390?'dark':'light',reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(__dirname+'/index.html').href);
  await p.waitForFunction(()=>!document.getAnimations().length);
  for(const action of ['retry','new']){
   await p.click('#'+action);
   await p.waitForFunction(()=>document.querySelector('#count .counter').getAnimations({subtree:true}).length>0);
   const active=await p.evaluate(()=>new Promise(resolve=>{
    function inspect(){
     const animations=document.querySelector('.results').getAnimations({subtree:true});
     if(!animations.some(a=>a.effect.target.matches('.paper')))return requestAnimationFrame(inspect);
     for(const a of animations){
      a.pause();a.currentTime=a.effect.target.matches('.counter>span')?95:340;
     }
     resolve(animations.map(a=>a.effect.target.className.baseVal||a.effect.target.className));
    }
    inspect();
   }));
   assert.equal(active.filter(c=>c==='paper').length,action==='retry'?1:2);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/print-'+width+'-'+action+'.png'});
   await p.evaluate(()=>document.getAnimations().forEach(a=>a.play()));
   await p.waitForTimeout(820);
  }
  assert.deepEqual(await p.locator('.value').allTextContents(),['3 receipts','2 receipts']);
  await p.click('#reset');
  await p.waitForTimeout(500);
  assert.deepEqual(await p.locator('.value').allTextContents(),['1 receipt','1 receipt']);
  assert.equal(await p.locator('[data-old]').count(),0);
  assert.deepEqual(errors,[]);
  console.log(width,'printing passed');
 }
 }finally{await browser.close()}
})()
