const turf=.22;
const edge=[[-.41,3.55],[-1.1,3.52],[-1.68,3.27],[-2.22,3.23],[-2.62,2.96],[-3.22,2.67],[-3.43,2.34],[-3.99,1.93],[-4.06,1.29],[-4.43,.94],[-4.46,.12],[-4.19,-.22],[-4.2,-.98],[-3.83,-1.3],[-3.43,-1.96],[-2.96,-2.17],[-2.52,-2.72],[-2.03,-2.69],[-1.38,-3.02],[-.79,-2.98],[-.23,-3.21],[.32,-3.04],[1.11,-3.01],[1.92,-2.68],[2.33,-2.72],[2.78,-2.31],[3.23,-2.06],[3.39,-1.62],[3.77,-1.44],[4,-.9],[4.01,-.44],[4.3,.04],[4.18,.69],[4.24,1.22],[3.94,1.78],[3.84,2.16],[3.24,2.33],[2.76,2.85],[2.28,2.97],[1.72,3.33],[1.06,3.43]];
const rimline=[[1.06,3.43],[1.17,3.11],[1.41,2.84],[1.54,2.54],[1.36,2.23],[.87,1.97],[.73,1.56],[.26,1.27],[-.38,1.25],[-.77,1.36],[-1.3,1.14],[-1.7,.78],[-1.86,.4],[-2.27,.10],[-2.79,.13],[-3.08,.41],[-3.1,.84],[-2.77,1.3],[-2.37,1.67],[-2.06,1.81],[-1.85,2.1],[-1.41,2.24],[-.98,2.32],[-.63,2.65],[-.32,3.11],[-.41,3.55]];
const outline=edge.concat(rimline.slice(1,-1));
const turfMat=new T.MeshStandardMaterial({color:0xa2cf50,roughness:1,side:T.DoubleSide});
const colorMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
function topFace(p,points,y,material){
 let verts=[],uv=[];for(let [x,z] of points){verts.push(x,y,z);uv.push(x,z)}
 let idx=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,-z)),[]).flat();
 const m=mesh(p,geo(verts,idx,null,uv),material);return m
}
function walls(p,rings,colors,closed=false){
 let v=[],cl=[],count=rings[0].length;
 function put(r,i,j,c){v.push(...rings[r][i]);cl.push(...c.clone().multiplyScalar(colors[r][1]).toArray())}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<count-(closed?0:1);i++){
  const h=(i+1)%count,c=C(pick(colors[j][0])).multiplyScalar(range(.89,1.08));
  for(let [k,l] of [[j,i],[j,h],[j+1,i],[j,h],[j+1,h],[j+1,i]])put(k,l,j,c)
 }
 return mesh(p,geo(v,null,cl),colorMat)
}
const green=[0x8dbb40,0x7ca934,0x90c340,0x73ab42],rock=[0x796979,0x876e70,0x9a776d,0x937f7c,0x827176,0x776b78],basalt=[0x48435a,0x534861,0x5c5469,0x4d5066,0x674f5a];
function mass(p,perimeter,closed=false){
 let shift=perimeter.map(()=>range(.88,1.1)),start=perimeter.map(()=>range(-.55,-.28));
 let r=(f,y,ds=0,dz=0)=>perimeter.map(([x,z],i)=>{
  const s=f+ds*(shift[i]-1);
  return [x*s,typeof y==='number'?y:y(i),z*s+dz]
 });
 walls(p,[r(1,turf),r(1.018,.115),r(1.01,i=>start[i]*.53),r(.982,i=>start[i]*.67),r(.991,i=>start[i]),r(.92,i=>range(-1.42,-.95),.7),r(.66,i=>range(-2.51,-1.92),1.45),r(.38,i=>range(-3.29,-2.56),.88),r(.11,i=>range(-3.85,-3.55),.44),r(0,-3.9)],
 [[green,1],[green,1.03],[[0x566d32,0x686637],.82],[[0x6b534b,0x715647],.72],[rock,.84],[rock,1],[basalt,.8],[basalt,.88],[basalt,.88],[basalt,.65]],closed);
}
mass(land,edge);
topFace(land,outline,turf,turfMat);
walls(land,[rimline.map(([x,z])=>[x,turf,z]),rimline.map(([x,z])=>[x,.12,z]),rimline.map(([x,z])=>[x,-.005,z]),rimline.map(([x,z])=>[x,-.8,z])],[[green,1],[rock,.87],[basalt,.63],[basalt,.55]]);
// Water occupies its own inlet, including the gap between the two cliff faces.
walls(land,[[[-.41,.01,3.55],[1.06,.01,3.43]],[[-.52,-1.28,3.18],[1.16,-1.28,3.01]],[[-.71,-2.14,2.38],[1.29,-2.14,2.08]],[[-.5,-3.1,1.32],[1.02,-3.1,1.11]],[[-.3,-3.66,.35],[.51,-3.66,.3]]],[[basalt,.9],[basalt,.73],[rock,.7],[basalt,.6],[basalt,.55]]);
const stones=[0xb5a69a,0x8c8488,0x777176,0x9b8e8b,0xb0a295];
function boulder(p,x,y,z,s,col=pick(stones),aspect=1){
 const o=ell(p,x,y,z,s*range(.9,1.19),s*aspect,s*range(.72,1.12),col,rand()<.5?poly:ico);
 o.rotation.set(range(-.22,.22),rand()*TAU,range(-.35,.35));return o
}
function column(p,x,y,z,rad,length,col){
 const a=group(p,x,y,z), sides=5+Math.floor(rand()*3),rot=range(0,TAU),pp=[];
 for(let i=0;i<sides;i++){let t=rot+i*TAU/sides,k=range(.8,1.18)*rad;pp.push([cos(t)*k,sin(t)*k])}
 const ring=(k,h)=>pp.map(([x,z])=>[x*k,(h+range(-.07,.07))*length,z*k]);
 let c=[col];
 walls(a,[ring(.47,.49),ring(.94,.34),ring(1,-.13),ring(.66,-.41),ring(.13,-.54)],[[c,1.22],[c,1.06],[c,.94],[c,.86],[c,.72]],true);
 a.rotation.z=.13*x+range(-.19,.19);a.rotation.x=-.13*z+range(-.16,.16)
}
for(let i=0;i<edge.length-1;i++){
 const [x,z]=edge[i], [xx,zz]=edge[i+1], a=(x+xx)*.5,b=(z+zz)*.5;
 for(let j=0;j<2;j++){
  const k=j===0?.91:range(.47,.75),s=range(.39,.77);
  if(j||i<1||i>=edge.length-2)continue;
  column(land,a*k,-1.11,b*k,s,range(1.37,2.23),pick(rock));
 }
 const k=range(.45,.73);
 if(i%2===1)column(land,a*k,-1.87,b*k,range(.48,.89),range(1.35,2.95),pick(basalt));
 if(rand()<.52)boulder(land,a*1.012,-.39,b*1.01,range(.08,.28),pick(rock));
}
for(let i=0;i<19;i++){
 const u=i*2.4,s=range(.23,.57),r=range(.65,1.47);
 column(land,cos(u)*r,-2.87,sin(u)*r,s,range(1.2,2.76),pick(basalt))
}
const greens=[0x80bf32,0x9ed038,0x589f3e,0x37854d,0x71b942];
function vine(p,x,y,z,len){
 const a=rand()*TAU;
 const cols=[0x477a33,0x688f28,0x378548,0x87b22f];
 let prev=[x,y,z];const n=Math.ceil(len/.12);
 for(let j=0;j<n;j++){
  const f=j/n,px=x+.052*sin(j*.86+a),pz=z+.048*cos(j*.79+a),py=y-f*len,q=[px,py,pz];
  if(j)pole(p,prev,q,.012,0x425f31,.012,4);
  const s=(1-.59*f)*range(.086,.139),k=j%2?1:-1;
  let m=ell(p,px+s*k*.5,py,pz,s,s*1.26,s*.84,pick(cols),ico);
  m.rotation.z=k*.63;prev=q
 }
}
for(let i=1;i<edge.length-1;i++){
 const [x,z]=edge[i];
 let s=range(.14,.38);
 for(let j=0;j<3;j++)ell(land,x+range(-.22,.22),range(-.05,.11),z+range(-.22,.22),s,s*.8,s,pick(greens),poly);
 if(i%3!==1)for(let k=0;k<3;k++)vine(land,x*1.04+.135*k-.13,.1,z*1.04,range(.35,1.54));
}
function contains(x,z,poly=outline){
 let inside=false;
 for(let a=0,b=poly.length-1;a<poly.length;b=a++){
  const [ax,az]=poly[a],[bx,bz]=poly[b];
  if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside
 }
 return inside
}
// Each pine has a different crown, formed by slightly scalloped tiers of needles.
function pine(p,x,y,z,h,tone=0){
 const g=group(p,x,y,z);g.scale.setScalar(h);g.rotation.z=range(-.07,.07);g.rotation.y=rand()*TAU;
 const colors=[[0x176452,0x24835a,0x5aa641,0x8ec447],[0x175460,0x14716a,0x27936f,0x58ad62],[0x16475b,0x185c60,0x228074,0x46a187],[0x447438,0x659936,0x8bbb38,0xb2d73f]][tone];
 cyl(g,0,.31,0,.02,.042,.64,0x784128,8);
 const n=11;
 let f=range(.8,1.08);
 for(let i=0;i<4;i++){
  const w=(.229-.032*i)*f,yy=.165+i*.163;
  const ring=[],bloom=range(0,TAU);
  for(let j=0;j<n*2;j++){
   const a=j*TAU/(2*n)+bloom,r=w*range(.92,1.08)*(j%2?.86:1);
   ring.push([r*cos(a),yy+(j%2?.04:range(-.013,.01)),r*sin(a)])
  }
  const col=[colors[i]];
  walls(g,[ring.map(([x,y,z])=>[x*.035,yy+.36,z*.035]),ring.map(([x,y,z])=>[x*.76,y+.109,z*.76]),ring,ring.map(([x,y,z])=>[0,yy+.042,0])],[[col,1.21],[col,1],[col,.97],[col,.41]],true)
 }
 if(p===land)contact(p,x,turf+.005,z,min(h*.26,.56))
}
const pines=[[-3.68,.43,1.6,1],[-3.21,-.57,2.45,0],[-2.86,-1.42,1.69,2],[-2.1,-1.55,2.81,1],[-1.63,-1.23,1.42,0],[-1.39,-2.45,2.08,2],[.55,-2.44,1.62,1],[1.3,-2.19,2.62,0],[2.16,-1.8,2.02,2],[2.93,-1.33,2.91,1],[3.58,-.73,1.99,0],[3.78,.14,1.25,1],[3.35,1.18,1.4,0],[3.74,1.48,.86,1],[-3.45,1.65,1.36,2],[-2.98,2,1.74,0],[-2.72,2.47,.94,3]];
for(let [x,z,h,c] of pines)pine(land,x,turf,z,h,c);
function bush(p,x,y,z,s){
 for(let k=0;k<5;k++){
 const m=s*range(.56,.86);
 ell(p,x+s*range(-.58,.6),y+range(.03,.27)*s,z+s*range(-.57,.58),m,m*range(.83,1.29),m,pick(greens),poly)
 }
}
for(let i=0;i<95;i++){
 let [x,z]=pick(edge),k=range(.82,.973);x*=k;z*=k;
 if(!contains(x,z)||z>2.9&&x>-2.04&&x<2.7)continue;
 if(rand()<.62)bush(land,x,turf,z,range(.13,.38));else boulder(land,x,turf,z,range(.17,.43))
}
for(let j=1;j<rimline.length-1;j++){
 const [x,z]=rimline[j]; if([10,11,21,22].includes(j))continue;
 let s=range(.085,.233);
 boulder(land,x,.13,z,s);
 if(j%2)boulder(land,x+.19,.108,z-.14,s*.61);
 if(j%4===0)bush(land,x+.058,.17,z,s)
}
for(let [x,z,r] of [[-2.72,-.04,.54],[-2.12,-.33,.58],[-2.3,-.29,.82],[-3.22,-.21,.54],[2.93,1.85,.55],[3.32,1.98,.37],[-3.17,1.37,.37],[-1.89,2.63,.32]]){
 boulder(land,x,turf,z,r);bush(land,x+r*.45,turf,z+r*.33,r*.52)
}
const cottage=group(land,-.21,turf,-.79),updateTower=buildLighthouse(cottage,api);
contact(land,-.21,turf+.006,-.79,1.44,1.37);contact(land,1.24,turf+.007,-.59,1.58,1.26);
for(let [x,z] of [[-.33,.63],[-.58,.82],[-.91,.85],[-1.28,.68],[-1.37,2.56],[-1.33,2.79],[-1.07,3.04],[.03,.74],[.38,.83],[.74,.88],[1.16,.84],[1.57,.81],[1.89,.83],[2.28,.71],[2.48,.49],[2.53,.22],[2.53,-.03],[2.19,1.01],[2.02,1.36],[1.97,1.66],[2.11,1.94],[2.23,2.29],[2.31,2.57]]){
 let o=cyl(land,x,turf+.01,z,.219,.22,.04,pick([0xe8c691,0xf0cb92,0xeed3a3,0xf4dca6]),7);
 o.scale.z=range(.62,.85);o.rotation.y=rand()*PI
}
const wood=[0xb46637,0xc57e46,0xde9052,0x9b4d27],cedar=0x754129,iron=0x244258;
function pier(){
 const br=group(land,-1.27,0,1.686);br.rotation.y=-.098;
 const arch=z=>.279+.24*(1-z*z/.79);
 for(let i=-6;i<=6;i++){
  let z=i*.134;
  let plank=box(br,0,arch(z),z,range(.76,.824),.079,.128,pick(wood));
  plank.rotation.x=.53*z;
  for(let x of [-.277,.277])cyl(br,x,arch(z)+.041,z,.016,.016,.012,iron,6)
 }
 for(let x of [-.34,.34]){
  let pts=[];
  for(let i=-2;i<=2;i++){
   let z=i*.388,y=arch(z);
   cyl(br,x,y-.078,z,.042,.059,.857,cedar,8);
   cyl(br,x,y+.34,z,.052,.052,.043,0xf0ad5f);
   pts.push([x,y+.26,z])
  }
  cable(br,pts,.027,cedar);cable(br,pts.map(([x,y,z])=>[x,y-.36,z]),.052,cedar);
 }
}
pier();
function fence(points){
 for(let i=0;i<points.length;i++){
  let [x,z]=points[i];
  cyl(land,x,.445,z,.055,.075,.53,cedar,7);
  cyl(land,x,.629,z,.062,.068,.072,0xedbe7b,7);
  if(i){
   let [a,b]=points[i-1];cable(land,[[a,.59,b],[(a+x)/2,.48,(b+z)/2],[x,.59,z]],.024,0xf0c386)
  }
 }
}
fence([[1.55,3.04],[2.09,2.81],[2.69,2.58],[3.14,2.15]]);
fence([[-2.65,2.77],[-2.15,2.99],[-1.69,3.05],[-1.19,3.29],[-.65,3.28]]);
fence([[.04,-2.78],[-.6,-2.65],[-1.1,-2.46]]);
// Letter box and seaside landing lights
const post=group(land,2.48,turf,1.4);
post.rotation.y=-.44;
box(post,0,.316,0,.097,.642,.097,cedar);
box(post,0,.556,0,.287,.05,.427,0xe7bb87);
box(post,0,.658,0,.294,.168,.42,0xc63120);
cyl(post,0,.739,0,.148,.148,.42,0xef4837,18).rotation.x=PI/2;
box(post,0,.732,.216,.196,.04,.016,iron);
box(post,.167,.803,.025,.028,.235,.025,0xf0b43b);
box(post,.167,.92,-.039,.025,.089,.134,0xffba28);
const candles=[],lampGlass=new T.MeshStandardMaterial({color:0xffec98,emissive:0xffab25});
function lantern(x,z,height){
 let p=group(land,x,turf,z);
 cyl(p,0,height*.5,0,.032,.049,height,iron);
 cyl(p,0,.062,0,.074,.086,.124,iron);
 cyl(p,0,height,0,.123,.069,.074,iron);
 cyl(p,0,height+.12,0,.1,.078,.196,lampGlass,6);
 cyl(p,0,height+.26,0,.02,.152,.113,iron,6);
 ell(p,0,height+.325,0,.034,.054,.034,0xe4a453);
 candles.push(glow(p,0,height+.12,0,0xff9c36,1.17,.21));
}
lantern(1.61,1.59,.71);lantern(-1.78,.654,.58);lantern(-.77,2.638,.48);lantern(-3.21,-1.21,.71);
for(let [x,y,z] of [[1.63,.926,1.56],[-1.05,.876,1.0],[1.21,.94,.486]]){
 const o=new T.PointLight(0xff9d37,0,2.78,2);o.position.set(x,y,z);island.add(o);candles.push(o);
}
// Wind-blown meadow with clover, daisies and poppies
const blades=[],bcols=[];
for(let i=0;i<1440;i++){
 const x=range(-4.37,4.31),z=range(-3.2,3.56);
 if(!contains(x,z)||x>-1.27&&x<2.76&&z>-.94&&z<1.1||x>1.71&&x<2.41&&z>1.07&&z<2.55||x>-1.66&&x<-.96&&z>2.2&&z<3.19)continue;
 const f=rand();
 for(let j=0;j<(f<.22?6:3);j++){
  const a=TAU*rand(),k=range(.039,.15),u=sin(a),v=cos(a),h=k*(f<.22?1.47:1),r=.023;
  blades.push(x+v*r,turf,z-u*r,x-v*r,turf,z+u*r,x+u*k*.64,turf+h,z+v*k*.64);
  let c=C(pick([0x59952d,0x6ca531,0x8eba2d,0x90b93b,0xb8d533,0xcecd31]));
  bcols.push(...c.toArray(),...c.toArray(),...c.lerp(C(0xf8ef6d),.52).toArray())
 }
 if(f<.146){
   const h=turf+range(.108,.222),s=range(.028,.058),c=pick([0xfff9d9,0xfff6e6,0xffbc0a,0xffda29,0xff5c39,0xe93a24,0xff8c64]);
   pole(land,[x,turf,z],[x,h,z],.008,0x517e23,.006,4);
   ell(land,x,h,z,s,s,s,c,ico);
   if(f<.073)for(let j=0;j<5;j++){
    let a=j*TAU/5;
    ell(land,x+cos(a)*s,h+sin(a)*s*.6,z+sin(a)*s*.76,s*.68,s*.6,s*.68,c,ico)
   }
   ell(land,x,h+s*.64,z+s*.36,s*.55,s*.55,s*.55,0xffb018,ico)
 }
}
mesh(land,geo(blades,null,bcols),colorMat,0,0,0,false);
