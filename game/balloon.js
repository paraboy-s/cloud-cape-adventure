function buildBalloon(parent,api) {
  const T=THREE, PI=Math.PI, V=(...a)=>new T.Vector3(...a), carrier=new T.Group();
  carrier.rotation.y=.26;
  parent.add(carrier);
  const colors=new Map();
  function mat(c) {
    if (c.isMaterial) return c;
    if(!colors.has(c)) colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));
    return colors.get(c);
  }
  function add(g,c,x=0,y=0,z=0) {
    const m=new T.Mesh(g,mat(c));
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    carrier.add(m);
    return m;
  }
  const sphere=new T.SphereGeometry(1,14,10), bead=new T.SphereGeometry(1,9,7);
  function ball(c,x,y,z,w,h=w,d=w) {
    const m=add(w<.08?bead:sphere,c,x,y,z);
    m.scale.set(w,h,d); return m;
  }
  function cyl(c,y,a,b,h) {
    return add(new T.CylinderGeometry(a,b,h,32),c,0,y,0);
  }
  function cord(c,r,pts,segments=pts.length*2,closed=false) {
    const curve=pts.length===2 ? new T.LineCurve3(...pts) : new T.CatmullRomCurve3(pts,closed);
    return add(new T.TubeGeometry(curve,segments,r,6,closed),c);
  }
  function polar(a,r,y) { return V(r*Math.sin(a),y,r*Math.cos(a)); }
  const gold=0xffbc49, teal=0x047c87, ink=0x203345, rope=0x7d4827,
    leather=0x86391d, scarlet=0xea3121, fur=0xfff5df;
  // Every gore has its own inflated profile and shares a seam with the next.
  function point(a,t,offset=0) {
    const u=t<.5?2*t:2*t-1, q=1-u;
    const cubic=(a,b,c,d)=>a*q*q*q+3*b*q*q*u+3*c*q*u*u+d*u*u*u;
    const radius=t<.5?cubic(0,.61,.98,.98):cubic(.98,.98,.43,.213);
    const y=t<.5?cubic(1.06,1.06,.68,.16):cubic(.16,-.38,-.69,-1.16);
    const puff=.046*Math.pow(Math.abs(Math.cos(a*6)),.75)*Math.min(1,(1-t)*13);
    return polar(a,radius*(1+puff)+offset,y);
  }
  const cream=new T.MeshStandardMaterial({color:0xfff2ce,emissive:0xffb647,emissiveIntensity:.01,roughness:.93});
  const citrus=new T.MeshStandardMaterial({color:0xff751b,emissive:0xff4d06,emissiveIntensity:.01,roughness:.93});
  function cloth(color,lo,hi,rows,start=0,step=1) {
    const pos=[],ix=[], n=8;
    for (let k=start;k<12;k+=step) {
      for(let i=0;i<=rows;i++) {
        for(let j=0;j<=n;j++) {
          const a=(k+j/n-.5)*PI/6, p=point(a,lo+(hi-lo)*i/rows), o=pos.length/3;
          pos.push(p.x,p.y,p.z);
          if (j<n && i<rows) ix.push(o,o+n+1,o+1, o+1,o+n+1,o+n+2);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(ix); g.computeVertexNormals();
    const m=add(g,color);
    if(step===2) m.userData.dynamic=true;
  }
  cloth(teal,.001,.091,5);
  cloth(gold,.091,.106,2);
  cloth(citrus,.106,.89,34,0,2);
  cloth(cream,.106,.89,34,1,2);
  cloth(gold,.89,.905,2);
  cloth(teal,.905,.977,5);
  cloth(gold,.977,1,2);
  cyl(leather,1.062,.103,.115,.021);
  ball(gold,0,1.075,0,.082,.045,.082);
  cyl(ink,-1.16,.232,.23,.048);
  cyl(gold,-1.133,.245,.245,.016);
  const fire=new T.MeshStandardMaterial({color:0xffda60,emissive:0xff7627,emissiveIntensity:1.4});
  const burner=ball(fire,0,-1.177,0,.154,.064,.154);
  burner.userData.dynamic=true; burner.castShadow=false;
  const halo=api.glow(carrier,0,-1.213,.075,0xffb443,.88,.32);
  for(let k=0;k<4;k++) {
    const a=PI/4+k*PI/2, sx=Math.sign(Math.sin(a)), sz=Math.sign(Math.cos(a));
    const line=[];
    for (let i=0;i<=36;i++) {
      const u=i/36;
      line.push(point(a+u*PI/2,.637+.338*u*(1-u),.013));
    }
    cord(rope,.009,line,48);
    const anchor=line[0], foot=V(.254*sx,-1.865,.187*sz);
    cord(rope,.012,[anchor,foot],1);
    const mount=point(a,.637,.024);
    ball(gold,mount.x,mount.y,mount.z,.047);
    ball(teal,mount.x,mount.y-.058,mount.z,.033,.054,.033);
    const tie=foot.clone().lerp(anchor,.068);
    cord(gold,.019,[tie,foot],1);
    ball(leather,foot.x,foot.y,foot.z,.032);
  }
  // Woven basket with a letter on the front.
  function wicker(y,r) {
    const pts=[];
    for(let i=0;i<28;i++) {
      const a=2*PI*i/28, rounded=v=>Math.sign(v)*Math.abs(v)**.55;
      pts.push(V(r*rounded(Math.sin(a)),y,.78*r*rounded(Math.cos(a))));
    }
    return pts;
  }
  const rows=9;
  for(let i=0;i<=rows;i++) {
    const radius=.24+.058*i/rows;
    const rim= i===0 || i===rows;
    cord(rim ? leather : (i%2 ? 0xce702c : 0xeb923b),rim ? .03 : .018,wicker(-2.13+.274*i/rows,radius),36,true);
  }
  const base=cyl(leather,-2.125,.269,.253,.029);
  base.scale.z=.8;
  const lower=wicker(-2.13,.252),upper=wicker(-1.86,.309);
  for(let i=1;i<28;i+=2) cord(rope,.009,[lower[i],upper[i]],1);
  for(const side of [-1,1]) {
    ball(0xffcc78,.306*side,-1.984,0,.065,.089,.069);
    ball(leather,.306*side,-1.914,0,.043,.025,.045);
    ball(gold,.306*side,-1.886,0,.038,.035,.04);
  }
  const letter=add(new T.BoxGeometry(.207,.124,.014),fur,0,-1.989,.238);
  letter.rotation.x=.135;
  cord(0xd5a067,.005,[V(-.098,-1.935,.253),V(0,-1.993,.248)],1);
  cord(0xd5a067,.005,[V(.098,-1.935,.253),V(0,-1.993,.248)],1);
  ball(scarlet,0,-1.993,.25,.023,.023,.009);
  // A little pilot with brass-rimmed goggles, rosy ears and a windblown silk scarf.
  ball(teal,0,-1.842,.035,.163,.177,.132);
  ball(scarlet,0,-1.767,.098,.178,.067,.165);
  ball(fur,0,-1.586,.115,.212,.192,.185);
  for(let s of [-1,1]) {
    ball(fur,.158*s,-1.455,.087,.074,.079,.057);
    ball(0xf59b7e,.162*s,-1.455,.135,.043,.047,.02);
    ball(fur,.142*s,-1.828,.234,.057,.053,.059);
    ball(0xf0a183,.127*s,-1.618,.268,.03,.019,.013);
    ball(ink,.082*s,-1.577,.284,.018,.026,.014);
    ball(fur,.082*s-.005,-1.57,.297,.006);
    ball(leather,.183*s,-1.509,.145,.029,.032,.074);
    const lens=(c,x,y,z,rx,ry,rz)=>{
      const m=ball(c,s*x,y,z,rx,ry,rz);
      m.rotation.order='YXZ'; m.rotation.x=-.63; m.rotation.y=s*.38;
    };
    lens(leather,.086,-1.464,.233,.097,.08,.036);
    lens(gold,.092,-1.452,.246,.086,.069,.032);
    lens(ink,.097,-1.441,.259,.071,.056,.029);
    lens(0x75def1,.088,-1.417,.277,.039,.012,.012);
  }
  ball(leather,0,-1.461,.263,.031,.02,.014);
  ball(0xffddb0,0,-1.618,.291,.075,.057,.04);
  ball(ink,0,-1.599,.329,.033,.022,.016);
  const clothGeo=new T.BufferGeometry(), steps=24;
  const coords=new T.BufferAttribute(new Float32Array((steps+1)*6),3), indices=[];
  for(let i=0;i<steps;i++) {
    const j=2*i;
    indices.push(j,j+1,j+2,j+1,j+3,j+2);
  }
  clothGeo.setAttribute('position',coords); clothGeo.setIndex(indices);
  const ribbon=add(clothGeo,new T.MeshStandardMaterial({color:scarlet,side:T.DoubleSide,roughness:.8}));
  ribbon.frustumCulled=false;
  ribbon.userData.dynamic=true;
  function animate(t,night=0,sunset=0) {
    for(let i=0;i<=steps;i++) {
      const u=i/steps, x=-.1-.62*u, phase=9*u-5*t;
      const y=-1.772+u*(.12+.069*Math.sin(phase));
      const z=.073-u*(.18+.075*Math.cos(phase)), turn=.3+.52*u*Math.sin(phase-.9);
      const dy=.045*Math.cos(turn), dz=.045*Math.sin(turn);
      coords.setXYZ(2*i,x,y-dy,z-dz);
      coords.setXYZ(2*i+1,x+.014*u,y+dy,z+dz);
    }
    coords.needsUpdate=true;
    clothGeo.computeVertexNormals();
    const energy=1+.077*Math.sin(3.7*t)+.021*Math.cos(11*t);
    cream.emissiveIntensity=energy*(.025+.6*night+.13*sunset);
    citrus.emissiveIntensity=energy*(.04+.44*night+.085*sunset);
    burner.scale.y=.063*energy;
    halo.material.opacity=(.26+.46*night+.17*sunset)*energy;
  }
  animate(0);
  return animate;
}
