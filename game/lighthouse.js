function buildLighthouse(parent,api) {
  const T=THREE, pi=Math.PI, tau=pi*2, {sin,cos}=Math;
  const navy=0x20364a, iron=0x294a5c, gold=0xf3a440, chalk=0xffefd2, trim=0xfff6dd,
        red=0xe4442e, oxblood=0x9a2c25, stone=0x99817b, blue=0x217f8a, cedar=0x955437;
  const mats=new Map(), unitBox=new T.BoxGeometry(), ball=new T.SphereGeometry(1,12,9);
  function mat(c) {
    if(typeof c!=='number')return c;
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:0.76}));
    return mats.get(c);
  }
  function place(p,m,x,y,z) {
    p.add(m);
    m.position.set(x,y,z);
    return m;
  }
  function group(p,x=0,y=0,z=0,turn=0,animated=false) {
    const g=place(p,new T.Group(),x,y,z);
    g.rotation.y=turn;
    if(animated)g.userData.dynamic=true;
    return g;
  }
  function add(p,geo,c,x,y,z) {
    const m=place(p,new T.Mesh(geo,mat(c)),x,y,z);
    m.castShadow=m.receiveShadow=!m.material.transparent;
    return m;
  }
  function box(p,c,x,y,z,w,h,d,r=0) {
    if(!r){
      const m=add(p,unitBox,c,x,y,z); m.scale.set(w,h,d); return m;
    }
    const geo=new T.BoxGeometry(w,h,d,3,3,3),pos=geo.attributes.position,nor=geo.attributes.normal;
    const v=new T.Vector3(),u=v.clone();
    r=Math.min(r,w*.33,h*.33,d*.33);
    const hi=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=hi.clone().negate();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);u.copy(v).clamp(lo,hi);v.sub(u).normalize();
      nor.setXYZ(i,v.x,v.y,v.z);u.addScaledVector(v,r);pos.setXYZ(i,u.x,u.y,u.z);
    }
    return add(p,geo,c,x,y,z);
  }
  function orb(p,c,x,y,z,w,h=w,d=w){
    const m=add(p,ball,c,x,y,z);m.scale.set(w,h,d);return m;
  }
  function cyl(p,c,x,y,z,rt,rb,h,n=28){
    return add(p,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z);
  }
  function ring(p,c,x,y,z,r,s,horiz=false,n=32) {
    const o=add(p,new T.TorusGeometry(r,s,6,n),c,x,y,z);
    if(horiz)o.rotation.x=pi/2;
    return o;
  }
  function arch(p,c,x,y,z,w,h,d) {
    const a=w/2,s=new T.Shape();
    s.moveTo(-a,0);s.lineTo(a,0);s.lineTo(a,h-a);s.absarc(0,h-a,a,0,pi,false);s.lineTo(-a,0);
    return add(p,new T.ExtrudeGeometry(s,{depth:d,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:8}),c,x,y,z);
  }
  const glass=new T.MeshStandardMaterial({color:0xffdb8a,emissive:0xff962f,emissiveIntensity:.32,roughness:.28});
  const lens=new T.MeshStandardMaterial({color:0xffdf7d,emissive:0xffb841,emissiveIntensity:1.4,roughness:.21});
  const glints=[];
  function glint(p,x,y,z,size) {glints.push(api.glow(p,x,y,z,0xffae39,size,0));}
  function door(p) {
    arch(p,trim,0,.16,-.086,.59,.96,.13);
    arch(p,navy,0,.16,.054,.49,.89,.024);
    arch(p,blue,0,.16,.085,.41,.849,.02);
    for(let i=-2;i<3;i++) box(p,i%2?0x207782:0x27838a,i*.077,.383,.108,.072,.43,.008);
    for(const y of [.22,.587])box(p,iron,0,y,.119,.417,.04,.022);
    orb(p,glass,0,.791,.115,.12,.12,.013);
    ring(p,gold,0,.791,.126,.12,.019);
    orb(p,gold,.129,.48,.151,.033);
    box(p,0xc3aca0,0,.051,.24,.77,.102,.56,.021);
    box(p,0xdec7a2,0,.125,.136,.686,.084,.362,.013);
    box(p,0xd8c59f,0,.181,.072,.622,.043,.22);
    glint(p,0,.794,.18,.57);
  }
  function archedWindow(p) {
    arch(p,trim,0,0,-.057,.354,.617,.092);
    arch(p,navy,0,.029,.042,.278,.541,.026);
    arch(p,glass,0,.068,.072,.193,.448,.009);
    box(p,iron,0,.278,.09,.023,.465,.018);
    box(p,iron,0,.334,.09,.22,.029,.018);
    box(p,navy,0,0,.018,.393,.064,.21,.01);
    glint(p,0,.32,.119,.76);
  }
  // Slightly battered masonry tower with chamfered banding.
  const radius=y=>.84-.091*y;
  function course(y0,y1,c,r0=radius(y0),r1=radius(y1)) {
    cyl(parent,c,0,(y1+y0)/2,0,r1,r0,y1-y0,48);
  }
  course(-.09,.152,stone,.92,.90);
  course(.152,.244,0xd6b99c,.91,.826);
  course(.244,1.343,chalk);
  course(1.343,2.086,red);
  course(2.086,2.88,chalk);
  course(2.88,3.604,red);
  course(3.604,3.678,trim,.52,.547);
  for(let i=0;i<14;i++) {
    const a=i*tau/14;
    if(i!==0)box(group(parent,0,0,0,a),[0xa48a76,0x907a72,0xad9281][i%3],0,.077,.879,.382,.14,.067,.011);
  }
  door(group(parent,0,0,.797));
  for(let i=0;i<4;i++) {
    const a=i*pi/2+.245;
    for(let j=0;j<2;j++) {
      const y=j?3.04:1.452,theta=a-j*.50;
      const r=radius(y),g=group(parent,r*sin(theta),y,r*cos(theta),theta);
      g.rotation.order='YXZ';g.rotation.x=-.091;
      if(j)g.scale.setScalar(.736);
      if(!j&&i===1)continue;
      archedWindow(g);
    }
    const theta=a+.51, g=group(parent,0,0,0,theta);
    const z=radius(2.49);
    orb(g,glass,0,2.49,z,.105,.105,.033);
    ring(g,iron,0,2.49,z+.021,.11,.029);
    glint(g,0,2.49,z+.052,.55);
  }
  // Gallery. Dark corbels, double guard rail, brass post caps.
  course(3.678,3.841,navy,.551,.811);
  course(3.841,3.906,iron,.871,.871);
  course(3.906,3.943,0xc77b43,.862,.856);
  for(let i=0;i<16;i++) {
    const g=group(parent,0,0,0,(i+.5)*tau/16);
    cyl(g,navy,0,4.133,.812,.018,.019,.399,8);
    orb(g,gold,0,4.338,.812,.027);
    if(!(i%2))box(g,iron,0,3.683,.653,.085,.402,.07).rotation.x=.811;
  }
  ring(parent,iron,0,4.115,0,.812,.014,true,48);
  ring(parent,navy,0,4.319,0,.812,.026,true,48);
  course(3.943,4.076,navy,.469,.453);
  course(4.076,4.113,gold,.477,.477);
  course(4.113,4.174,iron,.484,.485);
  for(let i=0;i<8;i++) {
    const a=(i+.5)*pi/4+.19;
    cyl(parent,navy,.449*sin(a),4.481,.449*cos(a),.026,.031,.65,8);
  }
  course(4.174,4.264,gold,.245,.15);
  course(4.255,4.734,lens,.24,.24);
  for(let i=0;i<7;i++)ring(parent,lens,0,4.304+i*.058,0,.233+.055*(1-Math.abs(i-3)/4),.032,true);
  course(4.743,4.841,navy,.501,.479);
  course(4.841,4.875,gold,.537,.537);
  course(4.875,4.941,oxblood,.608,.594);
  const profile=[[.606,4.926],[.58,4.974],[.515,5.007],[.454,5.081],[.368,5.144],[.267,5.19],[.111,5.23],[0,5.272]];
  add(parent,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36),red,0,0,0);
  course(5.201,5.294,navy,.066,.117);
  course(5.294,5.731,gold,.015,.023);
  orb(parent,gold,0,5.746,0,.05);
  const flagGeo=new T.PlaneGeometry(1,1,12,2);
  const flag=add(group(parent,0,5.588,0,-.15,true),flagGeo,new T.MeshStandardMaterial({color:0xf24d27,side:T.DoubleSide}),0,0,0);
  const flagPos=flagGeo.attributes.position;
  // Lighthouse beam fades toward the edges and far end of its cone.
  const shaft=group(parent,0,4.498,0,0,true);
  const lightMat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
    uniforms:{strength:{value:0}},
    vertexShader:`varying float depth;
      varying vec3 N, V;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal;
        V=-view.xyz;
        depth=uv.y;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`uniform float strength;
      varying float depth;
      varying vec3 N, V;
      void main(){
        float core=abs(dot(normalize(N),normalize(V)));
        float a=strength*(1.-smoothstep(.08,1.,depth))*exp(-1.31*depth)*pow(core,1.55);
        gl_FragColor=vec4(1.,.826,.464,a);
      }`
  });
  const beam=add(shaft,new T.CylinderGeometry(1.6,.151,9.6,42,1,true),lightMat,0,0,4.945);
  beam.rotation.x=pi/2;
  const halo=api.glow(parent,0,4.492,0,0xffb236,2.34,.42);
  const flare=api.glow(shaft,0,0,.485,0xffe599,1.05,.52);
  // Gabled keeper's house.
  const house=group(parent,1.469,0,.20);
  box(house,stone,0,.073,0,1.75,.235,1.59,.032);
  box(house,0xffdfa6,0,.642,0,1.681,1.004,1.526,.022);
  const gable=new T.Shape();
  gable.moveTo(-.843,1.113);gable.lineTo(.843,1.113);gable.lineTo(0,1.754);gable.closePath();
  add(house,new T.ExtrudeGeometry(gable,{depth:1.526,bevelEnabled:false}),chalk,0,0,-.763);
  for(const s of [-1,1]){
    const wall=group(house,0,0,0,s<0?pi:0);
    box(wall,cedar,0,1.121,.765,1.69,.072,.073);
    for(const sign of [-1,1]) box(wall,cedar,sign*.804,.619,.747,.088,.98,.088);
    ring(wall,iron,0,1.366,.785,.109,.026);
    orb(wall,glass,0,1.366,.781,.103,.103,.016);
    box(wall,navy,0,1.366,.807,.02,.221,.014);
    box(wall,navy,0,1.366,.807,.221,.02,.014);
    for(const x of [-.353,.353]){
      box(wall,trim,x,.653,.771,.5,.585,.068,.014);
      box(wall,iron,x,.653,.81,.448,.53,.042);
      box(wall,glass,x,.653,.833,.382,.45,.018);
      box(wall,iron,x,.653,.843,.032,.49,.029);
      box(wall,iron,x,.667,.843,.419,.028,.029);
      box(wall,cedar,x,.357,.819,.561,.055,.162,.008);
      glint(wall,x,.653,.914,1.06);
    }
    const slope=group(house,0,1.755,0,s<0?pi:0);
    slope.rotation.order='YXZ';slope.rotation.z=-.631;
    box(slope,cedar,.604,.001,0,1.225,.098,1.826);
    for(const z of [-.914,.914])box(slope,trim,.615,.007,z,1.268,.107,.059,.01);
    for(let i=0;i<6;i++) {
      const x=.126+i*.203;
      box(slope,oxblood,x,.071,0,.207,.068,1.902).rotation.z=.079;
      for(let j=0;j<13;j++){
        const col=[0xc84129,0xdb4e2c,0xcb3c25,0xdb4527,0xe7522f][(i*11+j*7+(j*i)%7)%5];
        const tile=cyl(slope,col,x,.096,(j-6)*.147,.081,.069,.214,9);
        tile.scale.x=.74;tile.rotation.z=-pi/2+.085;
      }
    }
  }
  cyl(house,red,0,1.887,0,.103,.103,1.981,12).rotation.x=pi/2;
  const side=group(house,.84,0,.241,pi/2);
  side.scale.setScalar(.813);door(side);
  const buoy=group(house,.895,.581,-.397,pi/2);
  ring(buoy,trim,0,0,0,.206,.059);
  for(let i=0;i<4;i++)add(buoy,new T.TorusGeometry(.206,.061,8,6,.68),red,0,0,0).rotation.z=i*pi/2-.339;
  box(house,cedar,0,.281,.891,1.179,.152,.189,.018);
  for(let i=0;i<17;i++){
    const x=-.543+i*.068;
    orb(house,i%2?0x56943b:0x317a40,x,.375+.027*sin(i),.92,.077,.066,.083);
    if(i%3!==2)orb(house,[0xff5944,0xffc826,0xff6e5e,0xffedd3][i%4],x,.422+.031*cos(i*2),.973,.048);
  }
  const chimney=group(house,.421,0,-.275);
  box(chimney,0xc16044,0,1.649,0,.266,.949,.281,.012);
  for(let i=0;i<4;i++)box(chimney,0xab4934,(i%2-.5)*.108,1.649+.114*i,.142,.109,.073,.012);
  box(chimney,0x763b36,0,2.115,0,.33,.095,.343,.014);
  box(chimney,navy,0,2.161,0,.222,.026,.22);
  const smoke=group(chimney,0,2.172,0,0,true),puffs=[];
  const puffGeo=new T.DodecahedronGeometry(1,0);
  for(let i=0;i<7;i++){
    const cloud=new T.MeshBasicMaterial({color:0xfff5db,transparent:true,opacity:0,depthWrite:false});
    puffs.push(add(smoke,puffGeo,cloud,0,0,0));
  }
  return (t,night=0,sunset=0)=>{
    const lit=night+.68*sunset;
    glass.emissiveIntensity=.28+1.38*lit;
    lens.emissiveIntensity=1.45+1.12*lit;
    for(const sprite of glints)sprite.material.opacity=.026+.438*lit;
    halo.material.opacity=.328+.48*lit;
    flare.material.opacity=.56+.37*lit;
    shaft.rotation.y=1.344+t*.496;
    lightMat.uniforms.strength.value=.035+.628*night+.32*sunset;
    for(let i=0;i<flagPos.count;i++){
      const u=i%13/12,v=.5-Math.floor(i/13)*.5;
      flagPos.setXYZ(i,-u*.629,v*.221*(1-u*.92)+.044*u*sin(7.5*u-t*4.7),.112*u*sin(9*u-t*5.3));
    }
    flagPos.needsUpdate=true;flagGeo.computeVertexNormals();
    puffs.forEach((m,i)=>{
      const f=(t*.303+i/7)%1;
      m.position.set(.984*f*f+.054*f*sin(t*3+i),1.39*f+.03,.125*f*cos(t*1.1+i));
      m.scale.setScalar(.055+.161*f+.026*sin(i));
      m.rotation.set(f*3,i+f,f*4);
      m.material.opacity=(.55-.26*night)*Math.pow(1-f,.853);
    });
  };
}
