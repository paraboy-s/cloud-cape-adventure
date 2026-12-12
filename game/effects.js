const $=s=>root.querySelector(s), byId=s=>document.getElementById(s),layer=$('#layer');
const sound=makeGameAudio();
const fire=(n,v=0)=>sound.play(n,v);
const soft=(t)=>{t=sat(t);return t*t*(3-2*t)};
const damp=(x,y,k,dt)=>blend(x,y,1-Math.exp(-k*dt));
const rotate=(x,y,k,dt)=>x+Math.atan2(sin(y-x),cos(y-x))*(1-Math.exp(-k*dt));
const lengthOf=Math.hypot;
const gap=(a,b)=>lengthOf(a.x-b.x,a.z-b.z);
const groundRing=new T.RingGeometry(.95,1,72);
const groundCircle=new T.CircleGeometry(1,64);
function flatShape(p,geom,col,alpha,y=.037){
 let q=mesh(p,geom,new T.MeshBasicMaterial({color:col,transparent:true,opacity:alpha,side:T.DoubleSide,depthWrite:false}),0,y,0,false);q.rotation.x=-PI*.5;q.renderOrder=1;return q
}
function telegraph(){
 let g=group(scene),disk=flatShape(g,groundCircle,0xff323e,.34),rim=flatShape(g,groundRing,0xffefe4,.98,.047),fill=flatShape(g,groundCircle,0xff353a,.52,.044);
 const strip=flatShape(g,plane,0xfb3436,.48,.043);
 g.visible=false;
 return {g,update(e){
   g.visible=e.mode==='wind'&&!e.dead;
   if(!g.visible)return;
   const a=e.angle,t=1-e.delay/e.duration,r=e.reach;
   g.position.set(e.x,0,e.z);g.rotation.y=a;
   disk.scale.setScalar(r);rim.scale.setScalar(r);fill.scale.setScalar(r*sat(t));
   rim.material.color.setHex(t>.76?0xffed9f:0xff6250);
   disk.material.opacity=.23+t*.212;
   strip.visible=e.kind===1;
   if(strip.visible){strip.position.z=e.dash*.5;strip.scale.set(1.74,e.dash,1)}
 }}
}
let pops=[],scatter=[],fx=[],shake=0,stop=0,slow=0,tips=0,glare=0;
function tell(s,d=1.65){let b=$('#tip');b.textContent=s;b.style.opacity='1';tips=d}
function badge(text,x,y,z,type=''){
 let tag=document.createElement('div');tag.textContent=text;tag.className='pop '+type;layer.appendChild(tag);
 pops.push({tag,x:x+range(-.22,.22),y,z,age:0,drift:range(-.6,.6)})
}
function anchor(node,x,y,z,scale=1){
 let v=screenPoint.set(x,y,z).project(cam);
 node.style.display=(v.z>=1||v.z<0||abs(v.x)>1.21||abs(v.y)>1.15)?'none':'block';
 node.style.transform='translate3d('+((v.x+1)*.5*w).toFixed(1)+'px,'+((1-v.y)*.5*h).toFixed(1)+'px,0) translate(-50%,-100%) scale('+scale.toFixed(3)+')'
}
const screenPoint=V();
const sparkPool=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),480);
scene.add(sparkPool);sparkPool.frustumCulled=false;sparkPool.count=0;
const item=new T.Object3D(),silver=[0xfff9c7,0xfffcd6,0xffbc18,0xffdd49],blueFx=[0x5ef6ee,0xc7ffff,0xeafaff,0x39caff],mist=[0xfffddf,0xe9dfc2,0xf4e7be],purpleFx=[0x7c50ed,0xffadf9,0x83eaff,0xfff9f4];
function sprayFx(x,y,z,n,palette=silver,size=.1,velocity=3,life=.43){
 for(let j=0;j<n;j++){
  let a=range(0,TAU),r=range(.4,1.2)*velocity;
  scatter.push({x,y,z,vx:sin(a)*r,vy:range(.17,1.42)*velocity,vz:cos(a)*r,g:velocity*2.82/life,s:range(.35,1.15)*size,c:C(pick(palette)),age:0,d:life*range(.72,1.27)})
 }
}
function pulse(x,y,z,r,c,d=.44,start=.08){
 const o=flatShape(scene,groundRing,c,1,y);
 o.position.set(x,y,z);o.scale.setScalar(start);fx.push({o,d,age:0,fn:f=>{o.scale.setScalar(blend(start,r,1-(1-f)**2));o.material.opacity=1-f*f}})
}
function sweep(combo,angle,burst=false){
 const n=64,v=[],id=[],colors=[],angleArc=combo===2?TAU*1.09:PI*1.1;
 const shape=new T.BufferGeometry(),c=combo===1?C(0x6bf8ff):C(0xffb71b),gc=C(0xfffce4);
 for(let i=0;i<=n;i++){
  let u=i/n;
  for(let j=0;j<4;j++){v.push(0,0,0);colors.push(...(j===2||j===0?gc:c).toArray(),[0,.54,1,.05][j]*pow(sin(u*PI),.38))}
  if(i<n)for(let j=0;j<3;j++){let a=i*4+j;id.push(a,a+1,a+4,a+1,a+5,a+4)}
 }
 const pos=new T.Float32BufferAttribute(v,3);
 shape.setIndex(id);shape.setAttribute('position',pos);shape.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const o=mesh(scene,shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}),hero.x,.9,hero.z,false);
 o.frustumCulled=false;o.renderOrder=3;
 fx.push({o,age:0,custom:true,d:combo===2?.455:.29,fn(t){
   let edge=soft(t*1.17),tail=max(0,t*1.53-.53);
   for(let i=0;i<=n;i++){
    let u=i/n,f=blend(tail,edge,u),a=angle+(f-.5)*angleArc*(combo===1?-1:1);
    for(let j=0;j<4;j++){
     let r=(burst?3.68:combo===2?2.55:2.12)*(1-[.4,.22,.046,0][j]*sin(u*PI));
     pos.setXYZ(i*4+j,r*sin(a),(.5-f)*(combo===2?.24:.82)*(combo===1?-1:1)+.04*j,r*cos(a))
    }
   }
   o.position.set(hero.x,.841+hero.y*.79,hero.z);o.material.opacity=min(1,3*(1-t));pos.needsUpdate=true
 }})
}
function effectTick(dt){
 fx=fx.filter(q=>{q.age+=dt;q.fn(sat(q.age/q.d));if(q.age>=q.d){q.o.removeFromParent();q.o.material.dispose();if(q.custom)q.o.geometry.dispose();return false}return true});
 scatter=scatter.filter(k=>k.age<k.d&&k.y>=-.14);
 if(scatter.length>480)scatter.splice(0,scatter.length-480);
 scatter.forEach((k,i)=>{
   k.age+=dt;k.vy-=k.g*dt;k.x+=k.vx*dt;k.z+=k.vz*dt;k.y+=k.vy*dt;
   item.position.set(k.x,k.y,k.z);
   const s=k.s*sqrt(1-sat(k.age/k.d));item.scale.set(.65*s,s*1.64,.7*s);item.rotation.set(k.age*8,k.vz,k.vx+k.age*11);
   item.updateMatrix();sparkPool.setColorAt(i,k.c);sparkPool.setMatrixAt(i,item.matrix)
 });
 sparkPool.count=scatter.length;if(scatter.length){sparkPool.instanceMatrix.needsUpdate=true;sparkPool.instanceColor.needsUpdate=true}
 pops=pops.filter(q=>{q.age+=dt;if(q.age>.82){q.tag.remove();return false}
   q.tag.style.opacity=String(sat((.82-q.age)*4));return true
 });
 shake=max(0,shake-dt*.675);glare=max(0,glare-dt*3);
 if(tips>0){tips-=dt;if(tips<=0)$('#tip').style.opacity='0'}
}
function resetFx(){
 for(let q of fx){q.o.removeFromParent();q.o.material.dispose();if(q.custom)q.o.geometry.dispose()}
 pops.forEach(q=>q.tag.remove());fx=[];pops=[];scatter=[];sparkPool.count=0;shake=stop=slow=tips=glare=0;$('#tip').style.opacity='0'
}
