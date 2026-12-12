const period={value:0},nightUI={value:0},sunsetUI={value:0};
const timeVars={t:period,nite:nightUI,dusk:sunsetUI};
const noise=`float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}`;
const waterVertex=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const poolmat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:timeVars,
 vertexShader:waterVertex,fragmentShader:`varying vec2 vUv;
 uniform float t,nite,dusk;`+noise+`
 void main(){
  vec2 st=vUv;
  float n=vn(st*vec2(3.,9.)+vec2(t*.55,-.91*t));
  float m=vn(st*vec2(2.,6.)-vec2(t*.79,1.3*t));
  float e=vn(st*vec2(6.,18.)+vec2(t*.3,-t*.88));
  float glint=smoothstep(.73,.81,.2*n+.48*m+.32*e);
  float k=smoothstep(1.,3.4,st.y);
  vec3 c=mix(vec3(.025,.54,.59),vec3(.21,.90,.89),k*.6+n*.32+m*.21);
  c+=vec3(.18,.12,.08)*smoothstep(.53,.81,n*.66+e*.34);
  c=mix(c,vec3(.53,.72,.78),.76*dusk);
  c*=1.-.40*exp(-14.*pow(abs(st.x+1.24),2.));
  c=mix(c,c*vec3(.34,.56,.89),nite);
  c+=glint*vec3(.68,.59,.46);
  gl_FragColor=vec4(c,1.);
 }`});
const pool=topFace(island,rimline,.027,poolmat);pool.castShadow=false;
function curtainPoint(f,k){
 const s=k-.5;
 const z=3.49-s*.12+.78*f-.16*f*f;
 const y=.03-f*f*4.19;
 return [.325+s*(1.485-.51*f+.07*sin(12*f+k*12))+.09*f,y,z+.026*sin(k*32)*f]
}
const vts=[],ids=[],tx=[];
for(let i=0;i<=50;i++)for(let j=0;j<=44;j++){
 const f=i/50,k=j/44;
 vts.push(...curtainPoint(f,k));tx.push(k,f);
 const q=i*45+j;if(i<50&&j<44)ids.push(q,q+45,q+1,q+45,q+46,q+1);
}
const fallMat=new T.ShaderMaterial({uniforms:timeVars,transparent:true,depthWrite:false,side:T.DoubleSide,
vertexShader:`varying vec2 vUv;uniform float t;
void main(){vUv=uv;vec3 p=position;p.x+=.034*sin(uv.y*14.-3.*t+4.*uv.x)*uv.y;
p.z+=.035*uv.y*sin(uv.x*33.+7.*uv.y-4.*t);
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec2 vUv;
uniform float t,nite,dusk;`+noise+`
 void main(){
  vec2 st=vUv;
  float x=st.x,y=st.y;
  float u=x+.009*sin(11.*y-4.*t+x*7.);
  float a=vn(vec2(u*42.,y*4.-4.3*t));
  float b=vn(vec2(u*22.,y*2.-1.89*t));
  float c=vn(vec2(u*76.,y*9.-9.*t));
  float m=a*.35+b*.5+c*.15;
  float edge=smoothstep(.39,.52,abs(u-.5));
  float fade=1.-smoothstep(.57,.983,y+(a-.5)*.17+(c-.5)*.09);
  vec3 col=mix(vec3(.04,.64,.86),vec3(.36,.92,.90),m*.9+.23-y*.32);
  col=mix(col,vec3(.86,1.,.99),max(edge*.86,smoothstep(.48,.79,m)));
  col+=.08*smoothstep(.56,.72,a);
  col=mix(col,col*vec3(.71,.66,.79)+vec3(.3,.03,.09),dusk);
  col=mix(col,col*vec3(.34,.65,1.),nite);
  gl_FragColor=vec4(col,fade*(.78+.32*m));
 }`});
const fall=mesh(island,geo(vts,ids,null,tx),fallMat,0,0,0,false);
fall.renderOrder=1;
const sprayMat=new T.MeshBasicMaterial({color:0xe3fffb,transparent:true,opacity:.9,depthWrite:false});
const spray=new T.InstancedMesh(ico,sprayMat,156);island.add(spray);spray.frustumCulled=false;spray.renderOrder=2;
const drop=new T.Object3D();
const specs=Array.from({length:spray.count},()=>[rand(),range(.03,.97),range(.01,.033),range(.65,1.34),rand()]);
function waterfall(){
 period.value=tm;nightUI.value=nite;sunsetUI.value=dusk;
 sprayMat.color.setRGB(1-nite*.75,1-nite*.39,1-dusk*.24);
 specs.forEach(([ph,k,s,speed,dir],i)=>{
  let f=(ph+tm*speed*.715)%1;
  const [x,y,z]=curtainPoint(f,k);
  if(i<50){
   drop.position.set(-.43+k*1.52,.045+.16*f*(1-f),3.48-.13*(k-.5)+.22*f-.105);
   drop.scale.setScalar(s*2.52*sin(f*PI))
  }else{
   let r=s*pow(sin(f*PI),.54);
   drop.position.set(x+(k-.5)*f*dir*1.17,y+f*.13,z+.062+f*dir*.32);
   drop.scale.set(r,r*(dir*3.8+.03),r)
  }
  drop.updateMatrix();spray.setMatrixAt(i,drop.matrix)
 });
 spray.instanceMatrix.needsUpdate=true;
}
for(let i=0;i<22;i++){
 let k=rand(),t=rand(),n=t*.18+.09;
 let o=ell(land,.37+(k-.5)*1.31,.034,3.26-k*.12+t*.19,.009+n*.1,.009,.024+n*.12,0xcafffb,ico)
}
for(let [x,z] of [[.7,2.3],[.44,2.36],[-.51,1.56],[-2.55,.92],[-2.86,.68],[-2.41,.61]]){
 let r=range(.086,.152);
 cyl(land,x,.042,z,r,r,.015,pick([0x98c93e,0x5cbe5b,0x82b936]),9);
 if(rand()<.57)for(let j=0;j<5;j++){
  const a=j*TAU/5;
  ell(land,x+sin(a)*.037,.093,z+cos(a)*.037,.027,.059,.025,0xffc8db,ico).rotation.x=cos(a)*.84
 }
}
