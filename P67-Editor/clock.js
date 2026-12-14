// Match the v7 player's media controls without creating a silent audio file.
// Count elapsed time, not rendered frames, so slow canvases stay on the 60 fps timeline.
function silentClock(){
 const duration=2592/60;
 let offset=0,started=null,timeout;
 const media={
  duration,
  get paused(){return started===null},
  get ended(){return offset===duration},
  get currentTime(){
   return this.paused?offset:Math.min(duration,offset+(performance.now()-started)/1000)
  },
  set currentTime(t){
   offset=Math.max(0,Math.min(t,duration));
   if(!this.paused)start()
  },
  play(){
   if(!this.paused)return;
   if(this.ended)offset=0;
   start();
   this.onplay()
  },
  pause(){
   if(this.paused)return;
   offset=this.currentTime;
   started=null;
   clearTimeout(timeout);
   this.onpause()
  }
 };
 function start(){
  clearTimeout(timeout);
  started=performance.now();
  timeout=setTimeout(()=>{
   media.pause();
   offset=duration;
   media.onended()
  },(duration-offset)*1000)
 }
 return media
}
