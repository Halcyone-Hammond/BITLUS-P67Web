let edData=/*ART*/{},edImages={};
async function loadArt(data){
 const pics={};
 await Promise.all(['intro','hero','final','second'].map(async id=>{
   if(!data[id]?.src)return;
   let im=new Image();im.src=data[id].src;await im.decode();pics[id]=im
 }));
 edImages=pics;edData=data
}
const edReady=loadArt(edData);
function placeArt(id,c,x,y,w,h,r=0,poster=false){
 const pic=edImages[id];if(!pic)return false;
 const p=edData[id],fit=Math.min(w/pic.width,h/pic.height)*(poster?1:p.size/100);
 c.save();c.translate(x+(poster?0:p.x*w/100),y+(poster?0:p.y*h/100));c.rotate(r);
 c.scale(fit,fit);c.imageSmoothingQuality='high';
 c.drawImage(pic,-pic.width/2,-pic.height/2);c.restore();return true
}
