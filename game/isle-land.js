const focusLand=group(scene),garden=group(focusLand),boundary=[],blockers=[];
const worldR=10.85,walkR=9.76;
island.position.set(5.6,-1.85,-20);
island.rotation.y=.19;island.scale.setScalar(1.38);
for(let [i,arr] of outliers.entries()){
 if(i>=4)continue;
 const [x,y,z,s]=[[-15,-2,-15,1.32],[18,-2,-8,1.21],[-14,-2,11,.85],[4,-.7,19,1.5]][i];
 arr[0].position.set(x,y,z);arr[0].scale.setScalar(s);arr[1]=y
}
for(let i=0;i<10;i++){
 const a=TAU*i/10+.26;if(cos(a)<-.84)continue;
 islet(23*sin(a),range(-4.2,1.1),26*cos(a),range(.46,1.22),i%2===0);
}
const meadowMap=texture(2048,(c,S)=>{
 c.translate(S/2,S/2); c.scale(S/24,S/24);
 const grad=c.createRadialGradient(0,0,2,0,0,12);
 grad.addColorStop(0,'#aed968');grad.addColorStop(.66,'#9acc4e');grad.addColorStop(1,'#689e3b');
 c.fillStyle=grad;c.fillRect(-12,-12,24,24);
 function dot(x,z,rx,rz,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,z,rx,rz,a,0,TAU);c.fill()}
 for(let i=0;i<1600;i++){
   let x=range(-11.5,11.5),z=range(-11.5,11.5),s=range(.04,1.34);
   dot(x,z,s,s*range(.37,.82),pick(['#fff28513','#f8ffad10','#2784430e','#57952c16']),range(-1,1))
 }
 for(let i=0;i<16800;i++){
   let x=range(-11.5,11.5),z=range(-11.5,11.5),s=range(.005,.069);
   dot(x,z,s,s*.481,pick(['#fff69c5a','#fdffd155','#4c933a44','#47833933']),range(-1,1))
 }
 for(let i=0;i<56;i++){
  let a=i*TAU/56, r=range(8.1,10.3);
  dot(cos(a)*r,sin(a)*r,range(.18,.5),range(.08,.19),'#32943935',a+.9)
 }
 function circle(r,th,col){c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=th;c.strokeStyle=col;c.stroke()}
 circle(4.1,.074,'#fef9be91');circle(3.9,.027,'#fffde59e');circle(1.09,.066,'#ffefad91');circle(.96,.026,'#fcfbe69e');
 function star(y,r,k,inner){
  c.beginPath();for(let i=0;i<2*k;i++){const a=PI*i/k,q=r*(i%2?inner:1);c.lineTo(q*sin(a),y-q*cos(a))}
  c.closePath();c.fillStyle='#fff7cc98';c.fill()
 }
 star(0,.77,4,.33);
 for(let j=0;j<8;j++){
   c.rotate(TAU/8);
   dot(0,4,.25,.25,'#7daf49');star(4,j%2?.223:.348,4,.37);
   for(let i=0;i<4;i++){dot(.407+.23*i,3.95-.05*i,.034,.035,'#fbfec6b0')}
 }
});
meadowMap.colorSpace=T.SRGBColorSpace;meadowMap.anisotropy=4;
for(let i=0;i<68;i++){let a=i*TAU/68,r=worldR+range(-.23,.26);boundary.push([cos(a)*r,sin(a)*r])}
const meadowMat=new T.MeshStandardMaterial({color:0xffffff,map:meadowMap,roughness:1,side:T.DoubleSide});
const field=topFace(garden,boundary,0,meadowMat);field.castShadow=false;
const attr=field.geometry.attributes;for(let i=0;i<attr.uv.count;i++)attr.uv.setXY(i,.5+attr.position.getX(i)/24,.5-attr.position.getZ(i)/24);
const cliff=group(garden,0,-turf,0);mass(cliff,boundary,true);
const tufts=[],tuftColor=[];
function tuft(x,z,s){
 for(let k=0;k<4;k++){
  let a=range(0,TAU),c=cos(a),d=sin(a),r=range(.6,1.21)*s;
  tufts.push(x-c*s*.17,0,z+d*s*.17,x+c*s*.17,0,z-d*s*.17,x+.58*d*r,r,z+.58*c*r);
  let color=C(pick([0x569e2f,0x69ab44,0x8ec53c,0xa5c334]));
  tuftColor.push(...color.toArray(),...color.toArray(),...color.lerp(C(0xfff793),.56).toArray())
 }
}
for(let i=0;i<1040;i++){
 let a=range(0,TAU),r=range(1.42,10.56);if(r<6.56&&rand()<.74)continue;
 const x=r*cos(a),z=r*sin(a),s=range(.048,r>8?.24:.128);
 tuft(x,z,s);
 if(rand()<(r<7?.14:.46)){
  let c=pick([0xffbee0,0xffcd19,0xff6026,0xfffbc7,0xfff8eb,0xfff8eb,0xffae19]),q=range(.031,.066);
  for(let j=0;j<5;j++){const a=j*1.25664;
   ell(garden,x+cos(a)*q,.82*s+.028+sin(a)*q*.67,z+sin(a)*q*.75,.68*q,.76*q,.71*q,c,ico)
  }
  ell(garden,x,s*.82+.044,z+.021,q*.76,q*.76,q*.76,0xf69a21,ico)
 }
}
mesh(garden,geo(tufts,null,tuftColor),colorMat,0,0,0,false);
// A low rope fence keeps the foreground clear when circling the meadow.
const fencePaint=0x95532b;
for(let i=0;i<44;i++){
 const a=TAU*i/44,b=TAU*(i+1)/44,r=10.16,x=r*sin(a),z=r*cos(a),xo=r*sin(b),zo=r*cos(b);
 const h0=i%4===0?.95:.68;
 const f=group(focusLand,x,0,z);blockers.push([f,x,z]);
 cyl(f,0,.5*h0,0,.066,.11,h0,fencePaint,9);
 cyl(f,0,h0-.11,0,.081,.09,.103,0xe3aa55,9);
 if(i%4===0){
  cyl(f,0,h0,0,.146,.092,.085,iron,8);
  cyl(f,0,h0+.149,0,.141,.104,.237,lampGlass,6);
  cyl(f,0,h0+.319,0,.044,.205,.137,iron,8);
  ell(f,0,h0+.43,0,.04,.063,.04,0xffae47);
  candles.push(glow(f,0,h0+.132,0,0xffc767,1.77,.19))
 }
 const p=[[0,.55,0],[(xo-x)*.5,.39,(zo-z)*.5],[xo-x,.55,zo-z]];
 cable(f,p,.027,0xffda94);
 if(i%3===0){
  for(let j=1;j<=3;j++){
    let u=j/4;
    const bunting=cyl(f,(xo-x)*u,.29- .05*(j%2===0),(zo-z)*u,.127,.017,.223,[0,0xef6237,0xffc748,0x13a1ac][j],4);
    bunting.rotation.y=a+.83;
  }
 }
 const cliffHere=rand()<.45;
 if(cliffHere)boulder(f,x*.013,.02,z*.013,range(.27,.55));
 bush(f,x*.032,.036,z*.032,range(.32,.83));
 if(abs(sin(a))>.52 && (i%5===0 || i%5===1)){
  pine(f,x*.03,0,z*.03,range(2.17,4.41),i%3)
 }
 bake(f)
}
for(let i=0;i<8;i++){
 const a=TAU*i/8;
 for(let j=-2;j<=2;j++){
  const u=a+j*.073,r=8.49+.03*sin(i+j),x=cos(u)*r,z=sin(u)*r;
  let o=cyl(garden,x,-.022,z,.282,.341,.076,pick([0xd8bd83,0xf0d6a4,0xe2d09c]),7);
  o.scale.z=range(.64,.91);o.rotation.y=PI/2-u
 }
}
bake(garden);
const lanternLight=new T.PointLight(0xffd492,0,7.6,2);scene.add(lanternLight);
scene.fog=new T.Fog(0xbfe9ff,17,67);
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.017;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:51});sun.shadow.camera.updateProjectionMatrix();
const fogTint=lightColors(0xc7eaff,0xffbc9e,0x394f84);
function environ(){
 animate();fogTint(scene.fog.color);
 island.position.x=isTown()?-1.9:5.6;
 island.position.y=-1.86+.073*sin(tm*.46);
 balloon.position.set(-5.94+.61*sin(tm*.27),3.35+.36*sin(tm*.54),-14.6+.66*cos(tm*.46));
 balloon.scale.setScalar(1.32);
 for(let i=0;i<birds.length;i++){
   let [g]=birds[i],q=tm*.18+i*.297;g.position.x=12*sin(q);g.position.y=3.32+sin(q*3)+i*.34;g.position.z=-11-4*cos(q);
   g.lookAt(g.position.x+cos(q),g.position.y+.12*cos(q*3),g.position.z+.36*sin(q));
   g.scale.setScalar(1.06);g.rotateZ(.29*sin(q*2))
 }
 sun.position.set(-8+6*dusk,14-7*dusk,6-6*dusk).multiplyScalar(1.44);
 sun.intensity=2.27-.28*dusk-.92*nite;hemi.intensity=1.88-.28*dusk-.66*nite;
 lanternLight.intensity=nite*5+dusk*2.6;
 lanternLight.position.set(hero.x+.91,3.66,hero.z+1.66);
 for(let i=0;i<motes.count;i++){
  const a=i*2.41+tm*.15,r=6+cos(i*1.34)*3.83;
  drop.position.set(cos(a)*r,.22+1.22*(1+sin(i+tm*.46)),sin(a)*r);
  drop.scale.setScalar(.021*(.58+.42*cos(i+tm*2)));
  drop.updateMatrix();pollen.setMatrixAt(i,drop.matrix)
 }
 pollen.instanceMatrix.needsUpdate=true;
}
const pollen=new T.InstancedMesh(ico,motes.material,motes.count);scene.add(pollen);pollen.frustumCulled=false;
