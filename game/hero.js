function makeHero(parent,api){
  const body=group(parent,0,.735,0), chest=group(body,0,-.28,0), head=group(chest,0,.787,0);
  body.name='Courier'; body.userData.dynamic=true;
  const fur=0xfff3dc, cream=0xffdeae, umber=0x733420, saddle=0xa85428, caramel=0xd0803a,
    ink=0x15263c, teal=0x0f9194, darkTeal=0x09606b, aqua=0x55cbbe, navy=0x24465b,
    red=0xed2a26, wine=0xb81f26, gold=0xffbd41, pearl=0xffedac, white=0xfffcf4;
  const smoothBall=new T.SphereGeometry(1,26,18), bead=new T.SphereGeometry(1,10,7);
  const ball=(p,x,y,z,a,b,c,col)=>ell(p,x,y,z,a,b,c,col,a>.135?smoothBall:bead);
  const mix=(a,b,x)=>a+(b-a)*x, clip=x=>Math.min(1,Math.max(0,x)), pi=Math.PI;
  function ease(a,b,x){const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
  function rounded(p,x,y,z,w,h,d,r,col){
    const g=new T.BoxGeometry(w,h,d,5,5,5), a=g.attributes.position, n=g.attributes.normal;
    const lo=V(-w/2+r,-h/2+r,-d/2+r), hi=lo.clone().negate(), v=V(), q=V();
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i); q.copy(v).clamp(lo,hi); v.sub(q).normalize();
      n.setXYZ(i,v.x,v.y,v.z); q.addScaledVector(v,r); a.setXYZ(i,q.x,q.y,q.z);
    }
    return mesh(p,g,col,x,y,z);
  }
  function star(p,r,depth,bevel,color){
    const shape=new T.Shape(), points=[];
    for(let i=0;i<10;i++){
      const a=pi/2+i*pi/5, k=i%2?r*.52:r;
      points.push(new T.Vector2(k*Math.cos(a),k*Math.sin(a)));
    }
    for(let i=0;i<10;i++){
      const b=points[i], from=b.clone().lerp(points[(i+9)%10],.125), to=b.clone().lerp(points[(i+1)%10],.125);
      if(!i)shape.moveTo(from.x,from.y); else shape.lineTo(from.x,from.y);
      shape.quadraticCurveTo(b.x,b.y,to.x,to.y);
    }
    shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:3,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
    return mesh(p,geo,color,0,0,-depth/2);
  }
  const hitMaterials=[];
  function fix(p){
    bake(p);
    p.userData.dynamic=true;
    for(const m of p.children) if(m.isMesh&&m.material.vertexColors){
      m.material.emissive.setHex(0xff4720);
      m.material.emissiveIntensity=0;
      hitMaterials.push(m.material);
    }
  }
  // The little aviator's goggles sit above the eyes, leaving room for blinks.
  ball(head,0,0,0,.418,.364,.36,fur);
  const eyes=[];
  for(let s of [-1,1]){
    ball(head,.312*s,.257,-.043,.15,.154,.111,fur);
    ball(head,.316*s,.256,.039,.092,.096,.044,0xef9279);
    ball(head,.258*s,-.083,.275,.058,.035,.027,0xf49777).rotation.y=s*.52;
    const e=group(head,.164*s,-.021,.331);
    e.rotation.y=s*.33;
    ball(e,0,0,0,.036,.053,.024,ink);
    ball(e,-.008,.016,.022,.011,.012,.006,white);
    ball(e,.008,-.021,.021,.005,.006,.003,0x91dce6);
    fix(e); eyes.push(e);
    const lens=group(head,s*.17,.202,.255);
    lens.rotation.order='YXZ';lens.rotation.y=s*.37;lens.rotation.x=-.59;
    ball(lens,0,0,0,.195,.158,.075,umber);
    ball(lens,0,.005,.028,.17,.141,.071,gold);
    ball(lens,0,.005,.047,.142,.116,.068,ink);
    ball(lens,-.019,.044,.108,.076,.024,.01,0x77d6ed).rotation.z=.13;
    ball(lens,.072,-.046,.099,.026,.011,.007,0x4094b1).rotation.z=.25;
    ball(head,s*.377,.135,.117,.043,.063,.061,saddle);
    ball(head,s*.406,.136,.119,.02,.024,.023,gold);
  }
  ball(head,0,.196,.316,.065,.033,.025,umber);
  const strap=mesh(head,new T.CylinderGeometry(.912,1,.079,36,1,true),umber,0,.137,0);
  strap.scale.set(.411,1,.356);
  const tab=group(head,0,.14,-.334);tab.rotation.x=-.38;
  rounded(tab,0,0,0,.189,.108,.034,.015,gold);
  rounded(tab,0,0,-.017,.145,.071,.025,.009,saddle);
  for(let x of [-.045,.045]) ball(tab,x,0,-.032,.013,.013,.007,pearl);
  ball(head,0,-.105,.338,.147,.111,.091,cream);
  ball(head,0,-.075,.423,.065,.044,.024,ink);
  ball(head,-.019,-.065,.445,.014,.006,.003,0x7a8fa0);
  for(const s of [-1,1]){
    pole(head,[0,-.105,.428],[.009*s,-.136,.427],.0045,umber);
    pole(head,[.009*s,-.136,.427],[.036*s,-.14,.423],.0045,umber);
    pole(head,[.036*s,-.14,.423],[.048*s,-.128,.42],.0045,umber);
  }
  fix(head);
  // Short double-breasted coat, brass buttons and a diagonal satchel strap.
  ball(chest,0,.049,0,.236,.121,.172,navy);
  ball(chest,0,.215,0,.272,.273,.207,teal);
  const hem=cyl(chest,0,.094,0,.25,.265,.081,darkTeal,24);hem.scale.z=.756;
  const welt=cyl(chest,0,.068,0,.267,.266,.016,aqua,24);welt.scale.z=.758;
  for(let i=0;i<3;i++) for(const s of [-1,1]){
    const y=.135+.081*i;
    ball(chest,.059*s,y,.201-(i===1?0:.01),.019,.019,.014,gold);
  }
  const sling=group(chest);
  const thread=[];
  for(let i=0;i<=18;i++){
    const t=i/18,x=.206-.415*t,y=.404-.295*t;
    const z=.213*Math.sqrt(Math.max(.04,1-(x/.28)**2-((y-.215)/.279)**2));
    thread.push([x,y,z]);
  }
  for(let i=0;i<18;i++)pole(sling,thread[i],thread[i+1],.029,saddle,.029,8);
  rounded(sling,.075,.308,.198,.077,.061,.026,.01,gold).rotation.z=.62;
  const bag=group(chest,-.025,.179,-.213);bag.rotation.z=-.09;
  rounded(bag,0,0,0,.458,.357,.177,.061,umber);
  rounded(bag,0,-.008,-.019,.442,.318,.18,.049,saddle);
  rounded(bag,0,.064,-.046,.467,.212,.171,.054,caramel);
  rounded(bag,0,.037,-.127,.329,.187,.038,.018,0x8e4322);
  rounded(bag,0,.04,-.148,.293,.152,.021,.01,fur);
  for(let s of [-1,1]){
    pole(bag,[s*.137,.103,-.16],[0,.025,-.161],.006,0xc78b53);
    pole(bag,[s*.137,-.026,-.16],[s*.053,.048,-.16],.0035,0xe9bd85);
    rounded(bag,.187*s,-.024,-.11,.041,.172,.049,.016,umber);
    rounded(bag,.187*s,-.043,-.137,.052,.039,.015,.007,gold);
    ball(bag,.187*s,.034,-.137,.012,.012,.007,pearl);
  }
  ball(bag,0,.021,-.165,.037,.037,.012,wine);
  ball(bag,0,.021,-.171,.031,.031,.011,red);
  const badge=group(bag,0,.021,-.182); star(badge,.018,.003,.001,gold);
  ball(chest,.106,-.039,-.171,.086,.08,.084,fur);
  ball(chest,0,.438,0,.299,.106,.263,wine);
  ball(chest,0,.467,0,.3,.092,.262,red).rotation.z=-.077;
  ball(chest,.211,.446,-.162,.091,.087,.102,red);
  fix(chest);
  // Each segment is rigid locally. Only the joints and the silk tails deform.
  const legs=[], arms=[], down=V(0,-1,0),up=V(0,1,0);
  for(let s of [-1,1]){
    const thigh=group(body),shin=group(body),boot=group(body);
    ball(thigh,0,-.085,0,.101,.145,.099,navy);fix(thigh);
    cyl(shin,0,-.07,0,.096,.087,.16,navy,14);
    ball(shin,0,-.009,0,.096,.084,.094,navy);
    cyl(shin,0,-.121,0,.099,.102,.116,saddle,16);
    cyl(shin,0,-.078,0,.111,.11,.053,umber,16);
    cyl(shin,0,-.065,0,.112,.112,.014,caramel,16);
    fix(shin);
    ball(boot,0,-.016,.041,.113,.091,.166,saddle);
    ball(boot,0,.016,-.013,.106,.099,.11,umber);
    rounded(boot,0,-.085,.044,.221,.063,.315,.031,0x482628);
    ball(boot,0,-.015,.12,.106,.074,.102,caramel);
    rounded(boot,s*.101,.025,.01,.02,.046,.068,.009,gold);
    fix(boot); legs.push({s,thigh,shin,boot});
    const sleeve=group(chest),cuff=group(chest),paw=group(chest);
    ball(sleeve,0,-.057,0,.104,.149,.108,teal);
    cyl(sleeve,0,-.127,0,.096,.091,.073,teal,14);
    fix(sleeve);
    ball(cuff,0,0,0,.09,.085,.093,teal);
    cyl(cuff,0,-.078,0,.09,.092,.14,teal,14);
    cyl(cuff,0,-.117,0,.098,.101,.063,darkTeal,14);
    cyl(cuff,0,-.129,0,.102,.102,.014,gold,14);
    fix(cuff);
    ball(paw,0,0,0,.092,.099,.095,fur);
    ball(paw,-s*.067,.02,.043,.044,.052,.047,cream);
    fix(paw); arms.push({s,sleeve,cuff,paw});
  }
  const wand=group(chest), hand=group(wand,0,.781,0);
  hand.name='Starlight';
  cyl(wand,0,.333,0,.024,.032,.848,gold,14);
  cyl(wand,0,0,0,.035,.037,.221,umber,14);
  for(let y of [-.11,.11,.164,.579,.627])cyl(wand,0,y,0,.041,.041,.025,gold,16);
  ball(wand,0,-.123,0,.046,.05,.046,gold);
  ball(wand,0,.64,0,.06,.072,.06,teal);
  cyl(wand,0,.663,0,.073,.046,.047,gold,14);
  star(hand,.164,.048,.017,0xff9d17);
  const starMat=new T.MeshStandardMaterial({color:0xffea77,emissive:0xffc132,emissiveIntensity:1});
  star(hand,.136,.079,.01,starMat);
  const halo=api.glow(hand,0,0,0,0xffc52e,.69,.44);
  fix(wand);
  const silk=new T.MeshStandardMaterial({color:red,side:T.DoubleSide,roughness:.82});
  const ribbons=[];
  for(let j=0;j<2;j++){
    const cloth=new T.BufferGeometry(), count=22, points=new T.BufferAttribute(new Float32Array(6*(count+1)),3),ids=[];
    for(let i=0;i<count;i++){
      const k=2*i;ids.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    cloth.setAttribute('position',points);cloth.setIndex(ids);
    const flap=mesh(chest,cloth,silk);
    flap.frustumCulled=false;
    ribbons.push({points,count,cloth});
  }
  // Two-bone IK keeps a planted boot level even when the torso bobs.
  const axis=V(), bend=V(), mid=V(), start=V(), end=V(), d=V();
  function segment(joint,a,b){
    d.copy(b).sub(a); const len=d.length();
    joint.position.copy(a); joint.scale.y=len/.18;
    joint.quaternion.setFromUnitVectors(down,d.normalize());
  }
  function ik(a,b,upper,lower,x,y,z){
    axis.copy(b).sub(a);
    const len=axis.length();axis.normalize();
    bend.set(x,y,z);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    mid.copy(a).lerp(b,.5).addScaledVector(bend,Math.sqrt(Math.max(.0004,.181*.181-len*len*.25)));
    segment(upper,a,mid);segment(lower,mid,b);
  }
  let airborne=0, jog=0;
  function update(t,dt,s={}){
    const {speed=0,gait=0,vy=0,air=false,attack=-1,combo=0,dodge=-1,hit=0,ko=0,win=0}=s;
    const alpha=1-Math.exp(-Math.max(0,dt)*24);
    airborne=mix(airborne,air?1:0,alpha);
    jog=mix(jog,clip(speed),alpha);
    const phase=gait/1.56, step=phase*2*pi, stride=Math.cos(step+.36), bob=-Math.cos(step*2-2.31);
    const fallen=ease(0,1,ko), cheer=ease(0,.26,win)*(1-fallen);
    const tumble=dodge<0?0:Math.sin(pi*clip(dodge)), rolling=ease(.02,.98,dodge);
    const fly=airborne*(1-fallen), rise=clip(vy*.103+.49);
    const run=jog*(1-fly)*(1-tumble)*(1-fallen)*(1-cheer), breath=Math.sin(3.1*t);
    const strike=ease(0,.215,attack)*(1-ease(.666,1,attack))*(1-tumble)*(1-fallen);
    const burst=ease(.215,.352,attack)*(1-ease(.55,.716,attack))*(1-fallen);
    const cut=ease(.19,.685,attack), dir=combo===1?-1:1, whirl=combo===2;
    const sweep=dir*(2*cut-1), twist=(whirl?-.69:sweep*.85)*strike;
    const spin=whirl?2*pi*ease(.214,.82,attack):0;
    const cheerWave=cheer*Math.abs(Math.sin(t*5.1));
    const height=.735+run*(.014+.038*bob)+.004*breath-.063*strike+.18*cheerWave;
    body.position.set(.028*run*Math.sin(step),mix(height+.18*tumble,.369,fallen),-.08*hit);
    body.rotation.order='YXZ';
    body.rotation.set(2*pi*rolling-.32*hit*(1-fallen)-1.52*fallen,spin,.095*hit+.096*fallen);
    chest.rotation.order='YXZ';
    chest.rotation.set(.154*run+.079*fly+.108*burst-.057*strike-.083*cheer+.139*tumble,
      .153*stride*run*(1-strike)+twist,.052*run*Math.sin(step)+.092*sweep*strike+.078*cheer*Math.sin(t*5.1));
    head.rotation.set(-.112*run-.18*fly*(2*rise-1)-.107*cheer+.023*breath-.1*hit+.215*tumble,
      .078*Math.sin(1.37*t)-chest.rotation.y*.61,.055*Math.sin(2.45*t)+.082*cheer*Math.cos(5.1*t));
    const blink=Math.min(1,Math.abs((t+.17)%3.61-2.8)*12,Math.abs((t+.41)%5.17-1.63)*15);
    for(const e of eyes)e.scale.y=.075+.925*blink*(1-fallen)*(1-.79*hit);
    for(const material of hitMaterials)material.emissiveIntensity=.68*hit;
    for(const {s,thigh,shin,boot} of legs){
      const u=(phase+(s===1?.5:0))%1, ground=.372, q=clip((u-ground)/(1-ground));
      const swing=Math.sin(pi*q), toe=swing*Math.cos(pi*q);
      const z=u<ground?.29-u*1.56:-.29*Math.cos(pi*q);
      start.set(.123*s,-.28,0);
      const y=.1165-height+.159*swing*run+fly*(.074+.058*s)+.132*tumble+.19*fallen+.18*cheerWave;
      end.set(.129*s+.046*s*strike,y,z*run+(.16*s-.061)*fly+.075*s*strike+.087*tumble);
      ik(start,end,thigh,shin,0,0,1);
      boot.position.copy(end);
      boot.rotation.set(.68*toe*run+fly*(.37-.37*s)+.37*tumble,.094*s,0);
    }
    const azimuth=whirl?-1.07+.25*cut:sweep*1.02+.217;
    for(const {s,sleeve,cuff,paw} of arms){
      const right=s<0;
      start.set(.238*s,.334,0);
      const forward=s*stride*run;
      end.set(((right?.393:.356)+.057*fly+.028*Math.abs(forward))*s,
        .056+.039*(right?1:0)+.092*Math.abs(forward)+.23*fly,
        (right?.184:.074)+.177*forward+.062*fly);
      if(right){
        // Moving the shoulder forward lets the paw pass across the front of the coat.
        const cross=ease(.01,.84,azimuth);
        start.z=.091*strike*cross;
        start.x-=.012*strike*cross;
        end.x=mix(end.x,start.x+Math.min(.177,.356*Math.sin(azimuth)),strike);
        end.y=mix(end.y,.327-.087*sweep+.144*(1-cut),strike);
        end.z=mix(end.z,Math.max(.35*cross,.368*Math.cos(azimuth)+.03),strike);
      }else{
        end.x=mix(end.x,.452,strike);end.y=mix(end.y,.144,strike);
        end.z=mix(end.z,-.16-.083*sweep,strike);
      }
      end.x=mix(end.x,s*.497,cheer);
      end.y=mix(end.y,.556+.075*Math.sin(9*t+s),cheer);
      end.z=mix(end.z,.118,cheer);
      end.x=mix(end.x,s*.267,tumble);
      end.y=mix(end.y,.17,tumble);
      end.z=mix(end.z,.252,tumble);
      ik(start,end,sleeve,cuff,s*.55,-.77,-1);
      paw.position.copy(end);
      if(right){
        wand.position.copy(end);
        let yaw=mix(-1.125+.068*forward,azimuth,strike);
        let pitch=mix(.706+.21*forward+.04*breath+.28*fly,whirl?.065+.095*sweep:.103-.313*sweep,strike);
        yaw=mix(yaw,-1.32,cheer);pitch=mix(pitch,1.025+.174*Math.cos(9*t),cheer);
        yaw=mix(yaw,-2.45,tumble);pitch=mix(pitch,.77,tumble);
        d.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
        wand.quaternion.setFromUnitVectors(up,d);
      }
    }
    starMat.emissiveIntensity=.82+.17*Math.sin(t*5.5)+1.86*burst+.6*cheer;
    halo.material.opacity=.38+.071*Math.sin(t*5.5)+.42*burst+.08*cheer;
    halo.scale.setScalar(.728+.393*burst);
    for(let j=0;j<2;j++){
      const {points,count,cloth}=ribbons[j], gust=.88*run+.65*fly+.74*tumble+.79*burst;
      for(let i=0;i<=count;i++){
        const u=i/count, wave=8*u-t*(5+gust*4)+j*1.43;
        const x=.208+u*(.503-.129*j-.08*gust+.055*Math.sin(wave*.71));
        const y=.441+u*(-.183-.061*j+.214*gust+.061*Math.cos(wave));
        const z=-.176-u*(.208+.142*j+.498*gust+.055*Math.sin(wave))*(1-.89*fallen);
        const width=(.068-.011*j)*(1-.2*u), ang=.62*Math.sin(wave)+.26;
        const dy=width*Math.cos(ang),dz=width*Math.sin(ang);
        points.setXYZ(2*i,x,y-dy,z+dz);points.setXYZ(2*i+1,x+.018*u,y+dy,z-dz);
      }
      points.needsUpdate=true;cloth.computeVertexNormals();
    }
    hand.updateWorldMatrix(true,false);
  }
  update(0,0);
  return {update,hand,body};
}
