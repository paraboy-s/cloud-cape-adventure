const T=THREE, PI=Math.PI, TAU=2*PI, {cos,sin,abs,max,min,sqrt,pow}=Math;
const blend=(a,b,f)=>a+(b-a)*f, sat=(t)=>max(0,min(1,t)), clamp=(x,a,b)=>max(a,min(b,x));
let seed=394872;
function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
const range=(a,b)=>blend(a,b,rand()), pick=a=>a[Math.floor(rand()*a.length)], V=(...p)=>new T.Vector3(...p), C=c=>new T.Color(c);
const root=document.getElementById('cloud-cape'), canvas=root.querySelector('canvas'), stage=canvas.parentNode;
const isInline=root.dataset.embed==='yes';
const ctx=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})||canvas.getContext('webgl',{antialias:true,alpha:false});
if(!ctx){root.dataset.unsupported=1;return}
const renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:false});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.autoClear=false;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(28,1,.1,110);
function group(parent,x=0,y=0,z=0){
  let g=new T.Group();parent.add(g);g.position.set(x,y,z); return g;
}
const island=group(scene), land=group(island), balloon=group(scene);
let nite=0,dusk=0,tm=0,w,h;
const materialCache=new Map();
function mat(color){
 if(color.isMaterial) return color;
 if(!materialCache.has(color)) materialCache.set(color,new T.MeshStandardMaterial({color,roughness:.89,metalness:0}));
 return materialCache.get(color)
}
function mesh(p,geom,col,x=0,y=0,z=0,shadow=true){
 const o=new T.Mesh(geom,mat(col));o.position.set(x,y,z);o.castShadow=o.receiveShadow=shadow;p.add(o);return o
}
const cube=new T.BoxGeometry(), egg=new T.SphereGeometry(1,12,8), poly=new T.DodecahedronGeometry(1),ico=new T.IcosahedronGeometry(1,0);
function box(p,x,y,z,a,b,c,col){ const o=mesh(p,cube,col,x,y,z);o.scale.set(a,b,c);return o }
function ell(p,x,y,z,a,b,c,col,shape=egg){const o=mesh(p,shape,col,x,y,z);o.scale.set(a,b,c);return o }
function cyl(p,x,y,z,rt,rb,height,col,n=10){return mesh(p,new T.CylinderGeometry(rt,rb,height,n),col,x,y,z)}
function pole(p,v0,v1,r,col,r1=r,n=7){
 const a=V(...v0),b=V(...v1),d=b.clone().sub(a),m=a.add(b).multiplyScalar(.5);
 const o=cyl(p,m.x,m.y,m.z,r1,r,d.length(),col,n);
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
function cable(p,points,r,col){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),points.length*3,r,5,false),col);
}
function geo(xyz,index,rgb,uv){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(index)g.setIndex(index);
 g.computeVertexNormals();return g;
}
function texture(size,draw){
 const el=document.createElement('canvas');el.width=el.height=size;
 draw(el.getContext('2d'),size);
 const tx=new T.CanvasTexture(el);return tx;
}
const hazeMap=texture(128,(c,s)=>{
 let g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 for(let [x,a] of [[0,1],[.15,.76],[.32,.43],[.55,.16],[.8,.045],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,s,s)
});
function glow(p,x,y,z,color,diameter,opacity){
 const o=new T.Sprite(new T.SpriteMaterial({map:hazeMap,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 o.position.set(x,y,z);o.scale.set(diameter,diameter,1);p.add(o);return o;
}
const api={glow};
const ambTex=texture(96,(c,s)=>{
 const g=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
 [1,.98,.85,.46,.1,0].forEach((v,i)=>g.addColorStop(i/5,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,s,s)
});
const shadeMat=new T.MeshBasicMaterial({map:ambTex,transparent:true,depthWrite:false,opacity:.42,color:0x17242f});
const plane=new T.PlaneGeometry();
function contact(p,x,y,z,a,b=a){
 const o=mesh(p,plane,shadeMat,x,y,z,false);o.scale.set(2*a,2*b,1);o.rotation.x=-PI/2;o.renderOrder=-2;return o
}
// Fold the static parts into shared vertex buffers, keeping material effects and transform hierarchies intact.
function bake(node){
 const inv=new T.Matrix4(); node.updateWorldMatrix(true,true);inv.copy(node.matrixWorld).invert();
 const buckets=new Map(),rem=[];
 function step(m){
   if(m.userData.dynamic||!m.visible)return;
   const g=m.geometry,src=m.material;
   if(m.isMesh && (src.isMeshStandardMaterial||src.isMeshPhongMaterial) &&!src.map&&!src.transparent&&!src.onBeforeCompile?.isCustom&&src.emissive?.getHex()===0&&!src.userData.dynamic&&g.attributes.normal){
    const key=[src.side,!!m.castShadow,!!m.receiveShadow,!!src.flatShading,src.metalness>.38].join('/');
    if(!buckets.has(key))buckets.set(key,{p:[],n:[],c:[],i:[],src,cast:m.castShadow,recv:m.receiveShadow});
    const out=buckets.get(key),off=out.p.length/3;
    const mx=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx),v=V(),t=V();
    const {position:a,normal:b,color:c}=g.attributes,base=src.color;
    if(src.flatShading && g.index)return;
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j).applyMatrix4(mx);out.p.push(v.x,v.y,v.z);
      t.fromBufferAttribute(b,j).applyMatrix3(nm).normalize();out.n.push(t.x,t.y,t.z);
      if(c&&src.vertexColors)out.c.push(base.r*c.getX(j),base.g*c.getY(j),base.b*c.getZ(j));
      else out.c.push(base.r,base.g,base.b)
    }
    if(g.index){for(let j=0;j<g.index.count;j++)out.i.push(g.index.array[j]+off)}
    else for(let j=0;j<a.count;j++)out.i.push(j+off);
    rem.push(m);
   }
   for(const c of m.children)step(c)
 }
 step(node);
 for(let m of rem)if(m.children.length){m.material=new T.MeshBasicMaterial({visible:false})}else m.removeFromParent();
 for(let b of buckets.values()){
  if(!b.p.length)continue;
  const g=new T.BufferGeometry();
  for(let [nm,attr] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(nm,new T.Float32BufferAttribute(attr,3));
  g.setIndex(b.i);
  const metal=b.src.metalness>.38;
  let m=mesh(node,g,new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.38:.84,metalness:metal?.5:0,flatShading:!!b.src.flatShading,side:b.src.side}));
  m.castShadow=b.cast;m.receiveShadow=b.recv
 }
}
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight();
scene.add(hemi,sun,rim);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-7.4,right:7.4,bottom:-7.6,top:7.6,near:.3,far:39});
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.019;sun.shadow.bias=-.00025;sun.shadow.radius=2.5;
rim.position.set(1,3,-6);
const lightColors=(d,s,n)=>{const x=C(d),y=C(s),z=C(n);return out=>out.copy(x).lerp(y,dusk/(1.00001-nite)).lerp(z,nite)};
const hemtop=lightColors(0xe0f3ff,0xf7c9e5,0x96c2ff),hembot=lightColors(0xb3afc2,0xbd7b87,0x6a6ba1),suncol=lightColors(0xfff1ce,0xffab54,0x9fbfff),rimcol=lightColors(0xfff2ce,0xff8f58,0x80bcff);
function lighting(){
 hemtop(hemi.color);hembot(hemi.groundColor);suncol(sun.color);rimcol(rim.color);
 hemi.intensity=1.81-dusk*.57-nite*1.17;
 sun.intensity=2.6+dusk*.38-nite*1.77;
 rim.intensity=1.16+dusk*1.18-nite*.14;
 sun.position.set(-8+15*dusk+3*nite,12-7*dusk-3*nite,6-8*dusk-4*nite);
}
