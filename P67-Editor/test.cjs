const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
 const p=await browser.newPage({viewport:{width:1320,height:830}});p.setDefaultTimeout(15000);
 const errors=[];p.on('pageerror',e=>{console.log(e.message,e.stack?.slice(0,220));errors.push(e.message)});
 fs.mkdirSync('check',{recursive:true});
 await p.goto(pathToFileURL('../BITLUS-P67-Editor.html').href);
 await p.screenshot({path:'check/start.jpg'});await p.waitForSelector('#save:enabled');
 const view=p.frames()[1],digest=()=>{let c=document.querySelector('#screen'),d=c.getContext('2d').getImageData(0,0,1920,1080).data,h=0;for(let i=0;i<d.length;i+=263)h=(Math.imul(31,h)+d[i])|0;return h};
 let hashes=[];
 for(let i=0;i<4;i++){
  await p.locator('nav button').nth(i).click();
  const before=await view.evaluate(digest);
  const b64=await p.evaluate(i=>{let c=document.createElement('canvas');c.width=400;c.height=350;let g=c.getContext('2d');g.fillStyle=['#ffcdee','#f33','#ffec11','#44cfff'][i];g.font='bold 200px Arial';g.fillText('X'+i,50,210);return c.toDataURL().split(',')[1]},i);
  await p.setInputFiles('#file',{name:'trial.png',mimeType:'image/png',buffer:Buffer.from(b64,'base64')});
  await p.waitForSelector('nav button.active.done');
  assert.notEqual(before,await view.evaluate(digest));
  await p.locator('#size').evaluate(e=>{e.value=117;e.dispatchEvent(new Event('input'))});
  await p.waitForTimeout(280);hashes.push(await view.evaluate(digest));console.log(i,before,hashes[i]);
  await p.screenshot({path:'check/'+i+'.jpg'});
 }
 const download=async(btn,file)=>{let event=p.waitForEvent('download');await p.click(btn);await (await event).saveAs('check/'+file)};
 await download('#save','custom.html');await download('#still','still.png');
 await p.click('#reset');await p.waitForSelector('nav button.active:not(.done)');
 await p.click('#play');await p.waitForTimeout(800);assert.ok(+await p.inputValue('#timeline')>2280);
 await p.goto(pathToFileURL('check/custom.html').href);
 await p.waitForFunction(()=>typeof edImages!=='undefined'&&edImages.second!==undefined);
 for(const [i,n] of [228,2070,2208,2280].entries()){
  await p.evaluate(n=>seek(n),n);let actual=await p.evaluate(digest);console.log('export',i,actual);assert.equal(actual,hashes[i])
 }
 await p.click('#toggle');await p.waitForTimeout(600);assert.ok(await p.evaluate(()=>media.currentTime>38));assert.deepEqual(errors,[]);console.log('OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
