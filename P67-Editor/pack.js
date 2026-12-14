// Store PNGs verbatim in a standard ZIP. No remote dependency in the offline editor.
function zipFiles(files){
 const encoder=new TextEncoder(),local=[],central=[];
 const table=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n
 });
 let offset=0,directorySize=0;
 for(const [name,bytes] of files){
  const filename=encoder.encode(name);
  let crc=0xffffffff;
  for(const b of bytes)crc=table[(crc^b)&255]^(crc>>>8);
  // The 26 bytes following each local signature are shared by its central record.
  const header=new DataView(new ArrayBuffer(30));
  header.setUint32(0,0x04034b50,true);
  header.setUint16(4,20,true);
  header.setUint16(12,33,true); // 1980-01-01
  header.setUint32(14,~crc,true);
  header.setUint32(18,bytes.length,true);
  header.setUint32(22,bytes.length,true);
  header.setUint16(26,filename.length,true);
  local.push(header,filename,bytes);
  const entry=new DataView(new ArrayBuffer(46));
  entry.setUint32(0,0x02014b50,true);
  entry.setUint16(4,20,true);
  new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));
  entry.setUint32(42,offset,true);
  central.push(entry,filename);
  offset+=header.byteLength+filename.length+bytes.length;
  directorySize+=entry.byteLength+filename.length
 }
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);
 end.setUint16(8,files.length,true);
 end.setUint16(10,files.length,true);
 end.setUint32(12,directorySize,true);
 end.setUint32(16,offset,true);
 return new Blob([...local,...central,end],{type:'application/zip'})
}

// Only the explicit artwork fields can enter this archive. Never serialize the player.
function artworkPack(data){
 const files=[],manifest={format:'P67-Artwork',version:1,hide:data.hide,units:'percent',slots:{}};
 for(const id of ['intro','hero','final','second']){
  if(!data[id])continue;
  const {src,size,x,y}=data[id],file=id+'.png';
  const raw=atob(src.split(',')[1]),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  files.push([file,bytes]);
  manifest.slots[id]={file,size,x,y}
 }
 if(!files.length)throw Error('请先替换至少一张图片，再导出素材包。');
 files.push(['manifest.json',new TextEncoder().encode(JSON.stringify(manifest,null,2)+'\n')]);
 return zipFiles(files)
}
