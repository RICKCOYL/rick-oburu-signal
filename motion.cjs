const assert=require('node:assert/strict');
(async()=>{const b=await require('playwright').chromium.launch({channel:'chrome'});try{
for(let width of [1120,390]){
const p=await b.newPage({viewport:{width,height:820},colorScheme:width===390?'dark':'light'});
p.on('pageerror',console.error);
await p.goto('file://'+__dirname+'/index.html');
await p.click('#retry');await p.waitForTimeout(650);
assert.equal(await p.locator('.packet:visible').count(),2);
if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/flight'+width+'.png'});
await p.waitForSelector('.blocked',{timeout:2500});await p.waitForTimeout(400);
if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/block'+width+'.png'});
const counts=()=>p.locator('.value').allTextContents();
assert.deepEqual(await counts(),['2 receipts','1 receipt']);
await p.click('#new');await p.waitForTimeout(1250);assert.deepEqual(await counts(),['3 receipts','2 receipts']);
await p.click('#retry');await p.click('#reset');await p.waitForTimeout(1300);assert.deepEqual(await counts(),['1 receipt','1 receipt']);console.log(width,'passed')
}}finally{await b.close()}})()
