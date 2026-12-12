// A flight has its own camera and world. Forward is -Z, so the signs of X and Y
// match the controls on screen, including at the edges of the flight corridor.
function makeSkyTrip(){
  const airScene=new T.Scene(), eye=new T.PerspectiveCamera(51,1,.085,140);
  const length=181, total=10, gateStep=15, xLimit=5.16, yLimit=3.42;
  const gates=[],storms=[],scenery=[],flashes=[],shards=[],wisps=[];
  const fog=new T.Fog(0xbce4ff,18,85);
  const sunSky=new T.HemisphereLight(),key=new T.DirectionalLight(),edgeLight=new T.DirectionalLight();
  const marker=V(), temp=new T.Object3D();
  const smooth=(a,b,v)=>{let q=sat((v-a)/(b-a));return q*q*(3-2*q)};
  const damp=(a,b,k,dt)=>blend(a,b,1-Math.exp(-k*dt));
  let rndSeed,random=()=>((rndSeed=(Math.imul(rndSeed,1664525)+1013904223)>>>0)/4294967296);
  const uniform=(a,b)=>a+(b-a)*random();
  let from,to,level,weather,notify,sound,ready=false;
  let x,y,distance,vx,vy,clock,fuel,burn,empty,points,hits,stun,shove,done,vent,arrival;
  let pilot,pilotTick,dock,dockTick,focus,aim,streaks,trailBuffer,confetti,smokeLight,jet;
  let next,seedHeading,wind,launch;
  const skyBlue=C(0xa9dff4),skyDusk=C(0xffb184),skyNight=C(0x304b88),violet=C(0x767eac);
  const topDay=C(0xfff9ec),topNight=C(0x9abfff),topEvening=C(0xffb36e);
  const accents=[0xf45436,0xf5a628,0xf45855,0x665ada,0x3cc4ea,0xf2792f,0x875bdb,0xfa6981,0x7283e9];
  const saved=new Set();
  // Sprite geometry and the meadow's texture atlases are shared by the main scene.
  function resources(tree,bag){
    tree.traverse(o=>{
      if(o.geometry&&!o.isSprite)bag.add(o.geometry);
      if(o.isInstancedMesh)bag.add(o);
      const list=Array.isArray(o.material)?o.material:[o.material];
      for(let m of list){
        if(!m||bag.has(m))continue;
        bag.add(m);
        for(const a of Object.values(m))if(a&&a.isTexture)bag.add(a);
        if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value?.isTexture)bag.add(u.value);
      }
    });
  }
  function dispose(){
    const trash=new Set();
    resources(airScene,trash);
    for(const m of materialCache.values())saved.add(m);
    for(const o of trash)if(!saved.has(o))o.dispose();
    airScene.clear(); saved.clear();
    for(const a of [gates,storms,scenery,flashes,shards,wisps])a.length=0;
    dock=pilot=focus=aim=streaks=trailBuffer=confetti=pilotTick=dockTick=smokeLight=jet=null;
    notify=sound=null;ready=false;
  }
  function light(color,glint,b=.5){
    return new T.MeshStandardMaterial({color,emissive:glint,emissiveIntensity:b,roughness:.44});
  }
  function jewel(shape,thickness,bevel){
    const path=new T.Shape();
    shape.forEach(([a,b],i)=>{if(i)path.lineTo(a,b);else path.moveTo(a,b)});
    path.closePath();
    const g=new T.ExtrudeGeometry(path,{depth:thickness,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    return g.translate(0,0,-thickness*.5);
  }
  function makeGates(){
    const starGeom=jewel(Array.from({length:10},(_,i)=>{
      const a=PI*.5+i*PI*.2,r=i%2?.209:.418;return [r*cos(a),r*sin(a)]
    }),.091,.052);
    const band=new T.TorusGeometry(1.94,.094,9,72), trim=new T.TorusGeometry(2.107,.023,5,68);
    const seal=light(0xffd431,0xff8b0a,.87);
    const crown=new T.Group();
    for(let k=0;k<12;k++){
      const a=k*TAU/12,p=group(crown,1.936*cos(a),1.936*sin(a));
      p.rotation.z=a-PI*.5;
      const r=k%3===0?1:.52;
      mesh(p,new T.OctahedronGeometry(.157),0xffd452,0,0,.052).scale.set(.91*r,1.83*r,.78*r);
      if(k%3===0){
        for(let s of [-1,1])ell(p,s*.232,.002,.03,.056,.082,.09,0xfffadc,ico);
      }
    }
    bake(crown);
    // Adjacent targets can be reached even at maximum thrust.
    let side=random()<.5?-1:1,alt=random()<.5?-1:1;
    const path=[
      [[0,0],[2.49,1.13],[3.39,-1.57],[.23,-2.33],[-3.34,-.45],[-2.29,2.21],[1.24,1.71],[3.22,-1.03],[.06,-1.86],[-1.44,.83]],
      [[0,0],[1.74,-1.99],[-1.84,-1.41],[-3.47,1.2],[-.45,2.47],[2.99,.54],[2.52,-2.05],[-.41,-1.17],[-3.12,1.17],[.18,1.37]],
      [[0,0],[2.47,.43],[-.27,2.09],[-3.25,.61],[-.42,-1.83],[3.13,-.73],[.55,1.71],[-2.68,1.75],[-2.73,-.99],[.46,-1.67]],
      [[0,0],[2.53,-1.12],[2.68,1.64],[-.84,1.38],[-3.34,-.22],[-2.48,-2.19],[.24,-1.15],[3.38,-.33],[1.78,2.20],[-1.46,1.45]]
    ][(to+2*from+3)%4];
    for(let i=0;i<total;i++){
      const p=group(airScene,0,0,-gateStep*(i+1));
      if(i>0)p.position.set(path[i][0]*side+uniform(-.32,.32),path[i][1]*alt+uniform(-.29,.29),p.position.z);
      const outer=mesh(p,band,light(0xffa51f,0xff7700,.82));
      const inner=mesh(p,trim,new T.MeshBasicMaterial({color:0xfff6bd}));
      const jewels=crown.clone();p.add(jewels);
      const glints=jewels.children.find(o=>o.isMesh);
      glints.material=glints.material.clone();
      for(const o of [inner,outer,glints]){o.material.transparent=true;o.material.depthWrite=false}
      const star=mesh(p,starGeom,seal),shine=glow(p,0,0,.12,0xffb418,2.47,.69);
      gates.push({p,outer,inner,jewels,glints,star,shine,s:-p.position.z,x:p.position.x,y:p.position.y,won:false});
    }
    // A moving sight sits in the actual depth plane of the next hoop.
    aim=group(airScene);focus=group(aim);
    for(let i=0;i<2;i++){
      const outline=i?[[-.162,.191],[-.016,.191],[.16,0],[-.016,-.191],[-.162,-.191],[.012,0]]:
        [[-.257,.234],[.003,.234],[.219,0],[.003,-.234],[-.257,-.234],[-.048,0]];
      const arrow=new T.ShapeGeometry(new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v))));
      const ink=new T.MeshBasicMaterial({color:i?0xfffbe3:0x145879,transparent:true,depthTest:false,depthWrite:false});
      for(let k=0;k<2;k++){
        const face=mesh(focus,arrow,ink,.378*k,0,0,false);
        face.renderOrder=40+i;
      }
    }
  }
  function makeStorms(){
    const boltGeo=jewel([[.054,.46],[-.344,-.054],[-.076,-.054],[-.203,-.441],[.323,.116],[.082,.116],[.279,.46]],.065,.033);
    const lightning=light(0xffc521,0xff8d11,1.14);
    const cloudRoot=new T.Group();
    for(let [xx,yy,zz,r,s,c] of [
      [0,.24,-.12,1.21,.98,0x65618a],[-1.11,-.041,-.11,.727,.67,0x555581],
      [1.1,-.068,.07,.762,.67,0x635984],[.69,.37,-.09,.721,.711,0x73699d],
      [-.65,.56,-.06,.65,.704,0x77689b],[-.89,-.308,.398,.673,.515,0x504275],
      [.834,-.298,.42,.665,.529,0x494473],[.02,-.177,.476,1.101,.83,0x41385e]
    ])ell(cloudRoot,xx,yy,zz,r,s,r*.728,c);
    for(let side of [-1,1]){
      ell(cloudRoot,side*.405,.073,1.184,.188,.204,.081,0x2a203c);
      ell(cloudRoot,side*.405,.065,1.246,.097,.134,.04,0xffb11d);
      box(cloudRoot,side*.428,.203,1.28,.421,.108,.059,0x251c38).rotation.z=side*.42;
      for(let k=0;k<3;k++)pole(cloudRoot,[side*(.65+k*.35),-.72,.15],[side*(.65+k*.35)-.134,-1.04-k*.096,.15],.034,0x66cbff,.049,6);
    }
    bake(cloudRoot);
    for(let i=0;i<total-1;i++){
      if(weather==='clear'&&i%2===0||weather==='wind'&&i%3===0)continue;
      const a=gates[i],b=gates[i+1];
      const tx=(a.x+b.x)/2,ty=(a.y+b.y)/2;
      const side=tx>0?-1:1,off=weather==='storm'?2.62:3;
      const px=clamp(tx+side*off,-4.64,4.64),py=clamp(ty+(ty>0?-.94:.94),-2.4,2.4);
      const p=group(airScene,px,py,-(a.s+b.s)*.5);p.add(cloudRoot.clone());
      const flash=mesh(p,boltGeo,lightning,0,-.821,1.01);
      const spark=glow(p,0,-.827,1.162,0xff851d,1.71,.655);
      storms.push({p,x:px,y:py,s:-p.position.z,flash,spark,offset:uniform(0,TAU),hit:false,passed:false});
    }
  }
  function floating(p,r,theme,full=false){
    const count=full?25:13, contour=[];
    for(let i=0;i<count;i++){
      let a=i/count*TAU,scale=r*uniform(.91,1.046);
      contour.push([cos(a)*scale,.78*sin(a)*scale]);
    }
    const terrain=group(p);
    mass(terrain,contour,true);
    const color=[0xa4cc51,0xe1ce5f,0x83bc65,0x7ab796,0xe7f9ff,0x89bd73,0x79819d,0x6dd9bf,0xb8b3ef][theme];
    topFace(terrain,contour,turf,new T.MeshStandardMaterial({color,side:T.DoubleSide}));
    for(let i=0;i<count;i++){
      const [xx,zz]=contour[i];
      if(i%3===1)vine(terrain,xx*1.022,turf,zz*1.022,uniform(.788,1.74));
      if(i%2===0)boulder(terrain,xx*.885,-.869,zz*.885,uniform(.38,.66),pick(basalt),1.31);
      if(i%2===1||full)boulder(terrain,xx*.908,turf,zz*.918,uniform(.172,.42),pick(theme===4?[0xf6faff,0xc1d6e9]:greens),.83);
      if(full&&i%2===1)bush(terrain,xx*.927,turf,zz*.924,.347);
    }
    if(!full){
      terrain.scale.y=.64;
      pine(p,0,.131,-.186,uniform(2.25,3.24),theme%3);
      pine(p,-.783,.131,.25,1.64,1);
      if(random()<.5)pine(p,.83,.131,.421,1.066,3);
    }else{
      for(let [xx,zz,hh,t] of [[-3.59,-1.34,3.04,1],[-3.77,-.33,2.14,2],[-2.83,-1.48,1.63,3],[3.33,-1.45,2.86,1],[3.96,-.298,2.06,0],[3.331,.664,1.38,2]])pine(p,xx,turf,zz,hh,t);
      const pier=group(p,-1.41,turf+.016,3.18);
      pier.rotation.y=-.27;
      for(let j=-7;j<=7;j++)box(pier,0,.047,j*.211,1.72,.123,.199,j%2?0xbc703e:0xd38e54);
      for(let s of [-1,1]){
        box(pier,.676*s,-.02,0,.098,.185,3.22,0x87502b);
        for(let z of [-1.25,.19,1.44]){
          cyl(pier,.827*s,.233,z,.077,.086,1.15,0x8c4b2b,9);
          cyl(pier,.827*s,.744,z,.084,.087,.093,0xffd084,10);
          ell(pier,.827*s,.84,z,.111,.129,.111,0xffb834,ico);
        }
      }
      for(let side of [-1,1]){
        const f=group(p,2.3*side,turf,2.31);
        cyl(f,0,.855,0,.035,.052,1.746,0x8b572e);
        ell(f,0,1.771,0,.082,.082,.082,0xffcd46);
        const flag=jewel([[0,0],[.79,-.04],[.536,-.25],[.79,-.481],[0,-.498]],.019,.006);
        mesh(f,flag,accents[theme],.026,1.658,0);
        ell(f,.267,1.426,.019,.103,.103,.015,0xfff3bc,ico);
      }
    }
    bake(p);
  }
  function landscape(){
    const destination=group(airScene,1.39,-2.967,-length-4.88);
    dock=destination;
    floating(destination,4.89,to,true);
    const anchor=group(destination,to===0?-.71:0,turf,-.517);
    dockTick=to===0?buildLighthouse(anchor,api):makeLandmark(anchor,to);
    if(to===0)bake(anchor);
    if(to===7){
      // Preserve the already batched mast, which has its own animated transform.
      for(const node of anchor.children)if(node.isGroup&&node.children.some(o=>o.isMesh&&o.material.vertexColors))node.userData.dynamic=true;
      bake(anchor);
    }
    const cloudGeo=new T.SphereGeometry(1,10,7),cloudSet=[];
    for(let i=0;i<5;i++){
      const haze=new T.Group(),main=uniform(-1.56,1.56),depth=uniform(.46,1.16);
      const upper=weather==='storm'?0xe1e4f4:0xf8fcff,lower=weather==='storm'?0xc3cde1:0xe7f4ff;
      for(let k=-3;k<=3;k++){
        const r=uniform(.01,.59)+1.302-.21*abs(k-main);
        ell(haze,k,uniform(-.3,.14),uniform(-.26,.35),r*1.35,r*depth,r,upper,cloudGeo);
        if(i%2===1)ell(haze,k*1.13,-.46,.541,r*1.314,r*.579,r*.861,lower,cloudGeo);
      }
      bake(haze);cloudSet.push(haze);
    }
    const examples=[];
    for(let k=0;k<4;k++){
      const prototype=new T.Group();
      floating(prototype,1.773+.12*k,k<2?from:to);
      examples.push(prototype);
    }
    for(let k=0;k<23;k++){
      const s=uniform(-1.8,1.85)+k*9.1,side=k%2===1?-1:1;
      const size=uniform(.71,1.88);
      const obj=examples[k%4].clone();
      obj.position.set((8.32+size*1.39+uniform(0,6))*side,uniform(-6.11,2.9),-s);
      obj.rotation.y=uniform(-1.6,1.6);obj.scale.setScalar(size);
      airScene.add(obj);scenery.push({obj,s,y:obj.position.y,side,shift:0});
    }
    for(let k=0;k<73;k++){
      const s=k*2.95+uniform(-1.6,1.7),side=k%2===1?-1:1,under=k%3===0;
      const obj=cloudSet[k%5].clone(),size=uniform(.61,2.39);
      obj.position.set(side*(under?uniform(0,12):uniform(10,23)+size*3.29),under?uniform(-14,-9.35):uniform(-8.69,6.17),-s);
      obj.scale.set(size*1.16,size*.74,size);airScene.add(obj);
      scenery.push({obj,s,y:obj.position.y,side,shift:uniform(.2,1.5)});
    }
  }
  function effects(){
    confetti=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({vertexColors:false}),86);
    confetti.frustumCulled=false;airScene.add(confetti);
    for(let j=0;j<confetti.count;j++)shards.push({life:0,loc:V(),vel:V()});
    const ringGeo=new T.TorusGeometry(1,.024,6,56);
    for(let i=0;i<3;i++){
      const p=mesh(airScene,ringGeo,new T.MeshBasicMaterial({color:0xffdb58,transparent:true,depthWrite:false}),0,0,0,false);
      p.visible=false;flashes.push({p,age:1});
    }
    const lineGeo=new T.BufferGeometry();
    trailBuffer=new T.BufferAttribute(new Float32Array(6*84),3);
    lineGeo.setAttribute('position',trailBuffer);
    streaks=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0xfffcdf,opacity:.4,transparent:true,depthWrite:false}));
    streaks.frustumCulled=false;airScene.add(streaks);
    for(let i=0;i<84;i++){
      const a=random()*TAU,r=uniform(2.36,7.56);
      wisps.push({x:r*cos(a)*1.42,y:r*sin(a),z:uniform(0,19),k:uniform(.32,1.14)});
    }
    smokeLight=glow(pilot,0,-1.235,.177,0xff6337,1.62,.02);
    jet=glow(pilot,0,-1.166,.278,0xffdc66,.847,.08);
  }
  function pop(p,good){
    let f=flashes.find(v=>v.age>=.65)||flashes[0];f.age=0;f.p.visible=true;
    f.p.position.copy(p);f.p.material.color.setHex(good?0xffcb38:0xc199ff);
    const palette=good?[0xfffbe0,0xffc01e,0xff852d,0x36f5dd]:[0x6134af,0xdfc1ff,0x725f9e,0x8dd2ff];
    let n=0;
    for(let i=0;i<shards.length&&n<39;i++){
      let b=shards[i];if(b.life>0)continue;
      const a=uniform(0,TAU),r=uniform(1.32,4.05);
      b.loc.copy(p);b.loc.x+=cos(a)*.386;b.loc.y+=sin(a)*.386;
      b.vel.set(cos(a)*r,sin(a)*r+.77,uniform(-6.1,-.74));b.life=uniform(.49,1.02);b.phase=a;
      confetti.setColorAt(i,C(palette[n%4]));n++;
    }
    confetti.instanceColor.needsUpdate=true;
  }
  function begin(opts={}){
    if(ready)dispose();
    from=clamp(opts.from|0,0,8);to=clamp(opts.to|0,0,8);level=clamp(opts.level|0,0,3);
    weather=opts.weather||'clear';notify=opts.notify||(()=>{});sound=opts.sound||(()=>{});
    x=y=distance=vx=vy=clock=burn=points=hits=stun=shove=vent=arrival=next=launch=0;
    fuel=100;done=empty=false;
    wind=weather==='storm'?1.11:weather==='wind'?.817:.183;
    rndSeed=391832+from*85837+to*8753+Math.round(wind*1024);
    seedHeading=uniform(-PI,PI);
    resources(scene,saved);resources(skyScene,saved);
    for(const r of [cube,egg,poly,ico,plane,hazeMap,shadeMat,ambTex,turfMat,colorMat,lampGlass])saved.add(r);
    airScene.fog=fog;
    airScene.add(sunSky,key,edgeLight);
    key.position.set(-4.6,7.9,5.23);edgeLight.position.set(4,3,-6);
    const keep=seed;
    try{
      seed=rndSeed;
      pilot=group(airScene);pilot.scale.setScalar(.822);
      pilotTick=buildAirBalloon(pilot,api);bake(pilot);
      makeGates();makeStorms();landscape();effects();
    }finally{seed=keep}
    ready=true;step(0,{});
  }
  function moveStorm(a){
    a.p.position.x=a.x+(.23+.52*wind)*sin(clock*1.48+a.offset);
    a.p.position.y=a.y+.274*cos(clock*1.947+a.offset);
  }
  function simulate(dt,input){
    clock+=dt;stun=max(0,stun-dt);vent=max(0,vent-dt);
    const ux=clamp(input.x||0,-1,1),uy=clamp(input.up||0,-1,1);
    const ux0=abs(ux)<.066?0:ux,uy0=abs(uy)<.066?0:uy;
    if(empty&&fuel>=15)empty=false;
    const fast=input.boost&&!empty&&fuel>0&&stun<.18&&distance<155;
    if(fast&&vent===0&&burn<.055){sound('jump');vent=1.12}
    burn=damp(burn,fast?1:0,6.7,dt);
    fuel=clamp(fuel+dt*(fast?(-18.4+level*1.17):(4.15+level*.49)),0,100);
    if(fuel<=.001)empty=true;
    const boosts=1+burn*(.447+.036*level);
    const cruise=(7.21+.233*sin(clock*1.42)+.179*cos(clock*.537+seedHeading))*boosts;
    launch=smooth(0,.91,clock);
    const prev=distance;
    distance=min(length,distance+dt*cruise*(1-.61*sat(stun/.66))*(.594+.406*launch));
    const target=gates[next],delta=target?target.s-distance:99;
    const sideWind=wind*(.587*sin(1.31*clock+seedHeading)+.492*sin(clock*.759-1.4));
    // Small trim correction helps a released stick settle without steering the route.
    const close=target&&delta>0&&delta<9.2&&Math.hypot(x-target.x,y-target.y)<2.38+.19*level;
    const slip=close&&!ux0?(target.x-x)*(.483+.106*level):0;
    const lift=close&&!uy0?(target.y-y)*(.483+.106*level):0;
    const agility=1+.044*level;
    vx=damp(vx,ux0*5.42*agility+sideWind+slip+shove*stun,abs(ux0)>.01?6.45:8.22,dt);
    vy=damp(vy,uy0*4.39*agility+.312*wind*sin(1.95*clock)+lift-stun*1.35,6.21,dt);
    x=clamp(x+vx*dt,-xLimit,xLimit);y=clamp(y+vy*dt,-yLimit,yLimit);
    if(abs(x)===xLimit)vx*=.36;
    if(abs(y)===yLimit)vy*=.36;
    arrival=smooth(153.1,179,distance);
    if(distance>153.1){
      const k=arrival*(1-Math.exp(-4.11*dt));
      x=blend(x,-2.493,k);y=blend(y,-.509,k);
      vx*=1-k;vy*=1-k;
    }
    if(target&&distance>=target.s&&prev<target.s){
      const r=Math.hypot(x-target.x,y-target.y);
      target.won=r<=1.963+.103*level;
      if(target.won){
        points++;fuel=min(100,fuel+12+level);
        sound('collect');pop(target.p.position,true);
        if(points===total)notify('星环全收集！');
      }
      next++;
    }
    for(const a of storms){
      if(a.passed)continue;
      moveStorm(a);
      if(a.s-distance<-.02){
        a.passed=true;
        const dx=x-a.p.position.x,dy=y-a.p.position.y;
        if((dx/2.078)**2+(dy/1.636)**2<=1){
          a.hit=true;hits++;
          const loss=min(Math.round(fuel),18-2*level);
          fuel=max(0,fuel-loss);stun=.723;shove=dx<0?-3.33:3.33;
          sound('hurt');pop(a.p.position,false);notify(loss?'撞上雷云，燃料 −'+loss:'撞上雷云，短暂减速');
        }
      }
    }
    if(distance>=length){done=true;distance=length}
    for(const b of shards)if(b.life>0){b.life-=dt;b.loc.addScaledVector(b.vel,dt);b.vel.y-=dt*3.4}
    for(const f of flashes)f.age+=dt;
  }
  function step(dt,input={}){
    if(!ready||done)return;
    let left=clamp(dt,0,.1);
    while(left>1e-7&&!done){
      const d=min(1/48,left);simulate(d,input);left-=d;
    }
  }
  function pose(){
    const now=clock,shake=stun*stun,aspect=cam.aspect||1,small=sat((1.16-aspect)/.74);
    const bob=.056*sin(now*2.52);
    pilot.position.set(x,y+bob,-distance);
    pilot.rotation.set(.039*sin(now*2.13)+.087*burn-.018*vy,-.28+.25*sin(now*.81)-.047*vx,-vx*.036+.04*sin(now*1.54)+.34*shake*sin(19*now));
    pilotTick(now,nite,dusk);
    smokeLight.material.opacity=.75*burn;
    jet.material.opacity=.19+.81*burn;
    const cameraRange=8.63+small*1.76+2.1*arrival+.16*sin(now*.882);
    eye.aspect=aspect;eye.fov=50.6+small*12.5+burn*4.9;eye.updateProjectionMatrix();
    eye.position.set(blend(x*(.693+small*.179),.41,arrival)+.13*shake*sin(now*32),
      blend(3.53+.828*y,1.739,arrival)+shake*.169*cos(now*41),
      -distance+cameraRange);
    marker.set(blend(x*.712,0,arrival),blend(-.59+.75*y,.061,arrival),-distance-9.64+arrival*6.34);
    eye.lookAt(marker);eye.rotateZ(-.008*vx+.025*shake*sin(now*24));
    dock.visible=distance>length-68;
    if(dock.visible){
      dock.position.y=-2.967+.067*sin(now*.78);
      if(typeof dockTick==='function')dockTick(now,nite,dusk);
    }
    for(const item of scenery){
      const d=item.s-distance;
      item.obj.visible=d>-9&&d<78;
      if(!item.obj.visible)continue;
      item.obj.position.y=item.y+(.179+.068*item.shift)*sin(item.s+now*.646);
      if(item.shift)item.obj.rotation.y=.183*sin(now*.37+item.s);
    }
    for(let i=0;i<gates.length;i++){
      const g=gates[i],remaining=g.s-distance;
      g.p.visible=remaining>-2.8&&remaining<53.55;
      if(!g.p.visible)continue;
      const edge=smooth(0,g.won?2.8:1.68,-remaining),inFocus=i===next&&Math.hypot(x-g.x,y-g.y)<=1.963+level*.103;
      const fade=(1-smooth(45,53.55,remaining))*(1-edge);
      g.jewels.rotation.z=now*.317+i;
      g.star.rotation.y=.642*sin(now*2.8+i);
      g.star.rotation.z=.115*sin(now*3.4+i);
      g.star.scale.setScalar((.97+.092*sin(3.76*now+i))*(1-edge));
      g.star.visible=g.shine.visible=remaining>0;
      g.shine.material.opacity=(.62+.153*sin(3.76*now+i))*fade;
      g.outer.material.color.setHex(inFocus||g.won?0x1ddab5:0xffa51f);
      g.outer.material.emissive.setHex(inFocus||g.won?0x20dabf:0xff7700);
      g.outer.material.opacity=g.inner.material.opacity=g.glints.material.opacity=fade;
      g.p.scale.setScalar((1-smooth(45,53.55,remaining))*(1+edge*(g.won?.73:.111)));
    }
    const g=gates[next];
    aim.visible=!!g;
    if(g){
      const dist=g.s-distance;
      const angle=Math.atan2(g.y-y,g.x-x);
      aim.position.set(x+.37*cos(angle),y+.37*sin(angle)+max(0,1.76-dist*.187),-g.s+.264);
      aim.visible=dist>1.2&&Math.hypot(g.x-x,g.y-y)>1.963+.103*level;
      aim.rotation.z=angle;
      aim.scale.setScalar(1.13+.124*sin(6.24*now));
    }
    for(const a of storms){
      const dist=a.s-distance;
      a.p.visible=dist>-3.26&&dist<52;
      if(!a.p.visible)continue;
      const fade=(1-smooth(42,52,dist))*(1-smooth(0,3.26,-dist));
      a.p.scale.setScalar(fade);
      a.p.rotation.z=.078*cos(2.1*now+a.offset);
      a.flash.scale.setScalar(.97+.142*cos(now*6.3+a.offset));
      a.spark.material.opacity=fade*(.59+.21*sin(now*6.3+a.offset));
    }
    for(let i=0;i<shards.length;i++){
      const b=shards[i],r=b.life<=0?0:.119*sat(b.life*2.34);
      temp.position.copy(b.loc);temp.scale.set(.566*r,r*1.33,.44*r);
      temp.rotation.set(now*6,i+now*8,i);temp.updateMatrix();
      confetti.setMatrixAt(i,temp.matrix);
    }
    confetti.instanceMatrix.needsUpdate=true;
    for(const f of flashes){
      f.p.visible=f.age<.65;
      if(f.p.visible){f.p.scale.setScalar(1.21+4.71*f.age);f.p.material.opacity=1-f.age/.65}
    }
    for(let i=0;i<wisps.length;i++){
      const a=wisps[i],z=(a.z+distance*(.747+a.k*.397)+now*.69)%19-13;
      const xx=x+a.x,yy=y+a.y+1.61;
      trailBuffer.setXYZ(i*2,xx,yy,z-distance);
      trailBuffer.setXYZ(i*2+1,xx-.071*wind,yy-(weather==='storm'?.281:.018),z-distance-(.214+1.17*burn)*a.k);
    }
    trailBuffer.needsUpdate=true;
    streaks.material.opacity=(.11+.333*burn+.07*wind)*(1-arrival);
    streaks.visible=arrival<.99;
  }
  function render(){
    if(!ready)return;
    pose();
    const a=dusk/max(.0001,1-nite);
    key.color.copy(topDay).lerp(topEvening,a).lerp(topNight,nite);
    key.intensity=2.51-.41*dusk-1.33*nite;
    sunSky.color.copy(topDay).lerp(skyDusk,a*.369).lerp(topNight,nite);
    sunSky.groundColor.setHex(0xa897bc);
    sunSky.intensity=1.69-.114*wind-.23*dusk-.88*nite;
    edgeLight.color.copy(topDay).lerp(topEvening,a).lerp(topNight,nite);
    edgeLight.intensity=1.76+.37*dusk-.42*nite;
    fog.color.copy(skyBlue).lerp(skyDusk,a).lerp(skyNight,nite).lerp(violet,.113*wind);
    const uniforms=skyMat.uniforms,pan=uniforms.pan.value,pitch=uniforms.pitch.value;
    uniforms.pan.value=seedHeading*.152+x*.013+clock*.0053;
    uniforms.pitch.value=.038+.022*y-.071*arrival;
    renderer.clear();renderer.render(skyScene,skyCam);renderer.render(airScene,eye);
    uniforms.pan.value=pan;uniforms.pitch.value=pitch;
  }
  function status(){
    return {progress:distance/length,rings:points,total,fuel,done,hits};
  }
  return {begin,step,render,status,dispose};
}
