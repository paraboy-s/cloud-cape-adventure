let skyTrip=null,skyState=null,journeyEnd=null,padBoost=false,walkTo=null,editor=null;
let pointNear=null,marked=null,focusTarget=null,camBuilding=null,lastSave=0;
const isTown=()=>mode==='town',onRoute=()=>mode==='sky';
const village=group(scene),nodeShelf=[],places=[],florals=group(village),parcelGroup=group(village);
const regionTones=[0xffffff,0xfff199,0x76d3bc,0x9fcad9,0xcde6ff,0xf7cf8b,0xaaa7cc,0xffdc9d,0xcbdfff];
const meadowBase=meadowMat.map;
const airSnow=new T.InstancedMesh(ico,new T.MeshBasicMaterial({color:0xeafcff,transparent:true,opacity:.83}),240);
airSnow.frustumCulled=false;village.add(airSnow);
const oldMap=meadowBase.image;
function mapTone(id){
 if(id===0)return meadowBase;
 if(!mapTone.cache)mapTone.cache={};
 return mapTone.cache[id]??=(()=>{
  const tx=texture(1024,(c,s)=>{
   c.drawImage(oldMap,0,0,s,s);
   c.globalCompositeOperation='source-atop';c.globalAlpha=[0,.37,.53,.61,.92,.6,.77,.68,.81][id];
   c.fillStyle=['','#ffe284','#228668','#718dc5','#e3f6ff','#c08947','#656194','#ffcf8c','#a7c7ea'][id];c.fillRect(0,0,s,s);
   c.globalAlpha=1;
   for(let i=0;i<490;i++){
    let x=rand()*s,y=rand()*s,r=range(1,12);
    c.fillStyle=i%2?'#ffffff17':'#2637680d';
    c.beginPath();c.ellipse(x,y,r*1.6,r*.69,.4,0,TAU);c.fill()
   }
  });tx.anisotropy=4;tx.colorSpace=T.SRGBColorSpace;return tx
 })()
}
function houseKit(g,kind){
 const roof=kind===0?0xd74a34:kind===7?0x1595a4:kind==='cafe'?0xd97b34:0x4f7593;
 box(g,0,1.13,0,3.92,2.26,3.13,0xffe1ac);
 box(g,0,.14,0,4.12,.29,3.24,0xb98967);
 for(let s of [-1,1]){
  const f=group(g);f.rotation.y=s>0?0:PI;
  let face=new T.Shape();face.moveTo(-1.96,2.23);face.lineTo(1.96,2.23);face.lineTo(0,3.61);face.closePath();
  mesh(f,new T.ExtrudeGeometry(face,{depth:.04,bevelEnabled:false}),0xffe8be,0,0,1.55);
  for(let j of [-1,1]){
   box(f,1.9*j,1.18,1.597,.133,2.33,.124,cedar);
   box(f,1.27*j,1.25,1.607,.87,1.03,.12,cedar);
   box(f,1.27*j,1.25,1.674,.694,.858,.045,lampGlass);
   box(f,1.27*j,1.25,1.708,.048,.86,.05,iron);
   box(f,1.27*j,1.25,1.71,.734,.065,.05,iron);
   box(f,1.27*j,.69,1.72,.99,.23,.31,wood[1]);
   for(let l=-3;l<=3;l++)ell(f,1.27*j+l*.12,.875+rand()*.081,1.72,.127,.102,.115,pick([0xeb5032,0x6fa729,0xffb11a,0xea6068]),ico)
  }
  box(f,0,2.22,1.621,4.12,.117,.095,cedar);
  box(f,0,.888,1.615,1.16,1.776,.112,cedar);
  box(f,0,.855,1.721,.948,1.71,.11,0x18898a);
  ell(f,.34,.885,1.839,.065,.065,.065,0xfab13d);
  box(f,0,.105,1.822,1.41,.21,.47,0xeec795);
  const sign=group(f,0,2.708,1.63);
  box(sign,0,0,0,1.04,.67,.125,0x994729);box(sign,0,0,.076,.92,.545,.061,0xfff2c4);
  for(let j of [-1,1])pole(sign,[j*.445,.236,.137],[0,-.084,.137],.028,0x953a28);
  ell(sign,0,-.059,.154,.098,.096,.044,0xd93222);
  let slope=group(f,1.146,2.928,0);slope.rotation.z=-.58;
  box(slope,0,0,0,2.89,.164,3.89,cedar);
  for(let j=-10;j<=10;j++){let tile=cyl(slope,0,.125,j*.183,.113,.115,2.87,j%4===1?0xf08642:roof,9);tile.rotation.z=PI/2}
  box(slope,-.024,.045,1.948,2.908,.185,.088,0xffecbc)
 }
 cyl(g,0,3.83,0,.168,.168,4.01,roof).rotation.x=PI/2;
 box(g,1.29,3.292,-.904,.393,1.01,.43,0xb05936);
 box(g,1.29,3.831,-.904,.522,.16,.536,0x844232);
 for(let j=0;j<10;j++)box(g,-1.72+j*.382,1.92,1.873,.386,.136,.62,j%2?0xfff3cf:roof).rotation.x=.23;
 bake(g)
}
function makeLandmark(g,id){
 if(id>=1&&id<7)return makeVillageLandmark(g,id);
 if(id===0){houseKit(g,id);return ()=>{}}
 if(id===7){
  houseKit(g,id);
  const m=group(g,-1.37,0,-.33);
  pole(m,[0,0,0],[0,6.5,0],.091,cedar);
  for(let j=0;j<4;j++)box(m,.47,6.28-j*.115,0,.982,.121,.063,j%2?0xffecbb:0xe14832);
  for(let j=0;j<2;j++)pole(m,[0,5.65-j*.9,-1.5],[0,5.65-j*.9,1.5],.07,cedar);
  for(let i=1;i<8;i++){let a=i*PI/4,x=2.34*sin(a),z=1.93*cos(a);
    let q=group(g,x,0,z);q.rotation.y=a;
    for(let k=-1;k<=1;k++)pole(q,[0,0,0],[.38*k,.79+rand()*.4,0],.082,0xf57964)
  }
  bake(m);return t=>{m.rotation.y=.16*sin(t)}
 }
 const orb=group(g,0,2.6,0);orb.userData.dynamic=true;
 for(let i=0;i<3;i++)cyl(g,0,.108+i*.178,0,2.54-.23*i,2.65-.23*i,.212,0xadb8e1,12);
 for(let i=0;i<10;i++){
   let a=i*TAU/10,x=sin(a)*1.924,z=cos(a)*1.924;
   if(cos(a)>.57)continue;
   cyl(g,x,2.24,z,.172,.232,3.5,0xffefdd,10);
   for(let y of [.67,3.79,4.03])cyl(g,x,y,z,.305,.298,.162,0xf1bc5e);
   ell(g,x,4.41,z,.193,.322,.193,0xa854c3,ico)
 }
 cyl(g,0,4.25,0,2.126,2.422,.31,0x7783cc,16);
 cyl(g,0,4.51,0,2.076,2.263,.212,0xffdc83,16);
 cyl(g,0,5.224,0,.081,2.12,1.36,0x435197,16);
 const moon=mesh(g,new T.TorusGeometry(.548,.14,10,32,PI*1.52),0xffdc61,0,6.47,0);moon.rotation.z=.967;
 mesh(orb,new T.OctahedronGeometry(.693),new T.MeshStandardMaterial({color:0xc3feff,emissive:0x45b8fb,emissiveIntensity:.7}));
 for(let i=0;i<3;i++)mesh(orb,new T.TorusGeometry(1.04+i*.164,.033,6,55),0xecaa40).rotation.set(i*.8,i*.765,i*.828);
 glow(orb,0,0,0,0x81cbff,4,.69);bake(g);
 return t=>{orb.rotation.y=t;orb.position.y=2.5+.192*sin(2*t)}
}
function fixtureArt(g,type){
 if(type==='cafe'||type==='lodge'){g.scale.setScalar(type==='cafe'?.59:.51);houseKit(g,type)}
 if(type==='light'){
  cyl(g,0,.91,0,.055,.088,1.82,iron);
  cyl(g,0,1.838,0,.216,.143,.371,lampGlass,6);
  cyl(g,0,2.15,0,.052,.297,.277,iron,6);
  ell(g,0,2.333,0,.079,.113,.079,0xfabc24);
  glow(g,0,1.88,0,0xffca72,2.4,.63)
 }
 if(type==='tree'){
  cyl(g,0,1.2,0,.106,.204,2.4,cedar);
  for(let i=0;i<16;i++){
   let a=i*2.41;ell(g,sin(a)*rand(),2+rand()*1.12,cos(a)*rand(),.67,.67,.67,pick([0xffc7ca,0xff8ca1,0xffc2d9]),poly)
  }
 }
 if(type==='seat'){
  for(let j of [-1,1])box(g,j*.54,.31,0,.135,.588,.538,cedar);
  for(let j of [-1,0,1])box(g,0,.572,j*.23,1.6,.11,.216,wood[1]);
  box(g,0,.89,-.289,1.5,.356,.106,wood[0])
 }
 if(type==='field'){
  box(g,0,.065,0,1.9,.13,1.65,0x74412b);
  for(let i of [-1,1]){box(g,i*.99,.117,0,.117,.24,1.813,wood[1]);box(g,0,.117,i*.846,1.932,.224,.12,wood[2])}
  for(let i=-1;i<=1;i++)for(let j of [-1,1]){
   let f=group(g,i*.582,.113,j*.385);makeGatherable(f,'berry');f.scale.setScalar(.84)
  }
 }
 bake(g)
}
function artPool(type,id){
 let art=nodeShelf.find(q=>!q.live&&q.type===type&&q.id===id);
 if(!art){
  const g=group(parcelGroup);let action;
  if(type==='land')action=makeLandmark(g,id);
  else if(type==='person')action=makeResident(g,id);
  else if(type==='item')makeGatherable(g,id);
  else if(type==='decor')fixtureArt(g,id);
  else action=makeStation(g,id);
  art={type,id,g,action,live:true,shadow:contact(parcelGroup,0,.035,0,.8)};nodeShelf.push(art)
 }
 art.live=art.g.visible=art.shadow.visible=true;return art
}
const locWords={npc:'交谈',post:'邮局',jetty:'乘热气球',market:'集市',bench:'工坊',ward:'守卫战',pond:'钓鱼',chest:'寻找宝藏',stars:'观星',guest:'做客'};
const locIcons={npc:'paw-print',post:'mail',jetty:'compass',market:'store',bench:'hammer',ward:'shield',pond:'fish',chest:'package',stars:'star',guest:'heart'};
function newPoint(type,id,key,x,z,rad,title,turn=0,reach=2){
 const a=artPool(type,id),target=a.g;
 target.position.set(x,0,z);target.rotation.y=turn;
 a.shadow.position.set(x,.031,z);a.shadow.scale.set(2*rad+.37,2*rad+.161,1);
 let name=title||locWords[key]||stuff[key]?.[0]||'';
 const label=document.createElement('button');label.className='marker';
 const area={key,x,z,id,name,label,type,art:a,rad,reach,h:1.7};
 label.innerHTML=icon(locIcons[key]||stuff[key]?.[1]||decor[key]?.[1]||'star')+'<span>'+name+'</span>';
 label.onclick=()=>navigate(area);layer.appendChild(label);
 places.push(area);
 if(type==='person')area.h=2.15;
 if(type==='item')area.h=.88;
 if(type==='decor')area.h=id==='light'?2.57:id==='tree'?3.63:1.52;
 return area
}
function paintTown(){
 walkTo=pointNear=marked=focusTarget=null;
 places.forEach(o=>o.label.remove());places.length=0;
 nodeShelf.forEach(a=>a.live=a.g.visible=a.shadow.visible=false);
 const id=book.at,where=here();
 focusLand.scale.setScalar(1.29);meadowMat.map=mapTone(id);meadowMat.needsUpdate=true;
 village.visible=true;island.visible=id===0;
 const landArt=artPool('land',id);
 landArt.g.position.set(id===0?2.96:1.36,0,-7.71);
 landArt.g.rotation.y=-.197;landArt.shadow.position.set(landArt.g.position.x,.039,-7.71);landArt.shadow.scale.set(6.71,5.62,1);
 camBuilding=landArt;
 let npc=newPoint('person',id,'npc',1.45,.42,.41,where.who,-.5,2.64);
 newPoint('station','post','post',3.46,-.76,.49,'邮筒',-.465).h=2.31;
 newPoint('station','jetty','jetty',-5.74,-3.97,.53,'飞行码头',.55).h=2.46;
 newPoint('station','market','market',7.38,-2.82,.99,'云海集市',-.89,2.72).h=2.62;
 newPoint('station','bench','bench',-3.55,-6.03,.86,'工坊',.55,2.41);
 newPoint('station','ward','ward',7.42,4.93,.74,'守卫石碑',-2.07,2.38).h=2.15;
 newPoint('station','pond','pond',-7.84,3.35,.87,'云鳍鱼池',1.55,2.52).h=.96;
 if(!book.looted.includes(id)){
  const a=.77+id*2.28;
  newPoint('station','chest','chest',11.09*sin(a),11.09*cos(a),.438,'宝箱',a+PI,1.86).h=1.26
 }
 if(id===3||id===8)newPoint('station','ward','stars',1.03,-4.55,.6,id===3?'修复星图':'神殿星阵').h=2.21;
 for(let i=0;i<16;i++){
  const a=i*2.399+.294*id,r=i%2===0?9.46:5.65;
  const x=r*sin(a),z=r*cos(a);
  let kind=[where.home,where.more,where.home,where.more,'wood','berry','flower','ore'][i%8];
  if(i===0||i===1)kind=where.home;
  if(places.some(o=>lengthOf(o.x-x,o.z-z)<1.52)||lengthOf(x-landArt.g.position.x,z+7.71)<2.71||
      id===0&&book.garden.some(b=>lengthOf(x-b.x,z-b.z)<decor[b.kind][3]+.49||(b.kind==='lodge'&&lengthOf(x-b.x-sin(b.angle)*1.71,z-b.z-cos(b.angle)*1.71)<1.02)))continue;
  let o=newPoint('item',kind,kind,x,z,.12,stuff[kind][0],a,1.86);o.keyId=id+'-'+i
 }
 if(id===0)book.garden.forEach((b,i)=>{
  let q=newPoint('decor',b.kind,b.kind,b.x,b.z,decor[b.kind][3],decor[b.kind][0],b.angle,2.46);q.idx=i;
  if(b.kind==='lodge'&&book.guest>0&&!places.some(p=>p.key==='guest'))newPoint('person',book.guest,'guest',b.x+sin(b.angle)*1.71,b.z+cos(b.angle)*1.71,.4,ports[book.guest].who,b.angle)
 });
 applyIsland(id);updateTown(0)
}
const biomeVariants=[];
function applyIsland(id){
 for(let g of biomeVariants)if(g)g.visible=false;
 if(biomeVariants[id]){biomeVariants[id].visible=true;return}
 const g=group(florals);biomeVariants[id]=g;
 for(let i=0;i<49;i++){
  const a=(i+id*.39)*TAU/49;
  if(cos(a)>.14)continue;
  const x=sin(a)*12.74,z=cos(a)*12.74;
  if(id===1||id===0){
   for(let k=-1;k<=1;k++){
    let p=group(g,x+k*.306,0,z),y=range(.59,1.279);
    cyl(p,0,y*.5,0,.017,.037,y,0x518e43,5);
    for(let j=0;j<10;j++)ell(p,.144*cos(j*.628),y+.144*sin(j*.628),0,.075,.09,.056,id?0xffce14:0xffefe2,ico);
    ell(p,0,y,.031,.134,.133,.091,id?0x70381e:0xffb726,poly)
   }
  }else if(id===2){
   const r=range(.55,1.4);
   cyl(g,x,r*.69,z,.156,.307,r*1.41,0xffdfb9);
   ell(g,x,r*1.47,z,r*.749,r*.489,r*.752,pick([0xe55961,0x956be5,0xf6a25e]),egg)
  }else if(id===4){
    pine(g,x,0,z,range(1.49,4.3),2);boulder(g,x,.032,z,.68,0xf5fbff)
  }else if(id===7){
   for(let side of [-1,1])pole(g,[x,0,z],[x+side*.44,range(.57,1.83),z],.091,pick([0xff896b,0xf55250,0xffc66b]));
   boulder(g,x,.055,z,.36,0xf5dfba)
  }else{
    const r=range(.38,1.45), rock=mesh(g,new T.OctahedronGeometry(1),[0,0,0,0x9569e4,0,0xaa6853,0x825bc8,0,0x90daff][id],x,.3,z);
    rock.scale.set(.396,r,.401);rock.rotation.z=.41*sin(i)
  }
 }
 bake(g)
}
function toggleTown(show){
 village.visible=show;for(const p of places)p.label.hidden=!show;
 focusLand.scale.setScalar(show?1.29:1);island.visible=!show||book.at===0;
 meadowMat.map=show?mapTone(book.at):meadowBase;
 root.dataset.zone=mode;
}
function reachable(o){return o&&o.art.g.visible&&gap(hero,o)<o.reach}
function navigate(o){
 if(paused||!isTown())return;
 if(reachable(o)){interact(o);return}
 walkTo=o;walkRoute=townPath(o);walkLimit=8;markRoute(o)
}
function markRoute(o){focusTarget=o;$('#compass').hidden=!o}
function nearTown(){
 const what=obligation();
 pointNear=null;marked=null;
 for(let o of places){
  if(o.type==='item'){
    o.art.shadow.visible=o.art.g.visible=!(book.resources[o.keyId]>book.clock)
  }
  if(!o.art.g.visible)continue;
  if(o.key===what&&(!marked||gap(hero,o)<gap(hero,marked)))marked=o;
  if(reachable(o)&&(!pointNear||gap(hero,o)<gap(hero,pointNear)))pointNear=o
 }
 if(marked&&reachable(marked)&&(!pointNear||pointNear===marked||gap(hero,pointNear)>1.24))pointNear=marked;
 if(focusTarget&&!focusTarget.art.g.visible)markRoute(null)
}
function navigateTick(dt){
 if(!walkTo)return;
 if(keys.size||stickX||stickY||hero.stun){walkTo=null;return}
 if(!walkTo.art.g.visible){walkTo=null;return}
 if(gap(hero,walkTo)<walkTo.reach-.17){
  let o=walkTo;walkTo=null;hero.vx=hero.vz=0;interact(o);return
 }
 walkLimit-=dt;if(walkLimit<0){walkTo=null;tell('前方有障碍，试试跳过去');return}
 while(walkRoute.length&&gap(hero,walkRoute[0])<.36)walkRoute.shift();
 const next=walkRoute[0]||walkTo;
 hero.moveA=Math.atan2(next.x-hero.x,next.z-hero.z)
}
function resolveTown(){
 const slide=(x,z,r)=>{
  let dx=hero.x-x,dz=hero.z-z,d=lengthOf(dx,dz);
  if(d>=r)return;
  let a=Math.atan2(dx,dz);
  if(walkTo&&!walkRoute.length&&gap(hero,walkTo)>walkTo.reach){
   const cross=sin(a)*(walkTo.z-z)-cos(a)*(walkTo.x-x);
   a+=(cross>0?-1:1)*.044
  }
  hero.x=x+sin(a)*r;hero.z=z+cos(a)*r
 };
 const m=camBuilding.g.position;
 slide(m.x,m.z,2.52);
 for(let o of places)if(o.type!=='item'&&o.art.g.visible&&hero.y<(o.type==='person'?1.24:1.14))slide(o.x,o.z,o.rad+.238);
 confine(hero,12.38)
}
function updateTown(dt){
 nearTown();
 for(let p of places){
  if(!p.art.g.visible)continue;
  const action=p.art.action;
  if(p.type==='person'){
   const close=gap(hero,p)<3.35;
   p.art.g.rotation.y=rotate(p.art.g.rotation.y,close?towardPlayer(p):-.27,5,dt);
   action?.(tm,close?1:0)
  }else if(typeof action==='function')action(tm,nite,dusk)
 }
 camBuilding.action?.(tm,nite,dusk);
 const sky=weatherFor(book.at),snow=book.at===4;
 airSnow.visible=sky==='storm'||snow||book.at===8;
 if(airSnow.visible){
  for(let j=0;j<240;j++){
   let rain=!snow&&book.at!==8;
   item.position.set(((j*13.9+tm*.43)%24)-12,8-((j*2.73+tm*(rain?7.21:snow?1.07:.51))%8),((j*9.915)%24)-12);
   item.rotation.set(0,0,rain?.166:tm*.27);item.scale.set(rain?.009:.043,rain?.22:.049,rain?.009:.039);
   item.updateMatrix();airSnow.setMatrixAt(j,item.matrix)
  }
  airSnow.instanceMatrix.needsUpdate=true
 }
}
function labelsTown(){
 let aim=focusTarget||marked;
 const crowded=w<720||h<540;
 for(let o of places){
  const d=gap(o,hero),highlight=o===aim;
  const show=o.art.g.visible&&(!o.art.fade||d<o.reach||highlight)&&!editor&&(highlight||o===pointNear||d<(o.type==='item'?1.91:crowded?4.77:7.5));
  o.label.hidden=!show;
  if(!show)continue;
  o.label.classList.toggle('priority',highlight);o.label.classList.toggle('near',o===pointNear);
  o.label.classList.toggle('tiny',!highlight&&o!==pointNear&&(d>4.6||crowded));
  anchor(o.label,o.x,o.h,o.z,clamp(1.16-d*.044,.8,1.06));
 }
 const m=camBuilding.g.position;
 const dx=m.x-hero.x,dz=m.z-hero.z;
 camBuilding.g.visible=!(dx*sin(yaw)+dz*cos(yaw)>0&&abs(dx*cos(yaw)-dz*sin(yaw))<2.7&&lengthOf(dx,dz)<camDist);
 const b=$('#compass');
 b.hidden=!aim||reachable(aim)||!!editor;
 if(!b.hidden){
  const r=Math.atan2(aim.x-hero.x,aim.z-hero.z)-yaw;
  b.innerHTML='<b style="transform:rotate('+(PI-r)+'rad)">↑</b> '+aim.name+'　'+Math.ceil(gap(aim,hero))+' m'
 }
}


let walkRoute=[],walkLimit=0;
function townPath(goal){
 const m=camBuilding.g.position, blockers=[[m.x,m.z,2.72]];
 for(const o of places)if(o!==goal&&o.type!=='item'&&o.art.g.visible)blockers.push([o.x,o.z,o.rad+.428]);
 const clear=(a,b)=>{
  let x=b.x-a.x,z=b.z-a.z,l=max(.0001,x*x+z*z);
  return blockers.every(([u,v,r])=>{
   const t=sat(((u-a.x)*x+(v-a.z)*z)/l);
   return !t||lengthOf(u-a.x-t*x,v-a.z-t*z)>=r
  })
 };
 if(clear(hero,goal))return [];
 const seen=new Set(),q=[{x:hero.x,z:hero.z,length:0}],c=.47;
 while(q.length&&seen.size<3800){
  const n=q.shift(),x=n.x,z=n.z,k=Math.round((x-hero.x)/c)*128+Math.round((z-hero.z)/c);
  if(seen.has(k))continue;
  seen.add(k);
  if(clear(n,goal)||gap(n,goal)<goal.reach-.23){
   let a=n,path=[];
   while(a.parent){path.unshift(a);a=a.parent}
   let origin=hero,line=[];
   while(path.length){
    let i=path.length-1;while(i>0&&!clear(origin,path[i]))i--;
    origin=path[i];line.push(origin);path.splice(0,i+1)
   }
   return line
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   if(!i&&!j||seen.has(k+128*i+j))continue;
   const p={x:x+i*c,z:z+j*c,parent:n,length:n.length+lengthOf(i,j)*c};
   if(lengthOf(p.x,p.z)>12.29||blockers.some(([a,b,r])=>(p.x-a)**2+(p.z-b)**2<r*r))continue;
   p.rank=p.length+gap(p,goal)*1.13;q.push(p)
  }
  q.sort((a,b)=>a.rank-b.rank)
 }
 return []
}
function clearSight(){
 const sx=sin(yaw),sz=cos(yaw),dist=camDist*cos(nowPitch);
 for(let o of places){
  const tall=o.type==='decor'&&['cafe','tree','lodge','light'].includes(o.key)||o.type==='station'&&['market','ward','jetty','bench','post','stars'].includes(o.key);
  if(!tall)continue;
  const dx=o.x-hero.x,dz=o.z-hero.z,u=dx*sx+dz*sz,v=dx*sz-dz*sx;
  const size={tree:1.38,market:1.28,jetty:.72,post:.38,light:.27}[o.key]||o.rad;
  let height=({cafe:2.35,lodge:2,tree:3.7,bench:1.44,market:2.18})[o.key]||2;
  const fade=u>.19&&u<dist+size&&abs(v)<size+.27&&hero.y+.36+Math.tan(nowPitch)*max(0,u-size)<height;
  const a=o.art;
  if(!!a.fade===fade)continue;
  if(!a.layers){
   a.layers=[];a.g.traverse(m=>{
    if(!m.isMesh||!m.material||Array.isArray(m.material))return;
    const orig=m.material,dim=orig.clone();dim.transparent=true;dim.opacity=.071;dim.depthWrite=false;
    a.layers.push([m,orig,dim])
   })
  }
  a.fade=fade;
  for(const [m,orig,dim] of a.layers)m.material=fade?dim:orig
 }
}
