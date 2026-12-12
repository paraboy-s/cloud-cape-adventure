// Render the game's actual character rig, then encode legacy-compatible DIBs
// for the smaller sizes and a lossless RGBA PNG for the 256px icon.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild'),sharp=require('sharp');
const {chromium}=require('playwright-core');
process.chdir(__dirname);
const read=f=>fs.readFileSync(path.join('..',f+'.js'),'utf8').replace(/^\uFEFF/,'');
const common=read('common').split('const hemi=')[0]
 .replaceAll('alpha:false','alpha:true').replace('preserveDrawingBuffer:false','preserveDrawingBuffer:true');
const hero=read('hero');
const scene=`
const stageSize=1280;
renderer.setSize(stageSize,stageSize,false);
renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=false;
const heroNode=group(scene);
const bear=makeHero(heroNode,api);
bear.update(.36,.016);
const face=bear.body.children[0].children[0];
const key=new T.DirectionalLight(0xfff3e8,2.32);
const fill=new T.DirectionalLight(0xffecbe,1.01);
const rim=new T.DirectionalLight(0xfffcce,1.52);
key.position.set(-2,3,3);fill.position.set(1,-.4,3);rim.position.set(1,2,-1);
const ambient=new T.HemisphereLight(0xfffcfa,0xe7d2c5,1.55);
scene.add(ambient,key,fill,rim);
const camP=new T.PerspectiveCamera(27,1,.05,10);
function paintBadge(small){
  const c=document.createElement('canvas');c.width=c.height=stageSize;
  const ctx=c.getContext('2d'),s=stageSize/512;
  ctx.scale(s,s);
  face.rotation.set(-.045,small?.031:.138,small?.011:.046);
  for(const child of face.children)if(child.isGroup&&child.userData.dynamic){
    child.scale.set(small?1.38:1.015,small?1.23:1.035,1);
  }
  camP.position.set(small?0:-.056,1.349,small?2.42:2.675);
  camP.lookAt(0,small?1.238:1.237,0);
  renderer.clear();renderer.render(scene,camP);
  function disk(r,color){
    ctx.beginPath();ctx.arc(256,256,r,0,Math.PI*2);
    if(color){ctx.fillStyle=color;ctx.fill()}
  }
  function ramp(x1,y1,x2,y2,stops){
    let g=ctx.createLinearGradient(x1,y1,x2,y2);
    for(let [a,col] of stops)g.addColorStop(a,col);
    return g
  }
  function sparkle(x,y,r){
    ctx.save();ctx.translate(x,y);ctx.rotate(.067);
    ctx.fillStyle='#fff6ba';ctx.beginPath();ctx.moveTo(0,-r*1.21);
    for(let i=0;i<4;i++){
      ctx.quadraticCurveTo(.116*r,-.1*r,r,0);ctx.rotate(Math.PI/2)
    }
    ctx.fill();ctx.restore()
  }
  disk(255.25,'#073943');
  disk(small?252:250,ramp(118,0,355,512,[[0,'#53e5d6'],[.36,'#12abac'],[.8,'#0a747f'],[1,'#128896']]));
  if(!small)disk(236,'#0b626b');
  const r=small?229:231;
  disk(r,ramp(232,30,281,503,[[0,'#ffb333'],[.37,'#ffe076'],[1,'#ed6c25']]));
  ctx.clip();
  if(!small){
    ctx.strokeStyle='#ffed9e';ctx.lineWidth=5;ctx.stroke();
    sparkle(76,305,15);sparkle(433,312,14);sparkle(244,66,11);sparkle(412,338,6);
  }
  ctx.shadowColor=small?'rgba(85,35,12,.89)':'rgba(91,43,9,.54)';ctx.shadowOffsetY=8*s;ctx.shadowBlur=(small?18:10)*s;
  ctx.drawImage(canvas,0,0,512,512);
  return c.toDataURL('image/png').split(',')[1]
}
window.pictures=[paintBadge(false),paintBadge(true)];
`;
const code=es.buildSync({stdin:{contents:"import * as THREE from 'three';\n(function(){\n"+common+'\n'+hero+'\n'+scene+'\n})();',resolveDir:process.cwd()},bundle:true,write:false,format:'iife',target:['es2020']}).outputFiles[0].text;
function winBitmap(raw,w){
  const byteStride=Math.ceil(w/32)*4,bytes=4*w*w;
  const out=Buffer.alloc(40+bytes+byteStride*w);
  out.writeUInt32LE(40);out.writeInt32LE(w,4);out.writeInt32LE(2*w,8);
  out.writeUInt16LE(1,12);out.writeUInt16LE(32,14);out.writeUInt32LE(bytes,20);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    const orig=((w-j-1)*w+i)*4,to=40+(j*w+i)*4;
    out[to]=raw[orig+2];out[to+1]=raw[orig+1];out[to+2]=raw[orig];out[to+3]=raw[orig+3];
    if(raw[orig+3]===0)out[40+bytes+j*byteStride+(i>>3)]|=0x80>>(i&7)
  }
  return out
}
function encode(images){
 const table=Buffer.alloc(6+16*images.length);
 table.writeUInt16LE(1,2);table.writeUInt16LE(images.length,4);
 let offset=table.length;
 for(const [i,item] of images.entries()){
    const at=6+i*16;
    table[at]=table[at+1]=item.w%256;
    table.writeUInt16LE(1,at+4);table.writeUInt16LE(32,at+6);
    table.writeUInt32LE(item.data.length,at+8);table.writeUInt32LE(offset,at+12);
    offset+=item.data.length;
 }
 return Buffer.concat([table,...images.map(x=>x.data)])
}
async function run(){
  const browser=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'};
  const b=await chromium.launch({...browser,headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  let renders;
  try{
    const page=await b.newPage();
    page.on('pageerror',err=>console.error(err.stack));
    await page.setContent('<div id="cloud-cape"><canvas></canvas></div>');
    await page.addScriptTag({content:code});
    renders=(await page.evaluate(()=>window.pictures)).map(b64=>Buffer.from(b64,'base64'));
  }finally{await b.close()}
  const images=[],samples=[];
  for(const w of [16,20,24,32,40,48,64,96,128,256]){
    const s=sharp(renders[w<=32?1:0]).resize(w,w,{kernel:sharp.kernel.lanczos3}).ensureAlpha();
    if(w<=40)s.sharpen({sigma:.57,m1:.56,m2:1.02,x1:3,y2:5,y3:5});
    const raw=await s.raw().toBuffer();
    if(raw[3]||raw[4*w-1]||raw[4*w*(w-1)+3]||raw[raw.length-1])throw Error('Unexpected opaque corner in icon '+w);
    const png=await sharp(raw,{raw:{width:w,height:w,channels:4}}).png({compressionLevel:9}).toBuffer();
    if(w===256)fs.writeFileSync('icon.png',png);
    if(w===16||w===32)samples.push({input:await sharp(png).resize(128,128,{kernel:sharp.kernel.nearest}).png().toBuffer(),left:w===16?300:452,top:30});
    if(w===256)samples.push({input:png,left:20,top:20});
    if(w<=96){
      const left={16:300,20:326,24:356,32:390,40:432,48:482,64:540,96:614}[w];
      samples.push({input:png,left,top:219-Math.floor(w/2)})
    }
    images.push({w,data:w===256?png:winBitmap(raw,w)})
  }
  const ico=encode(images);fs.writeFileSync('icon.ico',ico);
  await sharp({create:{width:736,height:296,channels:4,background:'#27405a'}}).composite(samples).png().toFile('icon-preview.png');
  console.log('ICO',ico.length,'bytes',images.map(q=>q.w).join('/'));
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
