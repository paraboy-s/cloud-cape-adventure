// Three star-shaped motes arc to different targets or converge on the same one.
let reqSkill=0;
const featherShape=new T.Shape();
for(let i=0;i<10;i++){
 const a=i*PI/5,r=i%2?.44:1;
 featherShape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
}
featherShape.closePath();
const starGeo=new T.ExtrudeGeometry(featherShape,{depth:.18,bevelSegments:1,bevelSize:.074,bevelThickness:.075});
const starShell=new T.MeshBasicMaterial({color:0x0bbfff});
const starInner=new T.MeshBasicMaterial({color:0xfaffd7});
const trailMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false});
const feathers=[-1,1,0].map(side=>{
 const head=group(scene);head.visible=false;
 mesh(head,starGeo,starShell,0,0,0,false);
 mesh(head,starGeo,starInner,0,0,.225,false).scale.setScalar(.74);
 glow(head,0,0,.1,0x6de7ff,5.85,.69);
 const n=15,idx=[],rgba=[],pts=Array.from({length:n},()=>V());
 for(let i=0;i<n;i++){
  const f=1-i/(n-1),k=2*i;
  rgba.push(.18,.89,1,f*.96,.04,.57,1,f*.8);
  if(i<n-1)idx.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 const geom=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(n*6),3);
 geom.setAttribute('position',attr);geom.setAttribute('color',new T.Float32BufferAttribute(rgba,4));geom.setIndex(idx);
 const ribbon=mesh(scene,geom,trailMat,0,0,0,false);
 ribbon.frustumCulled=false;ribbon.visible=false;
 return {side,head,ribbon,attr,pts,src:V(),fly:false}
});
function clearFeathers(){
 for(const q of feathers){q.head.visible=q.ribbon.visible=q.fly=false;q.target=null}
}
function castFeathers(){
 reqSkill=0;
 const candidates=enemies.filter(e=>e.active&&!e.dead&&e.hp>0).sort((a,b)=>gap(hero,a)-gap(hero,b));
 if(!candidates.length){tell('附近没有精灵，星羽已保留',1.05);return}
 hero.skillCd=4;
 if(!hero.swing&&!hero.moving)hero.angle=towardPlayer(candidates[0])+PI;
 heroNode.rotation.y=hero.angle;
 heroNode.position.set(hero.x,hero.y,hero.z);
 const start=lead.hand.getWorldPosition(V());
 fire('feather');sprayFx(start.x,start.y,start.z,14,blueFx,.074,1.73,.44);
 feathers.forEach((q,i)=>{
  q.target=candidates[i%candidates.length];q.fly=true;q.age=-i*.087;
  q.src.copy(start);q.dur=clamp(.32+gap(hero,q.target)*.031,.35,.81);
  for(const p of q.pts)p.copy(start)
 })
}
const trailAcross=V(),trailTangent=V(),trailEye=V();
function advanceFeathers(dt){
 for(const q of feathers){
  if(!q.fly)continue;
  q.age+=dt;
  if(q.age<0)continue;
  const {head,ribbon,pts,src,attr,side}=q;
  if(q.target.dead||!q.target.active){
   q.target=nearest();
   if(!q.target){head.visible=ribbon.visible=q.fly=false;continue}
   if(q.age>dt){
    src.copy(head.position);q.age=0;
    q.dur=clamp(.16+gap(src,q.target)*.028,.2,.57)
   }
  }
  const e=q.target,f=sat(q.age/q.dur),arc=sin(f*PI),a=Math.atan2(e.x-src.x,e.z-src.z);
  head.visible=ribbon.visible=true;
  head.position.set(blend(src.x,e.x,f)+cos(a)*side*arc*1.03,
   blend(src.y,e.kind===2?1.32:.75,f)+arc*(side===0?1.34:side===1?.78:.32),
   blend(src.z,e.z,f)-sin(a)*side*arc*1.03);
  head.scale.setScalar(.124+.049*arc);head.quaternion.copy(cam.quaternion);head.rotateZ(5.6*f+side);
  for(let i=pts.length-1;i>0;i--)pts[i].copy(pts[i-1]);
  pts[0].copy(head.position);
  for(let i=0;i<pts.length;i++){
   const p=pts[i];
   trailTangent.subVectors(p,pts[min(i+1,pts.length-1)]);
   trailEye.subVectors(cam.position,p);
   trailAcross.crossVectors(trailTangent,trailEye).normalize().multiplyScalar(.08*(1-i/pts.length));
   attr.setXYZ(i*2,p.x-trailAcross.x,p.y-trailAcross.y,p.z-trailAcross.z);
   attr.setXYZ(i*2+1,p.x+trailAcross.x,p.y+trailAcross.y,p.z+trailAcross.z)
  }
  attr.needsUpdate=true;
  if(f>=1){head.visible=ribbon.visible=q.fly=false;hitEnemy(e,12,false,false,true,side)}
 }
}
