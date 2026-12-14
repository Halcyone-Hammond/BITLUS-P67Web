const fs=require('node:fs'),path=require('node:path');
const file=process.argv[2]||path.join(__dirname,'../BITLUS-P67-v7.html');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let movie=fs.readFileSync(file,'utf8');
function patch(a,b){if(!movie.includes(a))throw Error('Expected v7 renderer: '+a.slice(0,60));movie=movie.replace(a,()=>b)}
// Split at build time. The template used for independent exports must never
// contain the reference track, even if the preview has already played it.
const sound=movie.match(/<script type="application\/json" id="sound">([A-Za-z0-9+/]+=*)<\/script>/);
const loader=movie.match(/function audioURL\(id,mime\)\{[\s\S]*?\n\}/);
if(!sound||!loader)throw Error('Expected v7 soundtrack and audio loader');
patch(sound[0],'');
patch(loader[0],'');
patch('<audio preload="auto"></audio>','<!--MEDIA-->');
patch("media=$('audio')",'media=/*CLOCK*/null');
patch("media.src=audioURL('sound','audio/mp4');",'');
patch('<button id="mute">静音</button>','<!--MUTE-->');
patch("$('#mute').onclick=","if($('#mute'))$('#mute').onclick=");
patch("if(k==='m')$('#mute').click()","if(k==='m')$('#mute')?.click()");
if(/<audio\b|id=["']sound["']|audioURL\(|data:audio\//i.test(movie)||movie.includes(sound[1]))
 throw Error('Unexpected audio left in the independent template');
patch('const scene=(()=>{',read('assets.js')+'\nconst scene=(()=>{');
patch('const signPlane=surface(840,350);','const signPlane=surface(1920,1080);');
patch('g.clearRect(0,0,840,350);g.save();g.scale(1.2,1.2);g.translate(-450,-304);','g.clearRect(0,0,1920,1080);g.save();g.scale(1.2,1.2);');
patch('bitlus(g,800,450,w,false);',"if(!placeArt('intro',g,800,450,w,w*.49))bitlus(g,800,450,w,false);");
for(let j=0;j<2;j++)patch('g.canvas,450,304,700,350/1.2','g.canvas,0,0,1600,900');
patch('if(look.amount>0)portrait(b,px,py,', "if(look.amount>0&&!placeArt('hero',b,px,py,790,1030,-.042-.05*(1-enter)))portrait(b,px,py,");
patch('function dies(dx,dy,color,bright,stroke){',`const markId=j>=0&&edImages.second?'second':'final';
 if(edImages[markId]){
  b.save();
  const k=j<0?1:key(j,[0,1.29,.6,1.16,1.5,.925,3,1.045,6,1]);
  b.scale(k,k);placeArt(markId,b,0,0,594,558);b.restore();return
 }
 function dies(dx,dy,color,bright,stroke){`);
patch('if(n>=1081)burnType','if(!edData.hide&&n>=1081)burnType');
patch('if(n>=1200&&n<1249)','if(!edData.hide&&n>=1200&&n<1249)');
patch('p67(logo,368,254,542,', "function paintPoster(){logo.clearRect(0,0,720,500);if(!placeArt(edImages.second?'second':'final',logo,360,250,635,448,0,true))p67(logo,368,254,542,");
patch("bitlus($('#brand').getContext('2d'),250,84,447,false);",`const brand=$('#brand').getContext('2d');brand.clearRect(0,0,500,167);if(!placeArt('intro',brand,250,84,447,158,0,true))bitlus(brand,250,84,447,false);$('.subtitle').hidden=!!edData.hide}`);
patch('++serial;\n ctx.drawImage(render(307)', 'const ticket=++serial;await edReady;paintPoster();if(serial!==ticket)return;\n ctx.drawImage(render(307)');
patch('poster();','/*PREVIEW*/\nposter();');
const out=read('editor.html')
 .replace('@@PLAYER@@',()=>Buffer.from(movie).toString('base64'))
 .replace('@@SOUND@@',()=>sound[1])
 .replace('@@BRIDGE@@',()=>JSON.stringify(read('bridge.js')))
 .replace('/*EXPORTERS*/',()=>read('clock.js')+'\n'+read('pack.js'));
fs.writeFileSync(path.join(__dirname,'../BITLUS-P67-Editor.html'),out);
