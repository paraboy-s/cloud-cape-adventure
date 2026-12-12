// Local building coordinates. +Z is the entrance. All animation is local to the landmark.
function makeLandmark(g,id){
 const pi=Math.PI,tau=pi*2,{sin,cos,sqrt}=Math;
 const oak=0x8d4825,dark=0x522c24,wood=0xb46538,brass=0xeea43e,gold=0xffcd59,cream=0xffe6b1,
       chalk=0xfff5db,iron=0x23354c,blue=0x186479,teal=0x298597,red=0xc53823,brick=0xb55136,
       gray=0x857d83,slate=0x565465,light=0xffd979,cyan=0x77efff,snow=0xf3fbff;
 const dodec=new T.DodecahedronGeometry(1),icoL=new T.IcosahedronGeometry(1),gem=new T.OctahedronGeometry(1);
 const anim=[],lamps=[],halos=[];
 let state=27937+id*197;
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const choose=a=>a[Math.floor(random()*a.length)];
 const part=(p,x=0,y=0,z=0,a=0)=>{let q=group(p,x,y,z);q.rotation.y=a;return q};
 const around=(p,a,r,y=0)=>part(p,r*sin(a),y,r*cos(a),a);
 const disc=(p,y,rt,rb,h,c,n=28)=>cyl(p,0,y,0,rt,rb,h,c,n);
 const orb=(p,x,y,z,r,c,shape=dodec)=>ell(p,x,y,z,r,r,r,c,shape);
 const front=(p,x,y,z,r,h,c,n=24)=>{const q=cyl(p,x,y,z,r,r,h,c,n);q.rotation.x=pi/2;return q};
 const ring=(p,x,y,z,r,s,c,flat=false,n=28,arc=tau)=>{
   let q=mesh(p,new T.TorusGeometry(r,s,6,n,arc),c,x,y,z);if(flat)q.rotation.x=pi/2;return q
 };
 const band=(p,y,r,s,c,n)=>ring(p,0,y,0,r,s,c,true,n);
 function shell(p,rows,c,n=32){
   return mesh(p,new T.LatheGeometry(rows.map(a=>new T.Vector2(...a)),n),c);
 }
 function cast(p,shape,z,d,c,b=.008){
   return mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:7}),c,0,0,z)
 }
 function tile(p,pts,z,d,c,b=.008){
   return cast(p,new T.Shape(pts.map(a=>new T.Vector2(...a))),z,d,c,b)
 }
 function star(p,x,y,z,r,col,n=4){
   let pts=[];for(let j=0;j<n*2;j++){const a=pi*j/n,k=j%2?.39*r:r;pts.push([x+k*sin(a),y+k*cos(a)])}
   return tile(p,pts,z,r*.17,col,0)
 }
 function rad(p,x,y,z,size,c=0xffac42){
   let s=glow(p,x,y,z,c,size,.19);halos.push(s)
 }
 function lit(m){lamps.push(m);return m}
 function moving(q,fn,c){
   bake(q);q.userData.dynamic=true;anim.push(fn);
   if(c!==undefined)for(const v of q.children)if(v.isMesh){
     v.material.emissive.set(c);anim.push((t,l)=>v.material.emissiveIntensity=.27+l*.86)
   }
 }
 function roundWindow(p,x,y,z,r,trim=oak,panes=true){
   const q=part(p,x,y,z);
   front(q,0,0,-.056,r*1.12,.19,trim);
   front(q,0,0,.025,r*.992,.047,iron);
   lit(front(q,0,0,.053,r*.839,.025,light));
   ring(q,0,0,.073,r*.911,r*.086,brass,false,20);
   if(panes)for(let j=0;j<2;j++)box(q,0,0,.077,r*1.77,r*.112,.05,trim).rotation.z=j*pi/2
 }
 function arch(p,w,h,z,d,c,y=0){
   const s=new T.Shape(),r=w/2;s.moveTo(-r,y);s.lineTo(-r,y+h-r);s.absarc(0,y+h-r,r,pi,0,true);s.lineTo(r,y);s.closePath();
   return cast(p,s,z,d,c,.012)
 }
 function door(p,z,face,trim,accent,sill=0xd0aa77){
   const q=part(p,0,0,z);
   arch(q,1.36,2.16,-.38,.39,trim);
   arch(q,1.155,2.044,.024,.041,iron);
   arch(q,1.041,1.993,.081,.029,face);
   for(let j=-3;j<=3;j++)box(q,j*.139,.589,.118,.013,.932,.014,trim);
   for(let y of [.291,1.027]){
     box(q,0,y,.135,1.03,.073,.054,accent);
     for(let x of [-.431,.431])orb(q,x,y,.176,.025,brass,icoL)
   }
   roundWindow(q,0,1.529,.135,.284,trim,id===1||id===4);
   if(id===2){
     for(let k=0;k<5;k++){
       const a=k*tau/5;
       ell(q,.107*sin(a),1.529+.107*cos(a),.212,.034,.097,.025,cream,icoL).rotation.z=-a
     }
     orb(q,0,1.529,.235,.053,red,icoL)
   }else if(id===3){
     front(q,0,1.529,.214,.24,.029,0x29316a);
     star(q,0,1.529,.239,.217,gold,5);
     for(let x of [-.414,.414])star(q,x,.629,.149,.067,gold)
   }else if(id===5){
     const dial=part(q,0,1.529,.231);
     for(let k=-3;k<=3;k++){
       const a=k*.586;
       box(dial,.187*sin(a),.187*cos(a),0,.017,.063,.018,k>1?red:iron).rotation.z=-a
     }
     orb(dial,0,0,.029,.045,iron,icoL);
     const arm=part(dial);box(arm,0,.078,.019,.033,.178,.023,red);
     moving(arm,t=>arm.rotation.z=-.422+.547*sin(t*2.133)+.089*sin(9*t))
   }
   orb(q,.335,.763,.191,.069,gold);
   for(let j=-3;j<=3;j++){
     let a=j*.445;
     box(q,.624*sin(a),1.482+.624*cos(a),.049,.121,.13,.071,j===0?gold:accent).rotation.z=-a
   }
   box(q,0,.057,.234,1.49,.114,.616,sill);
   box(q,0,.133,.123,1.33,.063,.399,cream);
 }
 function smoke(p,x,y,z,size){
   for(let j=0;j<6;j++){
     const mat=new T.MeshBasicMaterial({color:0xf9f3e5,transparent:true,depthWrite:false});
     let q=mesh(p,dodec,mat,x,y,z,false);q.userData.dynamic=true;
     anim.push((t,l)=>{
       const f=(t*.432+j/6)%1;
       q.position.set(x+size*(f*f*.87+f*.11*cos(t*3+j)),y+size*f*1.36,z+size*f*.115*sin(j+t));
       q.rotation.set(f*2,j,f*3);q.scale.setScalar(size*(.092+.175*f));
       mat.opacity=(.52-.23*l)*(1-f)
     })
   }
 }
 function leaf(p,x,y,z,r,c,a){
   const q=ell(p,x,y,z,r*.39,r,r*.218,c,icoL);q.rotation.z=a;q.rotation.y=sin(x*14)*.87;return q
 }
 function mill(){
   const m=part(g,0,0,-.217);
   disc(m,.146,1.787,1.809,.343,gray);
   disc(m,1.311,1.421,1.715,2.093,chalk);
   disc(m,2.338,1.574,1.482,.146,dark);
   disc(m,2.454,1.478,1.598,.174,red);
   disc(m,3.561,1.117,1.362,2.16,0xffedc4);
   disc(m,4.645,1.234,1.152,.156,oak);
   for(let j=0;j<12;j++){
     const a=j*tau/12,q=around(m,a,0);
     box(around(m,a+pi/12,1.562,1.311),0,0,0,.111,2.06,.134,oak).rotation.x=-.14;
     box(around(m,a+pi/12,1.243,3.557),0,0,0,.087,2.127,.102,wood).rotation.x=-.115;
     if(j%2===0&&j!==0)roundWindow(q,0,1.24,1.59,.373,oak);
     if(j%3===0)roundWindow(q,0,3.52,1.267,.287,oak);
     if(j%2===1){
       pole(q,[-.379,.425,1.645],[.317,2.184,1.417],.06,oak);
       pole(q,[.379,.425,1.645],[-.317,2.184,1.417],.055,wood)
     }
   }
   for(const y of [2.604,2.943])band(m,y,1.434,.034,oak,24);
   for(let i=0;i<24;i++){
     const q=around(m,tau*i/24,1.434);disc(q,2.727,.03,.04,.49,wood,7);orb(q,0,2.968,0,.048,brass,icoL)
   }
   disc(m,4.778,1.399,1.338,.159,red);
   shell(m,[[1.395,4.826],[1.362,4.938],[1.183,5.07],[1.021,5.442],[.718,5.796],[.21,6.17],[0,6.368]],teal);
   for(let [y,r] of [[4.95,1.34],[5.26,1.101],[5.588,.893],[5.879,.608]])band(m,y,r,.036,blue);
   orb(m,0,6.223,0,.124,brass);
   disc(m,6.487,.021,.037,.554,dark,8);
   tile(m,[[0,6.72],[-.503,6.66],[-.336,6.569],[-.52,6.454],[0,6.486]],0,.031,red);
   orb(m,0,6.794,0,.064,gold);
   door(m,1.797,teal,dark,brass);
   // Four timber spars carry gently tapered sailcloth and tied battens.
   front(m,0,4.86,1.268,.203,.657,dark);
   const wheel=part(m,0,4.86,1.531);
   for(let i=0;i<4;i++){
     const s=part(wheel);s.rotation.z=i*pi/2;
     box(s,0,1.035,0,.099,2.066,.103,dark);
     tile(s,[[.01,.56],[.302,.581],[.512,1.986],[.003,2.036]],-.044,.035,chalk);
     pole(s,[.307,.549,.017],[.531,2.003,.017],.031,red);
     box(s,0,1.218,.056,.055,1.59,.044,wood);
     for(let k=0;k<7;k++){
       const h=.567+k*.231,w=.361+k*.037;
       box(s,w/2-.044,h,.022,w+.077,k===6?.086:.033,.048,k===0||k===6?red:wood).rotation.z=-.067
     }
     tile(s,[[.04,1.769],[.502,1.735],[.532,1.929],[.04,1.977]],-.003,.014,0xe24e2e)
   }
   front(wheel,0,0,.08,.282,.19,red);
   front(wheel,0,0,.192,.186,.097,brass);
   orb(wheel,0,0,.247,.099,iron);
   moving(wheel,t=>wheel.rotation.z=.662+t*.48);
   for(const side of [-1,1]){
     for(let i=0;i<7;i++){
       const bed=around(m,side*(.467+i*.162),2.135);
       box(bed,0,.143,0,.318,.284,.127,wood);
       box(bed,0,.27,0,.342,.059,.14,cream);
       const q=part(bed,0,0,-.163,-side*(.395+i*.14)),h=.722+.42*random()+.179*(i%2);
       pole(q,[0,.094,0],[0,h,0],.025,0x4c8035);
       for(let k=0;k<2;k++)leaf(q,k?.079:-.079,h*.47+.157*k,0,.197,0x69a32d,k?-.81:.81);
       const bloom=part(q,0,h,0);bloom.rotation.x=-.13-.32*random();
       for(let j=0;j<10;j++){
         const a=j*tau/10;
         ell(bloom,.156*sin(a),.156*cos(a),0,.064,.108,.034,j%2?0xffdc1e:0xffa90a,icoL).rotation.z=-a
       }
       front(bloom,0,0,.034,.117,.056,0x682916,12);
       orb(bloom,0,0,.064,.062,0xa0541b,icoL)
     }
   }
 }
 function mushroom(){
   shell(g,[[1.652,-.062],[1.637,.397],[1.471,.916],[1.329,1.77],[1.43,2.349],[1.839,2.645],[2.207,2.758],[0,2.79]],cream,36);
   const cap=part(g,0,2.792,0);
   const profile=[];for(let j=0;j<=15;j++){let a=j*pi/30;profile.push([2.286*cos(a),2.184*sin(a)])}
   shell(cap,profile,0xe84236,44);band(cap,-.022,2.217,.086,0xbd2f39,40);
   for(let j=0;j<40;j++){
     const q=around(cap,j*tau/40,0);
     pole(q,[0,-.373,1.413],[0,-.074,2.192],.066,0xffd597,.026);
   }
   for(const [h,count,sz] of [[.181,13,.145],[.458,8,.246],[.827,7,.184],[1.167,4,.168],[1.486,1,.19]]){
     for(let j=0;j<count;j++){
       const a=tau*j/count+h+.1*random(),b=h+.057*random(),q=around(cap,a,2.277*cos(b),2.178*sin(b));
       const s=sz*(.76+.51*random());
       ell(q,0,0,.001,s,.054,s*1.08,j%4===1?0xffdc92:chalk).rotation.x=pi/2-b;
     }
   }
   door(g,1.657,0x548d51,oak,0xe5ac48);
   for(const sign of [-1,1]){
     const vine=part(g,sign*.642,.161,1.474);
     for(let k=0;k<14;k++){
       const a=.142*k,x=(k<9?.049:-.087*(k-9))+sin(k*.63)*.048;
       const v=part(vine,sign*x,a,.03*cos(k));
       leaf(v,0,0,0,.14,choose([0x19865a,0x72af3e,0x419d33]),sign*(k%2?-.921:.687));
       if(k%3===1)orb(v,0,.054,.081,.049,0xff7690,icoL);
     }
   }
   for(let j=0;j<5;j++){
     const q=around(g,.921+j*1.106,1.425,1.426);
     roundWindow(q,0,0,0,.399,0x9c5226);
     for(let k=-2;k<=2;k++)leaf(q,k*.17,-.397,.093,.152,0x62983b,-k*.526)
   }
   for(let i=0;i<7;i++){
     const q=around(g,.627+i*.843,2.044,2.666),pendant=part(q);
     const length=i%2?.437:.625;
     disc(pendant,-length/2,.017,.017,length,oak,6);
     disc(pendant,-length,.064,.169,.118,0x256f57);
     ell(pendant,0,-length-.187,0,.143,.181,.143,light);
     disc(pendant,-length-.363,.112,.039,.062,brass);
     orb(pendant,0,-length-.444,0,.058,0xff7134,gem);
     moving(pendant,t=>pendant.rotation.z=.123*sin(2.26*t+i*2),0xac4810);
     rad(pendant,0,-length-.197,.052,.893);
   }
   for(let i=0;i<19;i++){
     const a=.527+i*.293,q=around(g,a,1.946);
     const s=(i%3===0?.71:.365)*(.8+.4*random());
     q.scale.setScalar(s);q.rotation.z=.44*(random()-.5);
     disc(q,.358,.11,.177,.735,chalk,9);
     ell(q,0,.756,0,.507,.322,.497,choose([0xc859a3,0xf68433,0xfd4f3e,0x9753cb]));
     for(let j=0;j<4;j++)orb(q,.287*sin(j*1.571),.981,.287*cos(j*1.571),.064,chalk,icoL);
     for(let j=0;j<4;j++)leaf(q,(j-1.5)*.154,.195,.163,.402,choose([0x359552,0x7ebd38,0x23756c]),(1.5-j)*.677)
   }
 }
 function observatory(){
   const navy=0x263b72,azure=0x3f61a3,indigo=0x4d4196;
   disc(g,.187,1.873,1.921,.413,navy);disc(g,.402,1.819,1.866,.066,brass);
   disc(g,1.576,1.71,1.823,2.335,chalk);
   for(let i=0;i<12;i++){
     const q=around(g,(i+.5)*tau/12,1.772);
     box(q,0,1.54,0,.12,2.26,.135,navy).rotation.x=-.046;
     box(q,0,.641,.032,.19,.442,.166,azure);
     if(i>0&&i<11){
       const a=around(g,i*tau/12,1.756);
       arch(a,.697,1.522,-.044,.094,navy,.846);
       lit(arch(a,.524,1.34,.056,.036,light,.936));
       box(a,0,1.603,.121,.042,1.39,.059,navy);
       box(a,0,1.786,.121,.574,.046,.059,navy);
     }
   }
   door(g,1.828,indigo,navy,gold);
   disc(g,2.686,1.982,1.778,.193,brass);disc(g,2.922,1.964,1.991,.327,navy);
   for(let j=0;j<36;j++){const q=around(g,j*tau/36,1.978,2.921);star(q,0,0,0,j%3?.052:.121,gold)}
   disc(g,3.111,1.82,1.986,.094,gold);
   const dome=part(g,0,3.137,0);
   const rows=[];for(let i=0;i<=15;i++){const a=i*pi/30;rows.push([1.822*cos(a),1.846*sin(a)])}
   shell(dome,rows,indigo,48);
   for(let i=0;i<10;i++){
     const q=around(dome,i*tau/10,0);
     ring(q,0,0,0,1.842,.031,brass,false,18,pi/2).rotation.y=-pi/2;
     for(let k=0;k<4;k++){
       const a=.133+k*.273,b=i*tau/10+.178+.245*random(),v=around(dome,b,1.84*cos(a),1.855*sin(a));
       v.rotation.order='YXZ';v.rotation.x=-a;
       star(v,0,0,0,k%2?.063:.113,k===2?cyan:cream)
     }
   }
   const scope=around(dome,.723,0,.176);
   const tube=part(scope);tube.rotation.x=-.537;
   front(tube,0,0,1.752,.489,.411,navy);
   front(tube,0,0,2.044,.325,.701,brass);
   front(tube,0,0,2.202,.301,.557,blue);
   for(const z of [1.826,1.97,2.314,2.474])front(tube,0,0,z,z===2.474?.424:.362,.077,gold);
   front(tube,0,0,2.535,.417,.12,iron);
   front(tube,0,0,2.589,.357,.048,0x1f4975);
   ring(tube,0,0,2.621,.386,.034,gold);
   ell(tube,0,0,2.605,.321,.321,.06,0x4dadd1);
   ell(tube,-.092,.089,2.661,.104,.042,.011,0xbef6ff,icoL).rotation.z=.68;
   disc(dome,1.794,.393,.55,.18,navy);band(dome,1.89,.344,.062,brass);
   moving(dome,t=>dome.rotation.y=.347*sin(.305*t));
   const arm=part(g,0,5.521,0);
   ring(arm,0,0,0,.583,.037,gold).rotation.x=.408;
   ring(arm,0,0,0,.47,.025,brass).rotation.y=1.16;
   ring(arm,0,0,0,.576,.028,gold,true).rotation.z=.376;
   orb(arm,0,0,0,.199,light);orb(arm,.535,0,.216,.074,cyan);
   moving(arm,t=>arm.rotation.y=.819*t,0x9e5218);
   rad(arm,0,0,0,1.23)
 }
 function lodge(){
   const logs=0x974423,blush=0xd44c42,pine=0x176961;
   const cabin=part(g,0,0,.046);
   cabin.scale.set(.947,1,.947);
   box(cabin,0,.122,0,3.318,.283,2.869,gray);
   box(cabin,0,1.312,0,3.044,2.289,2.696,oak);
   for(let i=0;i<13;i++){
     const y=.267+i*.173;
     for(const s of [-1,1]){
       const c=i%3?wood:0xcb7640;
       box(cabin,0,y,1.354*s,3.077,.156,.103,c);
       box(cabin,s*1.509,y,0,.119,.161,2.754,c);
       for(const k of [-1,1]){
         front(cabin,s*1.482,y,1.382*k,.116,.29,logs,10);
         front(cabin,s*1.482,y,1.538*k,.082,.032,0xf6bf75,10)
       }
     }
   }
   for(const s of [-1,1]){
     const face=part(cabin,0,0,0,s===1?0:pi);
     tile(face,[[-1.624,2.347],[1.624,2.347],[0,4.395]],1.302,.107,pine);
     box(face,0,2.392,1.421,3.19,.175,.15,logs);
     roundWindow(face,0,3.027,1.455,.403,oak);
     for(let k of [-1,1]){
       const q=part(face,k*.973,1.306,1.447);
       box(q,0,0,0,.595,.917,.113,dark);
       lit(box(q,0,0,.069,.492,.776,.029,light));
       box(q,0,0,.112,.047,.846,.056,logs);box(q,0,0,.112,.556,.052,.055,logs);
       box(q,0,-.498,.069,.685,.098,.26,logs);
       ell(q,0,-.441,.132,.345,.069,.139,snow);
     }
     const wall=part(cabin,0,0,0,s*pi/2);
     for(let k of [-1,1])roundWindow(wall,k*.641,1.261,1.612,.363,pine);
     const roof=part(cabin,0,4.422,0,s===1?0:pi);roof.rotation.order='YXZ';roof.rotation.z=-.892;
     box(roof,1.389,0,0,2.864,.221,3.12,logs);
     box(roof,1.42,.179,0,2.919,.198,3.168,snow);
     for(let j=0;j<12;j++){
       ell(roof,2.791,.155,-1.403+j*.254,.147,.166,.204,snow,dodec);
       if(j%3!==0)cyl(wall,0,0,0,.07,.002,.191+random()*.243,0xa1e4f6,6).position.set(-1.435+j*.254,2.063,1.892);
     }
     for(let j=0;j<9;j++){
       ell(roof,.144+j*.32,.213,1.513,.238,.146,.12,snow,dodec)
     }
   }
   front(cabin,0,4.534,0,.195,3.231,snow,14);
   door(cabin,1.719,pine,dark,wood);
   const wreath=part(cabin,0,2.211,1.891);
   for(let i=0;i<14;i++){
     const a=tau*i/14;
     orb(wreath,.291*sin(a),.291*cos(a),0,.102,i%2?0x247353:0x49a454,icoL);
     if(i%3===1)orb(wreath,.29*sin(a),.29*cos(a),.089,.055,red,icoL)
   }
   for(const s of [-1,1])ell(wreath,.081*s,-.29,.087,.108,.074,.062,red,icoL).rotation.z=s*.331;
   const chimney=part(cabin,-.837,0,-.412);
   box(chimney,0,3.998,0,.528,1.63,.504,brick);
   for(let i=0;i<6;i++)box(chimney,i%2?-.126:.126,3.716+i*.167,.256,.222,.113,.019,logs);
   box(chimney,0,4.814,0,.647,.169,.639,slate);
   box(chimney,0,4.909,0,.654,.098,.642,snow);
   box(chimney,0,4.964,0,.364,.025,.376,iron);
   smoke(chimney,0,4.963,0,.933);
   const man=part(g,1.074,0,1.811,-.288);man.scale.setScalar(.877);
   orb(man,0,.346,0,.399,snow);orb(man,0,.855,0,.295,snow);
   disc(man,.648,.327,.321,.109,blush,16);
   box(man,.141,.491,.314,.127,.342,.082,blush).rotation.z=.239;
   for(const s of [-1,1]){
     orb(man,s*.116,.901,.253,.039,iron,icoL);
     pole(man,[s*.268,.434,0],[s*.484,.726,.021],.028,dark,.017);
     pole(man,[s*.427,.658,.02],[s*.425,.782,.037],.022,dark,.012);
   }
   for(let y of [.288,.481])orb(man,0,y,.375,.039,iron,icoL);
   pole(man,[0,.825,.244],[-.046,.818,.475],.062,0xff7419,.004);
   disc(man,1.084,.329,.328,.082,pine,16);
   disc(man,1.214,.221,.197,.221,pine,16);disc(man,1.169,.222,.217,.066,blush,16);
   ell(man,0,1.339,0,.224,.041,.225,snow);
   for(let s of [-1,1])for(let j=0;j<6;j++){
     let z=-1.195+.465*j,y=.312+.376*random();
     let q=part(g,1.738*s,0,z);q.rotation.z=-s*.277;
     disc(q,y*.5,.09,.172,y,j%2?0x98eaf9:0x78c6f4,5);disc(q,y+.089,.001,.09,.178,cyan,5);
     orb(g,1.711*s,.051,z,.21,snow)
   }
 }
 function foundry(){
   const patina=0x397d76,rust=0xb4512e,bronze=0xbf713a;
   const h=part(g,0,0,.061);
   box(h,0,1.368,0,3.419,2.801,2.761,rust);
   box(h,0,.219,0,3.581,.468,2.916,slate);
   for(const s of [-1,1]){
     let f=part(h,0,0,0,s===1?0:pi);
     for(let j=-3;j<4;j++)for(let k=0;k<5;k++){
       if(random()<.46)box(f,j*.461+.061*(k%2),.681+k*.414,1.388,.376,.163,.033,choose([0xdd7848,0xa4412d]))
     }
     for(let k of [-1,1]){
       box(f,k*1.594,1.589,1.41,.159,2.31,.193,iron);
       roundWindow(f,k*1.115,1.373,1.447,.341,iron);
       for(let j=0;j<6;j++)orb(f,k*1.593,.593+j*.381,1.519,.038,brass,icoL)
     }
     const side=part(h,0,0,0,s*pi/2);
     for(const k of [-1,1]){
       let v=part(side,k*.604,1.486,1.732);
       box(v,0,0,0,.831,1.373,.097,iron);
       lit(box(v,0,0,.064,.693,1.233,.071,light));
       box(v,0,0,.119,.045,1.296,.043,iron);
       for(let i=-1;i<=1;i++)box(v,0,.317*i,.119,.738,.044,.043,iron)
     }
     box(side,0,2.642,1.694,2.872,.142,.295,iron);
     for(let k of [-1,1]){
       cyl(side,1.083*k,1.521,1.949,.108,.108,2.621,bronze,12);
       for(let j=0;j<4;j++)cyl(side,1.083*k,.339+j*.731,1.949,.14,.14,.084,brass,12)
     }
     const cap=part(f,0,2.701,0);
     const plate=new T.Shape();plate.moveTo(-1.824,0);plate.absellipse(0,0,1.824,1.651,pi,0,true);plate.closePath();
     cast(cap,plate,-.011,1.471,patina,.024);
     for(let j=0;j<5;j++)ring(cap,0,0,.024+j*.362,1.831,.056,j===4?brass:iron,false,24,pi).scale.y=.908;
     box(f,0,2.734,1.433,3.677,.129,.194,bronze)
   }
   door(h,1.678,patina,iron,bronze);
   function gear(p,x,y,z,r,count,c,rate,offset=0){
     const q=part(p,x,y,z);
     ring(q,0,0,0,r*.853,r*.104,c,false,32);
     for(let i=0;i<count;i++){
       const v=part(q);v.rotation.z=tau*i/count;
       box(v,0,r*.987,0,r*.158,r*.226,r*.209,c)
     }
     for(let j=0;j<4;j++)box(q,0,0,0,r*1.62,r*.116,r*.167,c).rotation.z=pi*j/4;
     front(q,0,0,0,r*.319,r*.287,iron,16);
     front(q,0,0,r*.124,r*.213,r*.182,gold,8);
     moving(q,t=>q.rotation.z=rate*t+offset)
   }
   gear(h,-.374,3.419,1.679,.638,16,gold,.437);
   gear(h,.599,3.266,1.679,.373,10,0xe38239,-.699,.1);
   gear(h,.462,3.889,1.679,.296,8,brass,.874);
   gear(h,.376,3.33,-1.683,.513,14,brass,-.4);
   for(const s of [-1,1]){
     const y=s<0?5.631:4.794,st=part(h,s*1.026,0,-.689);
     disc(st,(y+3.258)/2,.276,.359,y-3.258,bronze,16);
     for(let i=0;i<4;i++)disc(st,y-.156-i*.43,.321+i*.021,.327+i*.018,.096,iron,16);
     disc(st,y,.428,.288,.294,bronze,16);band(st,y+.178,.436,.043,gold,18);
     disc(st,y+.154,.37,.37,.039,iron,16);
     smoke(st,0,y+.184,0,s<0?.847:.61)
   }
   for(let s of [-1,1]){
     const pipe=part(h,0,0,0,s*pi/2);
     cable(pipe,[[-1.087,2.704,1.949],[-1.071,3.019,1.949],[-.849,3.241,1.91],[.865,3.241,1.91],[1.068,3.031,1.949],[1.087,2.704,1.949]],.099,bronze);
     for(const a of [-1,1])pole(pipe,[a*.632,3.268,1.912],[a*.709,3.268,1.912],.138,gold)
   }
 }
 function ruins(){
   const blueStone=0x445471,lightStone=0x8089a7,patina=0x327886,moss=0x6fa34c;
   disc(g,.126,2.185,2.276,.304,blueStone,16);
   disc(g,.308,1.943,2.073,.141,lightStone,16);
   band(g,.406,1.783,.022,gold);
   for(let s of [-1,1]){
     const pillar=part(g,s*1.471,0,-.658);
     box(pillar,0,.535,0,.939,.404,.97,blueStone);
     box(pillar,0,.758,0,.787,.094,.891,brass);
     for(let k=0;k<6;k++){
       const q=part(pillar,0,1.039+k*.479,0,.055*sin(k*9+s));
       box(q,0,0,0,.633,.463,.703,k%2?0x647495:lightStone);
       box(q,0,0,.359,.173,.462,.037,blueStone);
       lit(box(q,0,0,.384,.056,.369,.032,cyan));
       if(k%2===0)orb(q,-s*.23,-.194,.322,.095,moss,icoL)
     }
     for(const y of [1.748,3.609])box(pillar,0,y,0,.764,.13,.846,patina);
     box(pillar,0,3.754,0,.902,.172,.954,blueStone);
     const stub=part(g,s*1.548,0,.915);
     disc(stub,.581,.474,.498,.383,slate,8);
     const y=s<0?1.479:1.057;
     disc(stub,(y+.695)/2,.328,.345,y-.695,lightStone,8);
     disc(stub,y,.376,.387,.138,brass,8);
     band(stub,.748,.418,.041,brass,10);
     for(let j=0;j<8;j++){
       const rune=around(stub,tau*j/8,.338,(y+.774)/2);
       ell(rune,0,0,0,.081,.126,.035,cyan,gem)
     }
     for(let k=0;k<5;k++)orb(stub,.245*sin(k*1.256),y+.074,.251*cos(k*1.256),.151,blueStone,dodec)
     const crest=part(stub,0,y+.569,0);
     ell(crest,0,0,0,.147,.319,.147,cyan,gem);
     band(crest,0,.198,.022,brass,12);
     moving(crest,t=>{crest.position.y=y+.623+.089*sin(2.138*t+s);crest.rotation.y=.92*t*s},0x3568b6);
     rad(crest,0,0,0,.923,0x35cff0);
     for(let j=0;j<3;j++){
       let length=[13,9,5][j];
       const vine=part(pillar,s*(.283+.067*j),3.761,.342-j*.118);
       for(let k=0;k<length;k++){
         const x=.065*sin(k*.723+j),z=.067*cos(k*.827+j);
         const v=part(vine,x,-k*.11,z);
         leaf(v,k%2?.047:-.047,0,0,.116,choose([moss,0x238866,0x7ab34b]),k%2?.38:-.5);
         if(k%4===2)orb(v,.047,.056,.044,.065,0x7790e2,icoL);
         if(k)pole(v,[0,0,0],[.065*sin((k-1)*.723+j)-x,.11,.067*cos((k-1)*.827+j)-z],.018,0x305444,.018,5)
       }
     }
   }
   const apex=part(g,0,3.755,-.651);
   for(let j=0;j<13;j++){
     const a=pi*(j+.5)/13,broken=j===3||j===11,keystone=j===6;
     const q=part(apex,1.472*cos(a),1.472*sin(a),0);q.rotation.z=a-pi/2;
     const h=keystone?.529:.34;
     tile(q,[[-.121,-h],[.121,-h],[.204,h],[-.204,h]],-.372,.741,keystone?brass:j%2?0x8696ad:0x637791,.019);
     const r=keystone?.192:.095;
     orb(q,0,0,.391,r*1.29,blueStone,gem);
     lit(orb(q,0,0,.448,r,cyan,gem));
     if(broken){
       const y=q.position.y;
       moving(q,t=>{q.position.y=y+.317+.073*cos(t*1.685+j);q.rotation.x=.113*sin(t+j)},0x1c456a)
     }
   }
   for(let i=0;i<17;i++){
     const a=tau*i/17,s=.076+.11*random();
     orb(g,sin(a)*1.919,.296,cos(a)*1.919,s,choose([lightStone,slate,blueStone]),icoL)
   }
   const altar=part(g,0,.367,.151);
   for(let k=0;k<3;k++){
     const r=1.081-k*.167;
     disc(altar,.116+k*.192,r-.039,r,.193,k%2?patina:blueStone,10);
     band(altar,.19+k*.192,r-.038,.029,brass,10)
   }
   lit(disc(altar,.618,.576,.576,.073,cyan,12));
   for(let j=0;j<20;j++){
     const a=tau*j/20,v=around(altar,a,.997,.133);
     orb(v,0,0,.046,.062,gold,gem);
     if(j%2===1){
       const q=around(altar,a,1.229,.027);
       star(q,0,0,0,.133,brass).rotation.x=-pi/2
     }
   }
   const prism=part(altar,0,2.34,0);
   const shards=[0x62f9ef,0x3289ff,0xafefff,0x5e54d6,0x6fe5ff,0x957bfb];
   const edge=[];
   for(let i=0;i<6;i++)edge.push([.579*sin(i*tau/6),i%2?.274:.052,.579*cos(i*tau/6)]);
   for(let i=0;i<6;i++){
     const u=edge[i],v=edge[(i+1)%6];
     for(const sign of [-1,1]){
       const pts=sign===1?[u,v,[0,1.219,0]]:[v,u,[0,-1.271,0]];
       const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geo.computeVertexNormals();
       mesh(prism,geo,shards[(i+(sign===1?0:3))%6])
     }
     pole(prism,u,[0,1.219,0],.018,cyan,.008);
     pole(prism,u,[0,-1.271,0],.018,0x5887ed,.008)
   }
   moving(prism,t=>{prism.position.y=2.354+.137*sin(t*1.8);prism.rotation.y=t*.574},0x16709a);
   rad(prism,0,0,.313,3.485,0x51efff);
   for(let i=0;i<2;i++){
     const q=part(altar,0,2.314,0);
     ring(q,0,0,0,.987+i*.126,.027,i?brass:cyan,true,48);
     for(let j=0;j<8;j++){
       const v=around(q,tau*j/8,.987+i*.126);
       ell(v,0,0,0,.064,.128,.07,choose([cyan,gold,0xbd98ff]),gem)
     }
     moving(q,t=>{q.rotation.order='YXZ';q.rotation.y=(i?-1:1)*t*.701;q.rotation.x=(i?-.554:.628)+.17*sin(t+i)},i?0xa76518:0x1376aa)
   }
   for(let i=0;i<31;i++){
     const a=i*tau/31,r=1.57+.51*random(),q=around(g,a,r,.349);
     if(cos(a)>.872)continue;
     for(let k=0;k<4;k++)leaf(q,(k-1.5)*.084,.026,0,.17+.22*random(),choose([moss,0x287b65,0x64ad6a]),k-1.5)
   }
 }
 const build=[null,mill,mushroom,observatory,lodge,foundry,ruins][id];
 if(build)build();
 // Combine all fixed illuminated windows before creating the opaque architecture batch.
 const glass=part(g);
 g.updateWorldMatrix(true,true);
 for(let m of lamps){
   let p=m.parent,staticPart=true;
   while(p&&p!==g){if(p.userData.dynamic)staticPart=false;p=p.parent}
   if(staticPart&&p===g)glass.attach(m)
 }
 moving(glass,()=>{},id===6?0x2dceff:0xff8726);
 bake(g);
 return (t,night=0,dusk=0)=>{
   const l=night+.62*dusk;
   for(const fn of anim)fn(t,l);
   for(const s of halos)s.material.opacity=.268+.479*l
 }
}
