const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict');
const {crc32}=require('node:zlib');

function digest(){
 const d=document.querySelector('#screen').getContext('2d').getImageData(0,0,1920,1080).data;
 let h=0;
 for(let i=0;i<d.length;i+=263)h=(Math.imul(31,h)+d[i])|0;
 return h
}

// Check the ZIP from the central directory, independently of the browser writer.
function readPack(file){
 const zip=fs.readFileSync(file),end=zip.length-22,files={};
 assert.equal(zip.readUInt32LE(end),0x06054b50);
 let pos=zip.readUInt32LE(end+16);
 for(let i=0;i<zip.readUInt16LE(end+10);i++){
  assert.equal(zip.readUInt32LE(pos),0x02014b50);
  assert.equal(zip.readUInt16LE(pos+10),0); // Stored uncompressed
  const local=zip.readUInt32LE(pos+42),size=zip.readUInt32LE(pos+24);
  assert.equal(zip.readUInt32LE(local),0x04034b50);
  const length=zip.readUInt16LE(pos+28),name=zip.toString('utf8',pos+46,pos+46+length);
  assert.equal(name,zip.toString('utf8',local+30,local+30+length));
  const start=local+30+length,bytes=zip.subarray(start,start+size);
  assert.equal(crc32(bytes),zip.readUInt32LE(pos+16));
  assert.ok(!Object.hasOwn(files,name));files[name]=bytes;
  pos+=46+length
 }
 assert.equal(pos,end);
 return files
}

(async()=>{
 const executablePath=process.env.CHROME||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined);
 const browser=await chromium.launch({executablePath,headless:true,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await browser.newPage({viewport:{width:1320,height:870},offline:true});
  p.setDefaultTimeout(30000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  fs.mkdirSync('check',{recursive:true});
  const open=file=>p.goto(pathToFileURL(file).href);
  const download=async(btn,name,path=name)=>{
   const event=p.waitForEvent('download');
   await p.click(btn);
   const dl=await event;assert.equal(dl.suggestedFilename(),name);
   await dl.saveAs('check/'+path)
  };
  await open('../BITLUS-P67-Editor.html');
  await p.waitForSelector('#save:enabled');
  await p.screenshot({path:'check/start.jpg'});
  assert.equal(await p.inputValue('#mode'),'independent');
  await p.selectOption('#mode','assets');
  assert.ok(await p.isDisabled('#save'));
  await p.selectOption('#mode','independent');
  await p.check('#hide');
  const view=p.frames()[1],hashes=[],images={},slots=['intro','hero','final','second'];
  const reference=await view.evaluate(()=>media.src.split(',')[1]);
  assert.ok(reference.length>1000000);
  for(const [i,id] of slots.entries()){
   await p.locator('nav button').nth(i).click();
   const before=await view.evaluate(digest);
   const b64=await p.evaluate(i=>{
    const c=document.createElement('canvas');c.width=400;c.height=350;
    const g=c.getContext('2d');g.fillStyle=['#ffcdee','#f33','#ffec11','#44cfff'][i];
    g.font='bold 200px Arial';g.fillText('X'+i,50,210);return c.toDataURL().split(',')[1]
   },i);
   await p.setInputFiles('#file',{name:'trial.png',mimeType:'image/png',buffer:Buffer.from(b64,'base64')});
   await p.waitForSelector('nav button.active.done');
   assert.notEqual(before,await view.evaluate(digest));
   images[id]=await p.locator('.upload img').evaluate(el=>el.src.split(',')[1]);
   await p.evaluate(async()=>{
    for(const [key,value] of Object.entries({size:117,x:3,y:-5})){
     const el=document.getElementById(key);el.value=value;el.dispatchEvent(new Event('input'))
    }
    await new Promise(requestAnimationFrame)
   });
   hashes.push(await view.evaluate(digest));
   await p.screenshot({path:'check/'+id+'.jpg'})
  }
  await download('#still','P67-2280.png','still.png');
  assert.equal(fs.readFileSync('check/still.png').toString('hex',0,8),'89504e470d0a1a0a');
  // Exercise both directions. Preview mute must never decide what gets exported.
  await download('#save','P67-Independent.html');
  await p.click('#mute');
  await p.selectOption('#mode','original');
  await download('#save','P67-Custom.html');
  await p.selectOption('#mode','independent');
  await download('#save','P67-Independent.html','again.html');
  const independent=fs.readFileSync('check/P67-Independent.html','utf8');
  assert.ok(independent===fs.readFileSync('check/again.html','utf8'));
  assert.ok(!/<audio\b|data:audio|audioURL|id="sound"|studioAPI/i.test(independent));
  for(const i of [0,500000,reference.length-256])assert.ok(!independent.includes(reference.slice(i,i+256)));
  assert.ok(fs.readFileSync('check/P67-Custom.html','utf8').includes(reference));
  await p.selectOption('#mode','assets');
  await download('#save','P67-Assets.zip');
  const files=readPack('check/P67-Assets.zip');
  assert.deepEqual(Object.keys(files).sort(),[...slots.map(id=>id+'.png'),'manifest.json'].sort());
  const manifest=JSON.parse(files['manifest.json']);
  assert.equal(manifest.hide,true);assert.equal(manifest.units,'percent');
  for(const id of slots){
   assert.deepEqual(manifest.slots[id],{file:id+'.png',size:117,x:3,y:-5});
   assert.ok(files[id+'.png'].toString('base64')===images[id])
  }
  await p.click('#reset');await p.waitForSelector('nav button.active:not(.done)');
  await download('#save','P67-Assets.zip','reset.zip');
  const reset=readPack('check/reset.zip');
  assert.ok(!reset['second.png']&&!JSON.parse(reset['manifest.json']).slots.second);
  await p.click('#play');await p.waitForFunction(()=>+document.querySelector('#timeline').value>2280);
  console.log('OK: artwork, PNG, independent exports, preview mute, ZIP and reset');

  for(const [name,sound] of [['P67-Independent.html',false],['P67-Custom.html',true]]){
   await open('check/'+name);
   await p.waitForFunction(()=>typeof edImages!=='undefined'&&edImages.second!==undefined);
   assert.equal(await p.locator('audio').count(),Number(sound));
   assert.equal(await p.locator('#mute').count(),Number(sound));
   assert.ok(await p.locator('.subtitle').isHidden());
   for(const [i,n] of [228,2070,2208,2280].entries()){
    await p.evaluate(n=>seek(n),n);assert.equal(await p.evaluate(digest),hashes[i])
   }
   await p.click('#toggle');await p.waitForFunction(()=>N>2280);
   await p.click('#toggle');assert.ok(await p.evaluate(()=>media.paused));
   await p.locator('#track').evaluate(el=>{el.value=2560;el.dispatchEvent(new Event('input'))});
   assert.equal(await p.evaluate(()=>N),2560);
   await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>N),2561);
   await p.click('#toggle');
   await p.waitForFunction(()=>media.ended&&media.paused&&N===2591);
   await p.click('#toggle');await p.waitForFunction(()=>N>0&&N<2280&&!media.paused);
   await p.keyboard.press('Escape');await p.waitForSelector('#cover:visible');
   await p.click('#skip');await p.waitForFunction(()=>N>1262&&!media.paused);
   console.log('OK: '+name+' — 4 frame checks, play, seek, end, replay and skip')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
