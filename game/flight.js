const updateBear=buildBalloon(balloon,api);
const birds=Array.from({length:5},(_,i)=>{
 let g=group(scene);g.scale.setScalar([.98,.73,.81,.66,.54][i]);return [g,buildGull(g,api)]
});
const outliers=[];
function islet(x,y,z,s,trees){
 const g=group(scene,x,y,z);g.scale.setScalar(s);
 let contour=[];
 for(let i=0;i<13;i++){
  let a=i*TAU/13,rad=range(.84,1.16);contour.push([cos(a)*rad*1.66,sin(a)*rad*1.46])
 }
 mass(g,contour,true);topFace(g,contour,turf,turfMat);
 for(let i=0;i<12;i++){
  const [x,z]=contour[i];
  let s=range(.2,.44);
  if(i%3===1)vine(g,x*1.1,.2,z*1.1,range(.63,1.91));
  bush(g,x*.84,turf,z*.84,s);
  boulder(g,x*.73,-1.15,z*.73,.66,pick(basalt),1.36)
 }
 if(trees){
   pine(g,-.32,turf,-.28,3.13,1);pine(g,.62,turf,.09,2.15,0);pine(g,-.76,turf,.55,1.03,3);
   boulder(g,-.21,turf,.74,.37)
 }else{
  bush(g,.1,turf,0,.72);boulder(g,-.45,.34,0,.61)
 }
 bake(g);outliers.push([g,y,s])
}
islet(5.82,-.51,-2.68,.509,true);islet(-5.74,-1.87,1.14,.334,true);
islet(5.328,-1.79,.6,.21,false);islet(-3.4,-2.24,-5.58,.387,false);
for(let i=0;i<29;i++){
 const a=range(0,TAU),r=range(2.34,5.43),y=range(-3.71,-1.63),s=range(.048,.239);
 const g=boulder(island,r*cos(a),y,r*sin(a),s,pick(basalt),range(.89,1.78));
 if(g.position.z>2.19&&abs(g.position.x-.52)<1.98)g.position.x+=g.position.x>.87 ? 2.64 : -2.25; if(i%3===1)g.visible=false;outliers.push([g,y,2.17*s])
}
const motes=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color:0xffeb8a,transparent:true}),94);
motes.frustumCulled=false;island.add(motes);
const glimmers=[];
for(let i=0;i<motes.count;i++){
 let a=TAU*rand(),r=range(1.89,5.6);
 let light=i%4===1?glow(island,0,0,0,0xffb329,.38,0):null;
 glimmers.push([cos(a)*r,range(-.83,1.94),sin(a)*r,light])
}
bake(land);bake(balloon);
function animate(){
 const b=tm*.39;
 balloon.position.set(-5.457+.275*sin(b*.61),3.04+.204*cos(b*1.16),.45+.78*sin(b*.827));
 balloon.rotation.set(cos(b)*.04,-.125+.22*sin(b*.84),-.085+.081*cos(b*.76));
 balloon.scale.setScalar(.969);
 updateBear(tm,nite,dusk);updateTower(tm,nite,dusk);
 island.position.y=.067*sin(tm*.68);
 const lit=nite+.62*dusk;
 lampGlass.emissiveIntensity=.37+lit*1.14;
 candles.forEach(o=>{if(o.isLight)o.intensity=lit*.966;else o.material.opacity=.16+lit*.71});
 outliers.forEach(([g,y,s],i)=>g.position.y=y+.33*s*cos(tm*.61+i*1.61));
 birds.forEach(([g,update],i)=>{
   const near=i<3,r=near?5.53+.71*i:6.96+.67*(i-3);
   const a=near?tm*.247+.47+i*.227:-tm*.176-2.33+i*.212;
   const x=cos(a)*r,y=(near?3.52-.37*i:2.74+.36*i)+.65*sin(a*2+.4*i)-.53*sin(a),z=sin(a)*r*.71-1.68;
   g.position.set(x,y,z);
   const sign=near?1:-1;g.lookAt(x-sign*sin(a),y+.08*sign*cos(2*a),z+.71*sign*cos(a));
   g.rotateZ(sign*.29+.146*cos(1.6*tm+i));update(tm,2.21*i)
 });
 motes.material.opacity=.55+.42*lit;
 glimmers.forEach(([x,y,z,sprite],i)=>{
  let a=tm*.94+i*4.39;
  drop.position.set(x+.33*cos(a*.71),y+.31*cos(a+.4),z+.21*sin(a*.7));
  let d=pow(.5+.5*sin(a*2.3),2);
  drop.scale.setScalar((.012+.02*lit)*d);
  drop.updateMatrix();motes.setMatrixAt(i,drop.matrix);
  if(sprite){sprite.position.copy(drop.position);sprite.material.opacity=lit*d}
 });
 motes.instanceMatrix.needsUpdate=true;
 waterfall();lighting();
}
