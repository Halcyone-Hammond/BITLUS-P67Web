if(window.parent!==window&&window.name==='edit-preview'){
 const css=document.createElement('style');css.textContent='#cover,footer{display:none!important}';document.head.append(css);
 window.studioAPI={seek,play,pause:()=>media.pause(),media,loadArt,paintPoster,screen:$('#screen'),position:()=>N,adjust:data=>{edData=data}};
}
