function makeResident(g,id){
  const frame=group(g),body=group(frame),head=group(body,0,1.045,0),eyes=group(head,0,.003,0);
  const wing=group(body,.246,.629,.019),paw=group(body,-.246,.625,.019),tail=group(body,0,.366,-.16);
  const owl=id===0,bun=id===1,sq=id===2,cat=id===3,peng=id===4,fox=id===5,drake=id===6;
  const pup=id===7,moon=id===8;
  const fur=[0xa06139,0xfff6e2,0xd76228,0x302b4d,0x203557,0xf57e2f,0x9264dc,0xffc978,0xe2faff][id];
  const coat=[0x194b75,0x3aab75,0x45743e,0x4942a1,0x273d60,0x246997,0x9161d6,0xb8462b,0x4b85c9][id];
  const accent=[0xe53533,0xff7a72,0xffbf35,0x9984f3,0xf63f48,0x0e9796,0xffca67,0x28b7a1,0x7ce6dd][id];
  const milk=0xfff3d7,snow=0xfffdf4,ink=0x181a33,gold=0xffb72f,lemon=0xffe582,rose=0xff9287,
    warm=0xefaa55,leather=0x853f23,boot=0x552b27,teal=0x16888e,metal=0x7399aa;
  const big=new T.SphereGeometry(1,22,15),bead=new T.SphereGeometry(1,9,6);
  function ball(p,x,y,z,w,h,d,c){
    return ell(p,x,y,z,w,h,d,c,w>.185||h>.24?big:(w<.072&&h<.09?bead:egg))
  }
  const ring=(p,x,y,z,r,w,c)=>mesh(p,new T.TorusGeometry(r,w,6,22),c,x,y,z);
  const band=(p,y,r,s,h,c,z=.9)=>{const o=cyl(p,0,y,0,r,s,h,c,24);o.scale.z=z;return o};
  function seal(p,x,y,z,r,c,n=5){
    const a=new T.Shape();
    for(let k=0;k<n*2;k++){
      const f=PI*.5+k*PI/n,u=(k%2?.47:1)*r;
      if(k)a.lineTo(u*cos(f),u*sin(f));else a.moveTo(u*cos(f),u*sin(f))
    }
    a.closePath();
    return mesh(p,new T.ExtrudeGeometry(a,{depth:.012,bevelEnabled:false}),c,x,y,z)
  }
  function flower(p,x,y,z,r,c){
    for(let k=0;k<6;k++){
      const a=k*PI/3;
      ball(p,x+.64*r*cos(a),y+.64*r*sin(a),z,r*.55,r*.38,r*.28,c).rotation.z=a
    }
    ball(p,x,y,z+.018,r*.48,r*.48,r*.28,gold)
  }
  function finish(p){bake(p);p.userData.dynamic=true}
  const sides=[-1,1];
  const height=[1.05,1.0,1.0,1.025,.908,1.052,.96,1.019,1.059][id];
  head.position.y=height;
  for(const s of sides){
    if(peng||owl||drake){
      cyl(frame,s*.122,.164,0,.068,.063,.155,drake?fur:0xf89328,10);
      ball(frame,s*.132,.084,.067,.132,.085,.186,drake?fur:0xff9223).rotation.y=s*.15;
      if(drake)for(let i=-1;i<=1;i++)ball(frame,s*.132+i*.057,.07,.228,.03,.029,.041,lemon)
    }else{
      const foot=group(frame,s*.124,0,0);foot.rotation.y=.1*s;
      cyl(foot,0,.208,0,.094,.085,.268,cat?0x302b4d:fur,12);
      ball(foot,0,.095,.032,.118,.095,.153,boot);
      ball(foot,0,.116,.048,.115,.091,.142,bun?0xe69235:leather);
      cyl(foot,0,.179,0,.111,.104,.107,bun?0xf9b735:leather,14);
      cyl(foot,0,.221,0,.114,.112,.036,bun?0xffda61:warm,14);
      box(foot,.091*s,.184,.05,.018,.048,.049,gold)
    }
  }
  const bottom=peng?.115:drake||owl?.121:.24;
  ball(body,0,(bottom+.82)*.5,0,owl||peng?.323:.288,(.82-bottom)*.5,.248,coat);
  if(!drake&&!peng){
    band(body,.399,.242,.307,.229,coat,.81);
    band(body,.293,.307,.313,.038,cat?gold:owl?0x143253:bun?0x61cf8d:0x345367,.81)
  }
  if(peng||drake){
    ball(body,0,.4,.133,.225,.267,.139,drake?0xffdf98:milk);
    if(drake)for(let y of [.331,.412,.49])ball(body,0,y,.263,.121,.009,.007,0xf2ad50)
  }
  if(bun||fox||sq){
    let apron=bun?milk:fox?0x448bc0:0x6c9d52;
    for(const s of sides){
      pole(body,[s*.186,.688,.116],[s*.105,.499,.222],.037,apron);
      ball(body,s*.107,.519,.231,.024,.024,.016,gold)
    }
    ball(body,0,.425,.188,.208,.173,.067,apron);
    ball(body,0,.379,.239,.113,.072,.018,bun?0xffb969:fox?0x245077:0x325a48);
    if(bun)flower(body,0,.388,.263,.043,snow);
    else if(fox)for(let i=-1;i<=1;i++)box(body,.047*i,.398,.261,.017,.079,.012,i?gold:snow).rotation.z=i*-.22;
    else ball(body,0,.389,.262,.045,.026,.01,gold)
  }
  if(owl||cat||pup||moon){
    for(let i=0;i<3;i++)for(let s of sides)
      ball(body,s*.075,.367+.076*i,.241,.018,.018,.013,gold);
    if(owl){
      for(let s of sides)ball(body,s*.082,.626,.221,.108,.06,.029,milk).rotation.z=s*.64;
      box(body,0,.559,.253,.063,.063,.019,accent).rotation.z=PI*.25
    }else{
      band(body,.539,.215,.36,.362,coat,.55).position.z=-.1;
      for(let i=0;i<4;i++)seal(body,(i-1.5)*.088,.322,.243-.011*Math.abs(i-1.5),.029,lemon,4)
    }
  }
  const scarfY=peng?.61:drake?.647:.69;
  ball(body,0,scarfY,0,.308,.088,.26,accent).rotation.z=-.062;
  if(peng){
    ball(body,0,.545,.018,.323,.074,.275,0xc6233d).rotation.z=.065;
    const scarf=group(body,.139,.565,.248);scarf.rotation.z=.271;
    box(scarf,0,-.127,0,.115,.291,.049,accent);
    for(let i of [1,2])box(scarf,0,-.138-.05*i,.001,.118,.03,.051,milk);
    for(let i=-2;i<=2;i++)box(scarf,.024*i,-.288,0,.017,.061,.028,accent)
  }else if(bun||sq||owl){
    for(let s of sides)ball(body,s*.066,.671,.241,.075,.055,.041,accent).rotation.z=s*.192;
    ball(body,0,.671,.267,.037,.039,.03,owl?gold:accent)
  }else if(drake||cat){
    ring(body,0,scarfY-.056,.255,.062,.012,gold);
    ell(body,0,scarfY-.056,.264,.05,.056,.027,drake?0x63fbda:0x75d9ff,ico)
  }
  for(let a of [wing,paw]){
    const s=a===wing?1:-1;
    if(owl||peng){
      ball(a,0,-.117,.007,.107,.21,.111,fur);
      for(let i=-1;i<=1;i++)
        ball(a,s*.013,-.251+.023*i,.044*i,.072,.082-.013*i,.051,owl?i===0?warm:0x794029:fur)
    }else{
      ball(a,0,-.095,0,.102,.17,.103,fox?0xf8b649:coat);
      cyl(a,0,-.198,0,.104,.095,.065,drake?fur:accent,14);
      ball(a,0,-.278,.008,.094,.101,.097,fox?boot:fur);
      ball(a,-s*.072,-.254,.045,.043,.045,.044,fox?leather:fur);
      if(s>0)ball(a,0,-.298,.088,.049,.049,.02,cat?rose:fox?leather:0xffb194)
    }
  }
  const faceRadius=owl?.435:peng?.37:.408, faceDepth=owl?.341:.35;
  ball(head,0,0,0,faceRadius,.348,faceDepth,fur);
  if(peng)ball(head,0,-.069,.296,.205,.179,.069,milk);
  if(owl)ball(head,0,-.161,.245,.151,.126,.061,milk);
  for(const s of sides){
    if(owl||peng){
      ball(head,s*.149,-.014,.211,.217,.248,.144,owl?0xffdb9e:milk).rotation.z=-s*.19;
      if(owl)ball(head,s*.157,.003,.278,.174,.182,.091,milk)
    }
    if(sq||fox){
      ball(head,s*.181,-.132,.215,.204,.131,.101,milk).rotation.z=s*.24;
      if(fox)ball(head,s*.335,-.073,.139,.107,.046,.046,milk).rotation.z=s*.49
    }
    if(!owl){
      ball(head,s*.257,-.09,peng?.316:fox||sq?.309:.258,.058,.031,.019,cat?0xe16c89:rose).rotation.y=s*.45
    }
    const ex=owl?.164:.152,ez=owl?.368:peng?.353:.325;
    const e=group(eyes,s*ex,0,ez);
    e.rotation.y=s*(owl||peng?.09:.28);
    if(pup&&s===-1)ball(head,-.169,.031,.245,.127,.151,.088,0xbe7133).rotation.y=-.37;
    const wide=cat||drake||owl||moon;
    if(wide)ball(e,0,0,.002,.064,.077,.032,cat?0x79eac5:moon?0x488ecc:drake?0x44dfdb:0xb57630);
    ball(e,0,0,wide?.02:0,wide?.043:.035,wide?.062:.052,.025,ink);
    ball(e,-.011,.016,wide?.044:.023,.012,.014,.006,snow);
    ball(e,.012,-.018,wide?.044:.023,.005,.006,.003,0x8eecff);
    if(owl){
      ring(head,s*.168,.002,.385,.134,.013,0x7c4425);
      ring(head,s*.168,.002,.395,.132,.008,gold);
      pole(head,[s*.297,.02,.388],[s*.404,.043,.05],.014,0x7c4425);
      ball(head,s*.178,.168,.321,.122,.037,.035,snow).rotation.z=s*.23
    }
    if(cat)for(let j=0;j<2;j++)
      pole(head,[s*.209,-.104-.043*j,.297],[s*.397,-.068-.087*j,.274],.006,0xd3c0df,.003);
    if(bun||sq||fox)ball(head,s*.167,.083,.31,.045,.011,.009,leather).rotation.z=-s*.12
  }
  if(owl||peng){
    if(owl)box(head,0,.009,.392,.085,.017,.017,gold);
    ball(head,0,-.087,.361,.089,.051,.077,0xf09a28);
    if(owl)cyl(head,0,-.13,.376,.066,.007,.116,0xffa02b,8);
    ball(head,0,-.063,.375,.092,.043,.071,gold)
  }else if(drake){
    ball(head,0,-.12,.31,.198,.124,.129,0xe3b4fa);
    for(let s of sides){
      ball(head,s*.068,-.083,.425,.016,.014,.013,0x643570);
      pole(head,[.089*s,-.168,.407],[.089*s,-.205,.4],.018,snow,.001)
    }
    cable(head,[[-.128,-.147,.405],[0,-.181,.424],[.128,-.147,.405]],.008,0x693e75)
  }else{
    const mask=fox||sq||pup, muzzle=mask?.419:bun||moon?.38:.353;
    if(!cat)for(let s of sides)ball(head,s*.044,-.105,.319,mask?.106:.079,mask?.094:.063,mask?.105:.067,mask?milk:snow);
    ball(head,0,-.076,muzzle,.047,bun||moon?.024:.032,.029,bun||cat||moon?rose:ink);
    for(let s of sides)cable(head,[[0,-.087,muzzle+.004],[.019*s,-.129,muzzle],[.053*s,-.118,muzzle-.003]],.005,cat?milk:boot);
    if(sq)for(let s of sides)box(head,s*.017,-.145,.413,.03,.045,.016,snow)
  }
  // Each silhouette has a different pair of ears, crest or headwear.
  for(let s of sides){
    if(owl){
      pole(head,[s*.272,.171,0],[s*.41,.351,.015],.104,fur,.009);
      pole(head,[s*.303,.141,.051],[s*.422,.271,.083],.071,fur,.007)
    }
    if(bun||moon){
      const ear=group(head,s*.155,.256,-.025);ear.rotation.z=moon?-s*.48:s===1?-.26:.131;
      ball(ear,0,.206,0,.118,.279,.087,fur);ball(ear,0,.22,.049,.076,.218,.053,moon?0x8bcbfb:0xffaaa1)
    }
    if(fox||cat){
      const ear=group(head,s*.25,.198,-.015);ear.rotation.z=-s*.295;
      const shell=cyl(ear,0,.113,0,.026,.157,.31,fur,12);shell.scale.z=.68;
      const lining=cyl(ear,0,.119,.046,.008,.098,.204,cat?0xba628d:0xffdd94,10);lining.scale.z=.55;
      if(fox)cyl(ear,0,.23,0,.025,.066,.095,0x572c26,12).scale.z=.69
    }
    if(sq){
      ball(head,s*.312,.212,-.041,.111,.141,.081,fur).rotation.z=s*-.43;
      ball(head,s*.326,.217,.003,.069,.088,.049,0xffbc8e)
    }
    if(drake){
      const horn=group(head,s*.219,.262,-.009);horn.rotation.z=-s*.32;
      pole(horn,[0,0,0],[.037*s,.124,-.019],.075,warm,.054);
      pole(horn,[.037*s,.124,-.019],[.009*s,.251,-.052],.056,lemon,.006);
      ball(head,s*.389,.094,-.002,.103,.058,.069,0xa879df).rotation.z=s*.45;
      const fin=group(body,s*.194,.552,-.112);fin.rotation.y=s*.36;
      const wingShape=new T.Shape();
      wingShape.moveTo(0,0);wingShape.quadraticCurveTo(.081,.34,.382,.326);
      wingShape.quadraticCurveTo(.367,.168,.435,.044);
      wingShape.quadraticCurveTo(.287,.108,.236,-.023);
      wingShape.quadraticCurveTo(.097,.034,0,-.132);wingShape.closePath();
      const membrane=mesh(fin,new T.ExtrudeGeometry(wingShape,{depth:.022,bevelEnabled:false,curveSegments:6}),0xe18bc4);
      membrane.scale.x=s;
      if(s===-1){
        const pos=membrane.geometry.attributes.position,n=membrane.geometry.attributes.normal;
        for(let k=0;k<pos.count;k+=3)for(let att of [pos,n]){
          const q=V().fromBufferAttribute(att,k);
          att.setXYZ(k,att.getX(k+1),att.getY(k+1),att.getZ(k+1));att.setXYZ(k+1,q.x,q.y,q.z)
        }
      }
      cable(fin,[[0,0,.02],[s*.145,.243,.02],[s*.38,.326,.02],[s*.43,.043,.02]],.028,0x6c42ae);
      pole(fin,[s*.236,.286,.028],[s*.236,-.018,.028],.014,0x8756c7)
    }
  }
  const hat=group(head,0,.246,0);
  if(owl){
    band(hat,.032,.373,.292,.137,0x173252);band(hat,.11,.345,.376,.063,0x215987);
    band(hat,.033,.369,.356,.022,gold);
    ball(hat,0,-.03,.24,.288,.037,.202,0x142d47);
    box(hat,0,.074,.332,.147,.094,.023,lemon);
    for(let s of sides)pole(hat,[s*.066,.111,.347],[0,.057,.347],.006,leather);
    ball(hat,0,.061,.353,.015,.015,.009,accent);
    const letter=group(paw,0,-.289,.088);letter.rotation.z=-.21;
    box(letter,0,0,0,.295,.198,.027,milk);
    for(let s of sides)pole(letter,[s*.142,.096,.016],[0,-.004,.016],.009,warm);
    ball(letter,0,-.009,.019,.028,.028,.012,0xe63b2e)
  }else if(bun){
    band(hat,-.01,.437,.453,.044,0xffce70);
    band(hat,.051,.268,.329,.114,0xf1a442);
    band(hat,.035,.316,.331,.045,0xff7061);
    flower(hat,-.211,.061,.23,.095,snow);
    flower(hat,-.1,.087,.274,.056,0xff858a);
    const can=group(paw,0,-.371,.106);
    cyl(can,0,0,0,.117,.127,.194,teal,16);cyl(can,0,.088,0,.126,.126,.029,0x59d4c4,16);
    pole(can,[-.084,-.045,0],[-.221,.114,0],.049,teal,.027);
    pole(can,[-.221,.114,0],[-.237,.134,0],.041,gold,.062);
    ring(can,.096,.013,0,.083,.017,teal);flower(can,0,0,.121,.059,milk)
  }else if(sq){
    hat.rotation.z=-.16;
    ball(hat,0,.028,0,.365,.073,.295,milk);
    ball(hat,0,.121,0,.343,.172,.287,0xe53925);
    for(let i=0;i<7;i++){
      let a=TAU*i/7;
      ball(hat,.287*sin(a),.193,.243*cos(a),.045,.034,.044,milk)
    }
    ball(hat,0,.286,0,.078,.012,.066,milk);
    ball(tail,.298,.001,-.143,.339,.181,.165,fur).rotation.z=.27;
    ball(tail,.515,.257,-.201,.241,.39,.207,fur).rotation.z=-.27;
    ball(tail,.439,.526,-.192,.264,.215,.215,fur);
    ball(tail,.49,.467,-.079,.167,.152,.125,0xffbd66);
    ball(tail,.522,.394,-.023,.102,.119,.083,fur);
    const basket=group(paw,-.024,-.412,.113);
    cyl(basket,0,0,0,.157,.113,.152,0xd5873c,14);
    for(let y of [-.055,.012,.07])cyl(basket,0,y,0,.153+y*.243,.15+y*.243,.021,0xffc563,14);
    cable(basket,[[-.149,.062,0],[0,.208,0],[.149,.062,0]],.013,leather);
    for(let i=-1;i<=1;i++){
      const x=i*.078,y=.136-(i?0:.014),z=i?.037:-.051;
      cyl(basket,x,.092,z,.024,.033,.071,milk);
      ball(basket,x,y,z,.063,.052,.063,i?0xff4532:gold);
      ball(basket,x,y+.029,z+.047,.014,.012,.012,snow)
    }
  }else if(cat){
    hat.position.x=-.037;hat.rotation.z=.133;
    band(hat,.023,.451,.458,.052,0x332869);
    band(hat,.031,.458,.461,.013,gold);
    pole(hat,[0,.034,0],[.031,.279,-.018],.285,0x5542bd,.149,18);
    pole(hat,[.031,.279,-.018],[-.093,.42,-.036],.147,0x5542bd,.067,16);
    pole(hat,[-.093,.42,-.036],[-.243,.401,-.025],.069,0x5542bd,.009,14);
    band(hat,.09,.268,.286,.067,0x9d6ae1,.99);
    seal(hat,-.019,.109,.278,.067,gold);
    seal(hat,-.245,.363,-.022,.054,lemon,4);
    seal(hat,.068,.244,.157,.031,milk,4);
    seal(hat,-.078,.296,.109,.025,milk,4);
    cable(tail,[[0,0,0],[.32,-.134,-.193],[.536,.048,-.127],[.543,.282,-.103],[.651,.378,-.151]],.062,fur);
    ball(tail,.647,.378,-.153,.065,.08,.063,0x8568eb).rotation.z=-.524;
    const scope=group(paw,-.059,-.25,.104);
    scope.rotation.set(.53,-.58,.27);
    cyl(scope,0,0,0,.071,.047,.399,0x304463,14);
    for(let i=0;i<4;i++)cyl(scope,0,-.207+.12*i,0,.057+.008*i,.057+.008*i,.035,gold,14);
    cyl(scope,0,.198,0,.095,.079,.086,gold,14);cyl(scope,0,.244,0,.075,.075,.009,0x22759c,14)
  }else if(peng){
    hat.position.y=.18;
    ball(hat,0,.039,-.024,.353,.254,.321,0x1eaeb6);
    for(let i=0;i<22;i++){
      const a=TAU*i/22;
      ball(hat,.324*sin(a),.071,.289*cos(a)-.016,.043,.101,.043,0x31c6c2)
    }
    band(hat,.009,.375,.374,.107,milk);
    band(hat,.004,.378,.378,.022,0xff5e4d);
    ball(hat,0,.318,-.018,.107,.103,.108,milk);seal(hat,0,.035,.342,.062,gold)
  }else if(fox){
    band(hat,-.083,.369,.375,.081,boot);
    for(let s of sides){
      const lens=group(hat,.137*s,-.027,.264);
      lens.rotation.set(-.552,.327*s,0,'YXZ');
      ball(lens,0,0,0,.151,.129,.057,leather);
      ball(lens,0,0,.027,.135,.111,.055,gold);
      ball(lens,0,0,.052,.106,.086,.047,0x214d61);
      ball(lens,-.021,.017,.098,.057,.015,.006,0x7cdee0).rotation.z=.25
    }
    box(hat,0,-.021,.314,.087,.033,.038,leather);
    pole(tail,[0,0,-.083],[.356,.023,-.199],.064,fur,.159,12);
    pole(tail,[.338,.023,-.199],[.556,.232,-.219],.161,fur,.186,12);
    ball(tail,.539,.224,-.217,.189,.181,.185,fur);
    pole(tail,[.535,.263,-.219],[.646,.526,-.235],.178,milk,.026,14);
    const wrench=group(paw,-.064,-.262,.081);wrench.rotation.z=.44;
    box(wrench,0,.047,0,.052,.424,.048,metal);
    box(wrench,0,.031,.024,.022,.32,.008,0xbcd4d9);
    ring(wrench,0,-.171,0,.043,.018,metal);
    box(wrench,0,.259,0,.14,.066,.061,metal);
    for(let s of sides)box(wrench,.067*s,.298,0,.051,.11,.062,metal).rotation.z=-s*.16
  }else if(pup){
    for(let s of sides)ball(head,s*.382,-.011,.021,.116,.241,.121,0x924626).rotation.z=s*.284;
    ball(head,0,-.167,.406,.042,.048,.016,0xff7b75);
    hat.rotation.z=.14;
    ball(hat,0,.048,0,.365,.152,.304,0x199b91);
    band(hat,.007,.332,.341,.062,0x13706d);
    ball(hat,.039,.204,-.041,.056,.039,.058,gold);
    seal(hat,0,.033,.312,.062,lemon);
    const pack=group(body,0,.538,-.23);
    box(pack,0,0,0,.474,.467,.214,leather);
    box(pack,0,.101,-.074,.484,.167,.127,warm);
    for(let s of sides)box(pack,s*.154,.041,-.011,.047,.402,.264,0x713d2b);
    pole(pack,[-.308,.246,0],[.308,.246,0],.083,0xe0a765);
    const purse=group(paw,0,-.336,.097);
    ball(purse,0,-.017,0,.151,.127,.115,0xf99921);
    cyl(purse,0,.091,0,.096,.051,.085,0xf5c750);
    ring(purse,0,-.034,.112,.045,.009,0x992e17);
    seal(purse,0,-.034,.119,.032,lemon,4);
    cable(tail,[[0,0,0],[.23,-.077,-.167],[.395,.058,-.167],[.393,.174,-.222]],.057,fur)
  }else if(moon){
    band(hat,.027,.343,.367,.071,gold);
    band(hat,.017,.36,.36,.022,lemon);
    for(let i=-2;i<=2;i++){
      const x=i*.125,z=.283-i*i*.018;
      pole(hat,[x,.043,z],[x*1.136,.244-abs(i)*.052,z],.079,gold,.005);
      ball(hat,x*1.136,.244-abs(i)*.052,z,.024,.03,.024,lemon)
    }
    seal(hat,0,.062,.355,.078,0x39eac8,4);
    for(let s of sides){
      cable(body,[[s*.206,.699,-.076],[s*.345,.526,-.202],[s*.478,.457,-.241],[s*.537,.576,-.281]],.033,0x83e9db);
      ell(body,s*.546,.584,-.285,.053,.071,.049,lemon,ico)
    }
    const moonstaff=group(paw,-.058,-.259,.096);
    moonstaff.rotation.z=.315;
    cyl(moonstaff,0,.036,0,.02,.024,.656,lemon);
    ring(moonstaff,0,.449,0,.119,.021,gold);
    seal(moonstaff,0,.449,0,.087,0x2fdbc5,4);
    ball(tail,0,.038,-.154,.117,.113,.114,snow)
  }else{
    for(let i=0;i<4;i++)pole(head,[0,.223-i*.065,-.067-i*.071],[0,.446-i*.093,-.054-i*.126],.106-i*.013,0x7143ab,.012);
    seal(head,0,.171,.312,.062,lemon,4);
    cable(tail,[[0,0,-.016],[.212,-.121,-.195],[.454,-.103,-.23],[.609,.083,-.172]],.088,fur);
    ell(tail,.619,.148,-.168,.087,.128,.075,0xffc95a,ico).rotation.z=-.259
  }
  [eyes,head,paw,wing,tail,body,frame].forEach(finish);
  const phase=id*1.736;
  wing.rotation.order='ZXY';
  function animate(t,attention=0){
    const a=sat(attention),u=t+phase,v=sin(u*2.41),w=sin(u*6.32);
    body.position.y=.012*v+a*(.017+.015*sin(5.71*u));
    body.rotation.z=.019*sin(u*1.91);
    head.rotation.set(.025*v-.073*a+.041*a*w,.107*sin(u*.95)*(1-.76*a),.042*sin(u*1.7)-.086*a);
    eyes.scale.y=.048+.952*min(1,abs(u%3.61-2.16)*11,abs(u%6.12-4.23)*13);
    wing.rotation.z=.318+.048*v+a*(1.841+.251*w);
    wing.rotation.x=-.296-.076*v-.168*a;
    paw.rotation.z=-.37-.057*v-.068*a;
    paw.rotation.x=-.491-.061*sin(u*1.72);
    tail.rotation.y=.175*sin(u*2.7)+a*.128*w;
    tail.rotation.z=.063*sin(u*2.1);
    if(cat||sq)hat.rotation.x=.043*sin(u*2.02)
  }
  animate(0);return animate
}

function makeStation(g,type){
  const base=group(g),gold=0xffb32e,lemon=0xffe08d,ink=0x183449,red=0xe7392c,ruby=0x9b2b29,
    cream=0xfff2c6,oat=0xe79d50,oak=0xac572e,choc=0x663525,steel=0x59768b,mint=0x24b99c;
  const sides=[-1,1],updates=[];
  function flat(p,x,y,z,points,depth,c){
    const s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    return mesh(p,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),c,x,y,z)
  }
  function dynamic(node,update){bake(node);node.userData.dynamic=true;updates.push(update)}
  function jewel(x,y,z,r,c){
    const v=group(base,x,y,z);
    cyl(v,0,r*.42,0,.003,r,.86*r,c,6);cyl(v,0,-r*.635,0,r,.002,1.28*r,c,6);
    const light=glow(v,0,0,.03,c,r*4,.46);
    dynamic(v,(t,n,d)=>{
      v.rotation.y=1.36*t;v.position.y=y+r*.29*sin(3*t);
      light.material.opacity=.31+.16*sin(t*3)+.29*n+.11*d
    })
  }
  if(type==='post'){
    for(let [y,r,b,h,c] of [[.083,.354,.405,.166,ink],[.178,.328,.352,.044,gold],
      [.69,.306,.306,1.012,red],[.29,.312,.32,.055,ruby],[.331,.314,.315,.026,lemon],
      [1.186,.341,.311,.053,ruby],[1.224,.365,.366,.033,gold],[1.26,.342,.37,.051,red]])
      cyl(base,0,y,0,r,b,h,c,28);
    ell(base,0,1.26,0,.337,.176,.337,red);
    cyl(base,0,1.438,0,.051,.083,.043,gold,14);ell(base,0,1.494,0,.051,.056,.051,gold);
    box(base,0,1.019,.281,.414,.139,.085,ruby);box(base,0,1.015,.33,.342,.067,.014,ink);
    box(base,0,1.093,.351,.444,.045,.159,gold).rotation.x=.16;
    box(base,0,.646,.259,.382,.43,.075,ruby);
    box(base,0,.649,.281,.352,.404,.061,red);
    box(base,0,.707,.324,.291,.176,.023,cream);
    for(let s of sides){
      pole(base,[s*.142,.79,.339],[0,.692,.339],.009,oak);
      for(let i=0;i<3;i++)ell(base,s*(.196+i*.006),.665+.042*i,.255,.059+.012*i,.019,.019,lemon).rotation.y=.67*s
    }
    ell(base,0,.697,.349,.026,.026,.015,red);
    ell(base,0,.51,.325,.037,.037,.015,gold);
    box(base,0,.493,.342,.013,.035,.007,ink);
    for(let y of [.482,.813])box(base,-.175,y,.309,.045,.061,.049,gold)
  }else if(type==='market'||type==='bench'){
    const market=type==='market';
    for(let s of sides){
      for(let q of sides){
        box(base,s*.599,.374,q*.299,.105,.748,.105,oak);
        box(base,s*.599,.081,q*.299,.122,.082,.122,choc)
      }
      box(base,s*.595,.223,0,.079,.079,.693,choc);
      box(base,s*.616,market?1.32:.938,-.256,.071,market?1.35:.742,.071,oak);
      ell(base,s*.614,market?1.987:1.328,-.256,.067,.066,.067,gold)
    }
    for(let i=0;i<5;i++)box(base,0,.744,(i-2)*.163,1.456,.116,.159,i%2?0xd28849:0xe7a85e);
    for(let y of [.243,.613])box(base,0,y,0,1.29,.077,.575,oak);
    if(market){
      for(let i=-4;i<=4;i++){
        box(base,i*.142,.393,.322,.137,.526,.057,i%2?oat:0xd68043);
        const x=i*.174,c=i%2?cream:0xeb5241;
        for(let s of sides)box(base,x,1.856,s*.241,.175,.064,.572,c).rotation.x=.523*s;
        box(base,x,1.689,.483,.175,.148,.053,c);
        cyl(base,x,1.62,.485,.087,.087,.053,c,14).rotation.x=PI*.5;
      }
      box(base,0,.897,.359,1.39,.147,.047,oak);
      box(base,0,.99,-.289,1.39,.224,.057,oak);
      for(let i=-1;i<=2;i++)box(base,(i-.5)*.445,.932,.021,.032,.187,.665,oat).rotation.x=.16;
      for(let a=-1;a<=1;a++){
        const tone=[0xe73527,0xff9f14,0x80b634][a+1];
        for(let i=0;i<7;i++){
          const x=a*.441+(i<6?(i%2?-.095:.095):0),z=i<6?.212-.196*Math.floor(i/2):.026;
          const y=i===6?1.149:.964-z*.291;
          ell(base,x,y,z,.104,.107,.103,tone);
          pole(base,[x,y+.083,z],[x+.016,y+.143,z],.009,choc);
          ell(base,x-.024,y+.119,z,.049,.017,.026,0x30734f).rotation.z=-.34
        }
      }
      box(base,0,.45,.364,.581,.292,.053,cream);
      ell(base,0,.443,.401,.095,.098,.03,red);
      ell(base,.054,.544,.399,.061,.027,.023,0x43833c).rotation.z=.36;
      for(let s of sides)for(let i=0;i<2;i++)box(base,s*.179,.417+.052*i,.396,.094,.014,.018,oak)
    }else{
      for(let i=0;i<3;i++)box(base,0,.928+.135*i,-.282,1.253,.13,.055,i%2?oak:0xca7538);
      for(let i=-1;i<=1;i++){
        const tool=group(base,.208*i,1.086,-.204);tool.rotation.z=.077*i;
        cyl(tool,0,0,0,.027,.027,.32,i===1?red:lemon,10);
        box(tool,0,.131,0,.116,.071,.072,steel);
        cyl(tool,0,.011,0,.037,.037,.037,ink)
      }
      const plan=group(base,-.097,.808,.103);plan.rotation.y=.105;
      box(plan,0,0,0,.731,.01,.444,0x2879b9);
      for(let i=-3;i<=3;i++)box(plan,i*.103,.006,0,.003,.002,.427,0x74bee5);
      for(let i=-2;i<=2;i++)box(plan,0,.006,i*.087,.694,.002,.003,0x74bee5);
      for(let s of sides){
        pole(plan,[.331*s,.028,-.24],[.331*s,.028,.24],.033,cream);
        pole(plan,[.144*s,.012,.123],[0,.012,-.166],.009,cream);
        pole(plan,[.144*s,.012,.123],[0,.012,.066],.009,cream);
        pole(plan,[.073*s,.012,-.013],[0,.012,.066],.008,cream)
      }
      for(let i=0;i<2;i++){
        const cog=group(base,.417-i*.832,1.059,-.216);
        const r=i?.081:.105;
        mesh(cog,new T.TorusGeometry(r,.025,6,16),gold);
        for(let k=0;k<4;k++){
          const a=k*PI/4;
          box(cog,0,0,0,r*2.77,.035,.035,gold).rotation.z=a
        }
      }
      const mallet=group(base,.459,.85,.086);mallet.rotation.y=-.234;
      pole(mallet,[0,0,.271],[0,0,-.175],.026,oak);
      box(mallet,0,.024,-.15,.249,.125,.121,steel);
      for(let s of sides)box(mallet,.118*s,.024,-.15,.032,.138,.137,ink)
    }
  }else if(type==='jetty'){
    cyl(base,0,.078,0,.258,.326,.156,steel,9);
    cyl(base,0,1.044,0,.049,.086,2.06,oak,10);
    for(let i=0;i<3;i++){
      const p=group(base,0,.721+i*.358,.027);
      p.rotation.y=(i-1)*.31;
      const c=[0x21898c,0xe68432,0x5674b8][i];
      for(let s of sides){
        const face=group(p,0,0,s*.093);face.rotation.y=s===1?0:PI;
        const a=s*(i===1?-1:1);
        const pts=[[-.382,-.127],[.378,-.127],[.378,-.184],[.607,0],[.378,.184],[.378,.127],[-.382,.127]];
        flat(face,0,0,-.081,pts.map(([x,y])=>[x*a,y]),.082,c);
        for(let k=0;k<2;k++)pole(face,[.391*a,(k===1?1:-1)*.078,.015],[.485*a,0,.015],.019,cream);
        for(let k=0;k<2;k++)box(face,.067*a,-.022+k*.057,.014,.229-k*.031,.017,.013,cream);
        if(i===0){
          flat(face,-.211*a,-.074,.011,[[-.083,0],[0,.166],[.083,0]],.014,cream)
        }else if(i===1){
          ell(face,-.217*a,.026,.005,.073,.067,.023,cream);
          box(face,-.217*a,-.058,.011,.056,.046,.02,cream)
        }else for(let k=0;k<3;k++)ell(face,(-.288+.063*k)*a,k===1?.021:-.009,.007,.061,k===1?.066:.041,.019,cream)
      }
    }
    ell(base,0,2.081,0,.068,.083,.068,gold);
    const sock=group(base,0,1.984,0);
    for(let s of sides)pole(sock,[0,0,0],[.221,s*.13,0],.009,cream);
    for(let i=0;i<6;i++){
      let r=.129-i*.012;
      pole(sock,[.217+.11*i,0,0],[.328+.11*i,0,0],r,i%2?cream:red,r-.012,14)
    }
    pole(sock,[.877,0,0],[.879,0,0],.047,ruby);
    dynamic(sock,t=>{sock.rotation.y=sin(1.68*t)*.332;sock.rotation.z=-.14+.113*sin(3.06*t)+.051*sin(4.97*t)})
  }else if(type==='chest'){
    base.position.y=-.047;
    box(base,0,.337,0,1.159,.579,.758,oak);
    for(let j=0;j<4;j++)for(let s of sides)box(base,0,.144+j*.124,s*.383,1.142,.12,.024,j%2?0xce6433:0xdb7938);
    for(let y of [.091,.588])box(base,0,y,0,1.233,.079,.84,gold);
    pole(base,[-.596,.595,0],[.596,.595,0],.395,ruby,.395,24);
    for(let x of [-.533,-.314,.314,.533]){
      box(base,x,.332,0,.089,.542,.818,gold);
      pole(base,[x-.043,.595,0],[x+.043,.595,0],.409,gold,.409,24);
      for(let s of sides)for(let y of [.181,.476,.71])ell(base,x,y,.405*s,.021,.021,.015,lemon)
    }
    box(base,0,.527,.428,.263,.29,.067,gold);
    ell(base,0,.557,.47,.046,.045,.013,choc);
    box(base,0,.511,.469,.046,.067,.017,choc);
    jewel(0,1.245,0,.134,0x38f1ce)
  }else if(type==='ward'){
    for(let [y,r,b,h,c] of [[.095,.617,.687,.19,ink],[.204,.581,.598,.037,gold],[.281,.505,.582,.139,steel]])cyl(base,0,y,0,r,b,h,c,8);
    const shape=[[-.415,.318],[-.37,1.41],[0,1.729],[.37,1.41],[.415,.318]];
    flat(base,0,0,-.18,shape,.36,steel);
    flat(base,0,0,.179,shape.map(([x,y])=>[x*.847,.087+y*.871]),.027,ink);
    for(let s of sides){
      pole(base,[s*.391,.307,.154],[s*.353,1.396,.154],.034,lemon);
      pole(base,[s*.353,1.396,.154],[0,1.693,.154],.034,lemon);
      cyl(base,s*.484,.51,.021,.076,.123,.58,steel,6);
      cyl(base,s*.484,.786,.021,.101,.099,.055,gold,6);
      ell(base,s*.484,.921,.021,.098,.163,.098,0x78ffff,ico)
    }
    const shield=[[-.279,.078],[-.264,-.078],[-.19,-.191],[0,-.294],[.19,-.191],[.264,-.078],[.279,.078],[0,.164]];
    flat(base,0,.918,.212,shield,.041,gold);
    flat(base,0,.913,.259,shield.map(([x,y])=>[x*.842,y*.84]),.023,0x24539f);
    flat(base,0,.737,.282,[[-.061,0],[-.058,.458],[0,.574],[.058,.458],[.061,0]],.029,cream);
    box(base,0,.791,.323,.285,.044,.048,gold);
    box(base,0,.712,.326,.044,.158,.046,gold);
    ell(base,0,.791,.355,.06,.077,.031,0x3affef,ico);
    jewel(0,1.94,0,.142,0x4edfff)
  }else if(type==='pond'){
    cyl(base,0,.068,0,.891,.924,.133,0x186488,36);
    cyl(base,0,.13,0,.831,.847,.029,0x29b8c3,36);
    cyl(base,0,.146,0,.652,.717,.008,0x119cae,36);
    for(let i=0;i<23;i++){
      const a=i*TAU/23;
      const rockH=.107+.039*sin(4*a);
      ell(base,.87*sin(a),rockH*.903,.87*cos(a),.154,rockH,.106,
        [0x8d7660,0x93827b,0xcaaf8a,0x81b442][i%4],poly).rotation.y=a
    }
    for(let j=0;j<5;j++){
      const a=j*1.366,x=.641*sin(a),z=.617*cos(a);
      const pad=mesh(base,new T.CylinderGeometry(.16,.153,.019,22,1,false,a,.91*TAU),0x5aab3e,x,.161,z);
      pad.scale.z=.81;
      if(j===1||j===3)for(let i=0;i<7;i++){
        const b=i*TAU/7;
        ell(base,x+.043*sin(b),.201,z+.043*cos(b),.028,.059,.032,0xffa4c5).rotation.set(-.89,b,0,'YXZ');
        if(!i)ell(base,x,.218,z,.034,.039,.035,gold)
      }
    }
    for(let i=0;i<4;i++){
      let x=-.49+i*.086, y=.476+.134*sin(2*i);
      pole(base,[x,.091,-.685],[x-.042,y,-.697],.012,0x4b872e);
      cyl(base,x-.041,y+.037,-.697,.029,.028,.139,oak,8)
    }
    for(let j=0;j<2;j++){
      const p=group(base,0,.152,0),c=j?0xf85e23:cream;
      ell(p,0,0,0,.141,.043,.058,c);
      ell(p,-.041,.033,0,.042,.018,.046,j?cream:red);
      ell(p,.077,.031,0,.039,.014,.04,j?ink:red);
      for(let s of sides){
        ell(p,-.147,.001,s*.025,.062,.012,.024,c).rotation.y=s*.55;
        ell(p,.017,.002,s*.053,.044,.011,.029,gold).rotation.y=s*.63;
        ell(p,.094,.024,s*.031,.008,.009,.008,ink)
      }
      dynamic(p,t=>{
        let angle=j*PI+t*.803,r=.374+.078*cos(t*1.73+j*3);
        p.position.set(r*sin(angle),.152+.005*sin(3*t),r*.84*cos(angle));
        p.rotation.y=angle+.156*sin(6.88*t+j)
      })
    }
    for(let i=0;i<2;i++){
      const rip=group(base,0,.159+i*.002,0);
      mesh(rip,new T.TorusGeometry(.186,.006,4,27),0x97e9dd).rotation.x=PI*.5;
      dynamic(rip,t=>{const a=(t*.612+i*.5)%1;rip.scale.setScalar(.24+1.19*a);rip.visible=a<.94})
    }
  }
  bake(base);base.userData.dynamic=true;
  return (t,night=0,dusk=0)=>{for(let update of updates)update(t,night,dusk)}
}

function makeGatherable(g,type){
  const p=group(g),c=0x39813c,lime=0x82bd31,cream=0xffecb3;
  function leaf(x,y,z,a,r=.119){
    const l=ell(p,x,y,z,r,.052,.045,a>0?lime:c,poly);
    l.rotation.z=a
  }
  if(type==='wood'){
    p.rotation.y=.61;
    for(let i=0;i<3;i++){
      const z=i===2?0:i?.112:-.112,y=i===2?.306:.113;
      const w=.287+.034*cos(2*i);
      pole(p,[-w,y,z],[w,y,z],.111,[0x954a2a,0xad5225,0xc96b2c][i],.111,10);
      for(let s of [-1,1]){
        pole(p,[w*s,y,z],[(w+.005)*s,y,z],.086,0xffcf83,.086,10);
        pole(p,[(w+.005)*s,y,z],[(w+.009)*s,y,z],.039,0xe59c51,.039,9)
      }
    }
    for(let x of [-.156,.156]){
      const loop=mesh(p,new T.TorusGeometry(.229,.018,5,12),cream,x,.21,0);
      loop.rotation.y=PI*.5;loop.scale.y=.869
    }
    pole(p,[-.056,.36,.022],[.021,.478,.06],.036,0x904024,.022);
    leaf(.09,.464,.061,.46,.083)
  }else if(type==='ore'){
    ell(p,0,.074,0,.323,.129,.264,0x575573,poly);
    for(let i=0;i<5;i++){
      const a=i*TAU/5,h=i?(.168+i*.041):.389;
      const chunk=group(p,i?.119*sin(a):0,.066,i?.104*cos(a):0);
      chunk.rotation.set(i?.467:.137,a,.095,'YXZ');
      const r=i?.083:.109;
      cyl(chunk,0,h*.5,0,r,r*1.1,h,i%2?0x548add:0x16b9d8,5);
      cyl(chunk,0,h+r*.64,0,.003,r,1.28*r,i%2?0x9fcfff:0x80f5fa,5)
    }
  }else if(type==='mushroom'){
    for(let i=-1;i<=1;i++){
      const x=i*.164,z=i?.083:-.045,h=i?i<0?.294:.221:.429,r=i?.128:.191;
      const a=group(p,x,0,z);
      a.rotation.z=-i*.21;
      cyl(a,0,.49*h,0,r*.241,r*.51,h,cream,10);
      ell(a,0,h-.02,0,r,.043,r,0xffecda);
      mesh(a,new T.SphereGeometry(r,12,6,0,TAU,0,PI*.535),i?0xfc7b1b:0xe93826,0,h,0).scale.y=.768;
      for(let k=0;k<5;k++){
        let b=k*TAU/5;
        ell(a,r*.814*sin(b),h+r*.354,r*.814*cos(b),r*.174,r*.137,r*.16,0xfffbee,ico)
      }
      ell(a,0,h+r*.748,0,r*.235,.012,r*.235,cream)
    }
    leaf(.064,.071,.19,.5);leaf(-.081,.064,.186,-.42)
  }else if(type==='flower'){
    for(let i=-1;i<=1;i++){
      const x=i*.204,y=i?.269+i*.038:.473,z=i?.083:-.013;
      pole(p,[0,.019,0],[x,y,z],.015,c,.01,5);
      leaf(x*.63+(i===1?.067:-.067),y*.56,z*.55,i===1?.623:-.49);
      const f=group(p,x,y,z);f.rotation.x=-.629;
      for(let k=0;k<6;k++){
        const a=k*PI/3;
        ell(f,.067*cos(a),.067*sin(a),0,.063,.043,.034,i?i===1?0xff7f70:0xfff9e3:0xff4f75,poly).rotation.z=a
      }
      ell(f,0,0,.028,.049,.048,.032,0xffba14,poly)
    }
    for(let i of [-1,1])leaf(i*.109,.069,.117,i*.49,.155)
  }else if(type==='berry'){
    for(let i=-1;i<=1;i++){
      const x=i*.183,y=i?.294:.442,z=i?.078:-.031;
      pole(p,[0,0,0],[x,y,z],.018,0x5b762b,.013);
      leaf(x-.069,y+.044,z,-.569);leaf(x+.061,y+.041,z,.61);
      for(let k=0;k<3;k++)for(let j=0;j<5-k;j++){
        const a=TAU*j/(5-k)+.47*k,r=.064-.016*k;
        ell(p,x+r*sin(a),y-.054-k*.061,z+r*cos(a),.057,.052,.057,(k+j)%3?0xe71146:0xff3f59,ico)
      }
      ell(p,x,y-.211,z,.056,.049,.054,0xb70a3d,poly)
    }
    for(let s of [-1,1])leaf(s*.117,.059,.025,s*.39,.176)
  }
  bake(p)
}
