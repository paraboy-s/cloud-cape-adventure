function makeSpirit(parent,kind){
  const king=kind===2,swift=kind===1,pi=Math.PI,tau=2*pi;
  const {sin,cos}=Math,unit=v=>Math.max(0,Math.min(1,v||0)),ease=f=>f*f*(3-2*f);
  const [ink,base,mid,high,glint,accent]=king
    ?[0x1c133e,0x402263,0x6436a3,0x9152df,0xd696ff,0xff4774]
    :swift?[0x0a2145,0x114776,0x157eaf,0x19bccd,0x91f9ee,0x43f2de]
          :[0x201749,0x463688,0x6851bd,0x9676e6,0xdec0ff,0xff86a7];
  const gold=0xffb429,cream=0xffea80,copper=0xb66425,deep=0x130b2b;
  const body=group(parent),pivot=group(body),head=group(pivot),eye=group(pivot,0,.01,0),sigil=group(pivot);
  const tail=group(pivot,0,-.123,-.24),hands=[],wings=[],coats=[];
  const scale=king?1.71:swift?.98:1;
  body.scale.setScalar(scale);body.userData.dynamic=true;
  const phase=(parent.id*2.39996)%tau;
  const cloud=new T.IcosahedronGeometry(1,1),gem=new T.OctahedronGeometry(1),chip=new T.IcosahedronGeometry(1,0);
  const bead=(p,x,y,z,a,b,d,c,shape=cloud)=>ell(p,x,y,z,a,b,d,c,shape);
  function tile(p,pts,z,d,c,bevel=.003){
    const contour=new T.Shape(pts.map(q=>new T.Vector2(...q)));
    const geo=new T.ExtrudeGeometry(contour,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:1});
    return mesh(p,geo,c,0,0,z)
  }
  function bolt(p,x,y,z,s,c){
    const pts=[[.17,.53],[-.33,-.048],[-.026,-.048],[-.16,-.54],[.36,.087],[.048,.087],[.37,.53]];
    return tile(p,pts.map(([u,v])=>[x+s*u,y+s*v]),z,.042*s,c,s*.017)
  }
  // Faceted, tapered horns following an arcing centerline.
  function horn(p,points,radii,cols){
    const sides=8,verts=[],colors=[],normal=V(0,0,1);
    const path=points.map(a=>V(...a));
    const rings=path.map((v,i)=>{
      const axis=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      const u=V().crossVectors(axis,normal).normalize(),w=V().crossVectors(axis,u);
      return Array.from({length:sides},(_,j)=>{
        const t=tau*j/sides,r=radii[i];
        return v.clone().addScaledVector(u,cos(t)*r).addScaledVector(w,sin(t)*r)
      })
    });
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
      const a=rings[i],b=rings[i+1],k=(j+1)%sides,c=C(cols[i]);
      for(let point of [a[j],a[k],b[j],a[k],b[k],b[j]]){
        verts.push(...point.toArray());colors.push(c.r,c.g,c.b)
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    mesh(p,geo,new T.MeshStandardMaterial({vertexColors:true}));
  }
  function pack(node,materials){
    bake(node);
    for(const part of node.children)if(part.isMesh)materials.push(part.material);
  }
  // Dark central mask and the banks of cloud that form the cheeks and crest.
  bead(head,0,.002,-.036,.405,.362,.351,mid);
  bead(head,0,-.012,.107,.356,.299,.285,base);
  bead(head,0,-.009,.153,.313,.242,.257,ink);
  bead(head,0,.292,-.054,.196,.135,.189,high);
  bead(head,.063,.314,-.02,.125,.126,.125,high);
  bead(head,-.158,.326,.04,.095,.073,.107,glint);
  bead(head,0,-.258,-.031,.227,.131,.236,base);
  for(const side of [-1,1]){
    const s=side;
    bead(head,s*.289,.094,-.017,.164,.18,.223,high);
    bead(head,s*.329,-.058,.012,.15,.164,.173,mid);
    bead(head,s*.242,-.195,.034,.145,.144,.176,base);
    bead(head,s*.205,.225,.034,.135,.113,.17,high);
    bead(head,s*.202,.057,-.245,.167,.168,.132,mid);
    bead(head,s*.357,.151,.067,.053,.048,.073,glint);
    bead(head,s*.287,-.173,-.129,.108,.106,.125,mid);
    // Sloping brow ridges and bright eyes. Eye whites sit proud of the mask.
    const socket=bead(head,s*.132,.016,.365,.09,.097,.038,deep);
    socket.rotation.y=s*.37;
    const iris=bead(eye,s*.13,.006,.393,.056,.074,.029,0xffc11c);
    iris.rotation.set(0,s*.36,-s*.27);
    bead(eye,s*.121,.024,.417,.022,.028,.012,0xfffed6,chip);
    let brow=bead(head,s*.137,.101,.37,.134,.041,.047,mid);
    brow.rotation.order='YXZ';brow.rotation.y=s*.396;brow.rotation.z=s*.448;
    let ridge=bead(head,s*.14,.101,.396,.102,.014,.02,glint,chip);
    ridge.rotation.order='YXZ';ridge.rotation.y=s*.396;ridge.rotation.z=s*.448;
    bead(head,s*.219,-.069,.334,.041,.022,.019,king?0xf44775:0xff7e88,chip).rotation.y=s*.58;
    bead(head,s*.238,-.034,.313,.016,.013,.013,accent,chip);
    // Peeking ivory fangs and an impish smile.
    pole(head,[0,-.082,.399],[s*.064,-.073,.392],.012,deep,.012);
    cyl(head,s*.047,-.094,.397,.017,.002,.044,0xfff2d2,6);
    if(king){
      horn(head,[[s*.27,.196,-.038],[s*.376,.246,-.068],[s*.445,.315,-.066],[s*.457,.401,-.054],[s*.429,.48,-.006],[s*.389,.538,.048]],
        [.114,.104,.082,.057,.033,.003],[ink,copper,gold,0xffc448,cream]);
    }else if(swift){
      horn(head,[[s*.204,.198,.009],[s*.315,.274,-.063],[s*.365,.35,-.164],[s*.399,.419,-.303],[s*.43,.474,-.479]],
        [.107,.084,.066,.044,.002],[ink,gold,mid,glint]);
    }else{
      horn(head,[[s*.228,.221,-.018],[s*.285,.302,-.032],[s*.315,.367,-.036],[s*.318,.468,-.026],[s*.287,.553,.008]],
        [.092,.089,.079,.045,.002],[ink,copper,gold,cream]);
    }
    // Chunky suspended mitts. Small fingers and a contrasting cuff.
    const hand=group(pivot);hands.push([s,hand]);
    bead(hand,0,-.018,.015,.134,.121,.13,mid);
    for(let i=-1;i<=1;i++){
      bead(hand,i*.065,.004,.092,.057,.071,.059,high,chip);
    }
    bead(hand,-s*.103,-.041,.045,.058,.074,.076,base);
    cyl(hand,0,.061,-.018,.099,.107,.078,ink,10);
    cyl(hand,0,.095,-.017,.112,.106,.041,gold,10);
    bead(hand,0,.094,.092,.034,.039,.024,cream,gem);
    if(king){
      for(let k=-1;k<=1;k++)bead(hand,k*.069,-.038,.14,.026,.053,.023,gold,gem);
      cyl(hand,0,.122,-.018,.089,.108,.028,copper,10);
    }
    if(king||swift){
      const flap=group(pivot,s*.31,.047,-.145);wings.push([s,flap]);
      if(king){
        flap.scale.x=.87;
        const silhouette=[[0,-.102],[.16,-.17],[.231,-.092],[.213,-.063],[.332,.019],[.294,.06],[.401,.192],[.354,.209],[.451,.38],[.294,.346],[.089,.221],[0,.053]];
        tile(flap,silhouette.map(([a,b])=>[s*a,b]),-.048,.071,base,.011);
        for(let i=0;i<3;i++){
          const y=.013-i*.067,x=.052+i*.008;
          const points=[[x,y],[x+.024,y+.114],[.376-i*.053,.326-i*.155],[.308-i*.049,.184-i*.137]];
          tile(flap,points.map(([a,b])=>[s*a,b]),.027,.016,i===0?glint:high,.007);
        }
        pole(flap,[s*.023,.051,.056],[s*.171,.217,.042],.022,gold,.014);
        pole(flap,[s*.171,.217,.042],[s*.388,.345,.031],.014,cream,.006);
      }else{
        tile(flap,[[0,0],[s*.282,.144],[s*.166,-.018],[s*.208,-.047],[s*.036,-.122]],-.026,.047,mid,.008);
        tile(flap,[[s*.026,.006],[s*.252,.12],[s*.095,-.027]],.023,.008,glint);
      }
      pack(flap,coats);
    }
    pack(hand,coats);
  }
  // A short lightning-shaped tail and a small charged cloud at its tip.
  pole(tail,[0,.013,0],[.037,.09,-.242],.061,base,.04);
  pole(tail,[.037,.09,-.242],[.105,.184,-.321],.042,high,.027);
  pole(tail,[.105,.184,-.321],[.042,.193,-.421],.031,gold,.026);
  pole(tail,[.042,.193,-.421],[.119,.284,-.532],.027,cream,.011);
  bead(tail,.119,.293,-.53,.098,.085,.113,mid);
  bead(tail,.156,.347,-.559,.054,.067,.067,high);
  bead(tail,.101,.367,-.614,.039,.062,.064,glint,gem);
  // Forehead thunder mark. The king also wears a coronet and a ruby clasp.
  bolt(sigil,0,.216,.335,king?.147:.136,cream).rotation.x=-.012;
  if(king){
    const crown=group(head,0,.33,.013);
    crown.rotation.x=.037;
    cyl(crown,0,.043,0,.256,.232,.119,copper,20);
    cyl(crown,0,.076,0,.263,.251,.066,gold,20);
    cyl(crown,0,.119,0,.201,.209,.094,0xbc2951,16);
    for(let i=0;i<8;i++){
      const a=i*tau/8,r=.232;
      const spike=group(crown,r*sin(a),.085,r*cos(a));spike.rotation.y=a;
      const h=i%2?.169:.214;
      spike.rotation.order='YXZ';spike.rotation.x=.32;
      tile(spike,[[-.104,0],[-.105,.042],[0,h],[.105,.042],[.104,0]],-.017,.04,i%2?gold:0xffc633,.006);
      bead(spike,0,h,.009,.031,.031,.031,cream,chip);
      if(!(i%2)){
        bead(spike,0,.069,.036,.049,.073,.024,copper,gem);
        bead(spike,0,.069,.047,.039,.058,.032,0xff396a,gem);
        bead(spike,-.008,.091,.067,.011,.015,.01,0xffc2d9,chip)
      }
    }
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const k=j/4;
        bead(head,s*(.076+.254*k),-.286+.122*k,.249-.123*k*k,.056,.06,.065,0xbb2650);
        bead(head,s*(.058+.224*k),-.252+.085*k,.278-.084*k*k,.036,.033,.036,gold,chip);
      }
    }
    bead(head,0,-.27,.297,.106,.123,.055,gold,gem);
    bead(head,0,-.27,.339,.07,.092,.036,0xff396a,gem);
    bead(head,-.011,-.242,.367,.017,.021,.018,0xffd2e4,chip)
  }
  pack(tail,coats);pack(head,coats);
  const lamps=[];pack(eye,lamps);pack(sigil,lamps);
  const aura=glow(pivot,0,.053,.412,0xffc538,.723,.146);
  const faceGlow=glow(pivot,0,.202,.34,0xffbc45,.326,.272);
  const charge=C(swift?0x46caf9:king?0xff4426:0x7447ff),shine=C(0xff9b0e);
  let drift=0;
  function update(t,dt,s={}){
    const speed=unit(s.speed),wind=unit(s.wind),hit=unit(s.hit),dead=unit(s.dead);
    const a=s.attack>=0?unit(s.attack):0;
    const cycle=t*(swift?4.95:king?2.31:3.3)+phase;
    const dash=sin(pi*a),impact=dash**5,shake=sin(t*62+phase)*wind;
    const drop=ease(unit(dead*1.85)),vanish=ease(unit((dead-.4)/.6));
    drift+=(speed-drift)*(1-Math.exp(-Math.min(.15,dt||0)*10));
    const pulse=wind*(.75+.25*sin(22*t));
    const bob=.05*sin(cycle)+.017*sin(2*cycle+.6);
    const height=(king?.717:swift?.692:.646)+bob+.045*drift+wind*(king?.212:.094)-impact*(king?.338:.095)+.056*hit;
    const life=1-vanish,stretch=1-.119*wind-.23*hit+.105*dash-(king?.36:.08)*impact;
    const broad=1+.058*wind+.14*hit+.092*impact;
    body.visible=dead<.999;
    pivot.position.set(.032*sin(cycle*.61)+shake*.014,
      height*(1-drop)+drop*(.227*life+.034)+.13*sin(drop*pi),.082*dash-.058*wind-.128*hit);
    pivot.rotation.set(-.238+.041*cos(cycle)+.167*drift-.252*wind+.251*dash-.284*hit-.795*drop,
      .075*sin(cycle*.54)+.023*shake,.046*sin(cycle*.92)+.089*hit*sin(55*t)+.87*drop);
    pivot.scale.set(broad*life,stretch*life*(1-.48*drop),life*(1+.23*dash+.14*drop));
    const blink=unit((sin(1.96*t+phase)-.988)/.012);
    eye.scale.y=(1-.935*blink*(1-wind))*(1-.22*wind)*(1-.98*drop);
    tail.rotation.set(.231+.292*sin(cycle+1.4)+.32*wind,.519*sin(cycle*.81)+drift*.358,.179*cos(cycle));
    for(const [sign,hand] of hands){
      const stride=sin(cycle*1.19)*sign,boost=king?1.195:1;
      const y=-.153+.043*stride+.046*drift+wind*(king?.471:.324)-.147*impact-.167*drop;
      hand.position.set(sign*(.477+.019*stride+.034*wind-(king?.047:.16)*dash),y,
        .111+.061*stride-.178*drift-.132*wind+(king?.323:.497)*dash);
      hand.rotation.set(-.29+.13*stride-.74*wind+.34*dash,sign*(-.19-.44*dash),
        sign*(.36+.249*stride-.72*wind+.213*dash));
      hand.scale.setScalar(boost*(1+.115*wind+.19*impact))
    }
    for(const [sign,wing] of wings){
      const flap=sin((swift?12.4:6.13)*t+phase);
      wing.rotation.set(0,sign*(.263+.216*flap+.33*drift-.23*wind),sign*(.151*flap+.32*wind-.223*dash-.41*drop))
    }
    const flare=.24*pulse+.23*impact;
    for(const m of coats){
      const flash=.91*hit+.46*vanish;
      m.emissive.setRGB(charge.r*flare+flash,charge.g*flare+flash*.86,charge.b*flare+flash*.74);
    }
    for(const m of lamps)m.emissive.copy(shine).multiplyScalar(.88+.95*pulse+impact+hit);
    aura.material.opacity=(.107+.307*pulse+.238*impact)*(1-drop);
    faceGlow.material.opacity=(.2+.36*pulse+.192*dash)*(1-drop);
  }
  update(0,0,{});
  return {update,body};
}
