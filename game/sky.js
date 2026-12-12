// A panorama of hand-placed billows. Each tile stores the optical thickness, height and light scattered by the cloud tops.
function makeClouds(){
 const W=2432,H=768,ww=W/H,buf=new Uint8Array(W*H*4);
 let place=(cx,cy,rx,ry,tint,layer)=>{
  let h=cy*H,w=(cx+.5*ww)*H,dx=rx*H,dy=ry*H;
  for(let j=max(0,Math.floor(h-dy));j<=min(h+dy,H-1);j++){
   const yy=(j-h)/dy,rr=sqrt(1-yy*yy);
   for(let i=Math.ceil(w-dx*rr);i<w+dx*rr;i++){
    const xx=(i-w)/dx,depth=sqrt(max(0,1-xx*xx-yy*yy));
    const id=4*(j*W+(i+W)%W),a=sat((depth-.02)*4.35);
    const lit=sat(.63+.48*yy+.14*xx+.18*depth+.24*tint);
    const glow=sat(.76*yy+.44*xx+.27*depth);
    buf[id]=blend(buf[id],sat(lit*.88+.12*tint)*255,a);
    buf[id+1]=blend(buf[id+1],glow*255,a);
    buf[id+2]=blend(buf[id+2],layer*255,a);
    buf[id+3]=blend(buf[id+3],255,a)
   }
  }
 };
 function pile(x,y,r,layer){
  let count=9;
  for(let i=0;i<count;i++){
   let f=(i/8-.5)*2,s=r*range(.36,.88)*(1-.61*abs(f)),v=range(.0,.26);
   place(x+f*r*1.15,y+r*(.26+v)*(1-f*f),s*1.28,s,range(.12,.5),layer)
  }
  for(let i=0;i<13;i++){
   let f=range(-1.44,1.44),s=r*range(.09,.47);
   place(x+f*r,y-r*range(.0,.47),s*range(1.1,2.05),s,range(.06,.55),layer)
  }
  place(x,y-r*.4,r*1.36,r*.36,.48,layer)
 }
 for(let i=-9;i<=9;i++){
   let x=i*.18;pile(x,.36+range(-.06,.055),range(.085,.188),.19)
 }
 for(let i=-8;i<=8;i++){
   let x=i*.21; pile(x,.21+range(.035,.091),range(.138,.27),.42)
 }
 pile(-.869,.43,.251,.62);pile(.84,.477,.254,.66);
 pile(.638,.399,.167,.6);pile(-.602,.318,.179,.73);
 for(let i=-9;i<=9;i++)pile(i*.192,.1+range(-.064,.106),range(.12,.218),.76);
 pile(.86,.038,.334,.96);pile(-.679,.028,.298,1.);pile(-.482,.027,.18,1);
 for(let i=0;i<22;i++){
   const x=range(-1.6,1.6),y=range(.611,.93),r=range(.027,.118);
   if(abs(x)<.36)continue;
   for(let k=0;k<9;k++)place(x+range(-r,r),y+range(-.012,.012),r*range(.231,.82),r*range(.027,.153),.7,.05);
 }
 const tex=new T.DataTexture(buf,W,H,T.RGBAFormat);
 tex.wrapS=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
const skyScene=new T.Scene(),skyCam=new T.OrthographicCamera(-1,1,1,-1,0,2);
const skyMat=new T.ShaderMaterial({
 depthWrite:false,depthTest:false,
 uniforms:{...timeVars,clouds:{value:makeClouds()},aspect:{value:1},pan:{value:0},pitch:{value:0},grain:{value:0}},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy*2.,1.,1.);}`,
 fragmentShader:`varying vec2 q;uniform float aspect,t,pan,pitch,nite,dusk,grain;
 uniform sampler2D clouds;
 `+noise+`
 vec3 palette(vec3 day,vec3 ev,vec3 night){return day*(1.-nite-dusk)+ev*dusk+night*nite;}
 float stars(vec2 uv,float size,float threshold){
   vec2 a=uv*size;
   vec2 r=floor(a);
   float h=hash(r);
   vec2 d=fract(a)-.18-.64*vec2(hash(r+17.6),hash(r-8.));
   float u=length(d);
   float star=1.-smoothstep(.004,.041,u);
   star+=.37*exp(-u*19.);
   star+=smoothstep(.979,1.,h)*exp(-150.*min(abs(d.x),abs(d.y))-8.*u);
   return star*smoothstep(threshold,1.,h)*(.78+.24*sin(t*1.83+h*1220.));
 }
 void main(){
  vec2 screen=vec2((q.x-.5)*aspect,q.y),v=screen+vec2(pan,-pitch);
  float y=clamp(v.y,0.,1.);
  vec3 hi=palette(vec3(.127,.551,.866),vec3(.245,.242,.539),vec3(.02,.049,.171));
  vec3 mid=palette(vec3(.51,.839,.96),vec3(.974,.508,.421),vec3(.073,.173,.372));
  vec3 lo=palette(vec3(.822,.907,.964),vec3(1.,.807,.452),vec3(.362,.397,.631));
  float h=smoothstep(.35,1.1,y);
  vec3 col=mix(lo,mid,smoothstep(.06,.67,y));
  col=mix(col,hi,h);
  vec2 skyuv=vec2(v.x*.46+screen.x*.54,v.y);
  float star=smoothstep(.22,.72,y)*(stars(skyuv,43.,.672)+stars(skyuv+3.,21.,.58));
  col+=star*nite;
  float mt=mod(t,14.);
  vec2 meteor=screen-vec2(.32-mt*.67,.97-mt*.46);
  float m=smoothstep(.0,.24,mt)*(1.-smoothstep(1.,1.21,mt));
  col+=m*nite*(step(0.,meteor.x)*exp(-500.*abs(meteor.y-.6866*meteor.x)-9.5*meteor.x*step(0.,meteor.x))+exp(-211.*length(meteor)));
  vec2 body=screen-vec2(min(aspect*.311,.507)-.143*min(1.,aspect)*sin(pan),.817-.164*dusk+pitch*.53+.081*(1.-smoothstep(.51,1.,aspect)));
  float r=length(body),radius=(.052+.023*dusk)*min(1.,aspect*1.43);
  vec3 suncol=palette(vec3(1.,.978,.827),vec3(1.,.974,.674),vec3(.942,.99,1.));
  col+=palette(vec3(.48,.324,.168),vec3(.54,.35,.17),vec3(.19,.36,.53))*(exp(-r*6.0)+exp(-r*18.)*.65);
  float disk=1.-smoothstep(radius-.001,radius+.001,r);
  disk*=1.-nite*(1.-smoothstep(radius*.87,radius*.92,length(body-vec2(.019,.016)*min(1.,aspect*1.43))));
  col=mix(col,suncol,disk);
  float n=vn(v*17.+t*.023)-.5,g=vn(v*43.)-.5;
  vec2 coord=vec2(.5+(v.x-t*.0048)*.31579,v.y)+vec2(n*.003+g*.001,n*.012+g*.004);
  vec4 tex=texture2D(clouds,coord);
  float cl=tex.r,glow=tex.g;
  vec3 btm=palette(vec3(.51,.72,.886),vec3(.477,.35,.562),vec3(.065,.106,.265));
  vec3 top=palette(vec3(1.,1.,.981),vec3(1.,.695,.507),vec3(.224,.352,.58));
  vec3 puff=mix(btm,top,cl*cl*.76+cl*.23);
  puff+=glow*palette(vec3(.117,.081,.037),vec3(.51,.36,.142),vec3(.176,.221,.26));
  puff+=vec3(.06,.046,.036)*n;
  float a=tex.a*(.17+tex.b*.832);
  col=mix(col,puff,a);
  col=mix(col,lo,.16*(1.-smoothstep(0.,.64,y)));
  col*=.99+.03*smoothstep(.0,.36,1.-length(q-.5)*1.5);
  col+=(hash(gl_FragCoord.xy)-.5)*.013;
  gl_FragColor=vec4(col,1.);
 }`});
skyScene.add(new T.Mesh(plane,skyMat));
