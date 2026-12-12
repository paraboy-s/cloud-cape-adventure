const heroNode=group(scene),lead=makeHero(heroNode,api),heroShade=contact(scene,0,.03,0,.61,.49);
const hero={},keys=new Set(),held=new Set();
let mode='practice',wave=0,elapsed=0,down=0,streak=0,comboWindow=0,record=0,interlude=0,finish=0,paused=false,ended='',planned=0;
let yaw=0,aimYaw=0,orbitPitch=0,zoomRatio=1,stickX=0,stickY=0,requested=0,reqJump=0,reqDash=0,reqBurst=0;
let fighting=false,perfect=0,stepTime=0;
const species=['卷云精灵','疾风精灵','雷云王'];
function slot(kind){
 const node=group(scene);node.visible=false;
 const rig=makeSpirit(node,kind),cue=telegraph();
 const shade=contact(scene,0,.027,0,1);
 const tag=document.createElement('div');tag.className='tag';tag.innerHTML='<span></span><div class="track"><i></i></div>';
 layer.appendChild(tag);tag.hidden=true;
 return {kind,node,rig,cue,shade,tag,label:tag.querySelector('span'),hpFill:tag.querySelector('i'),active:false}
}
const enemies=[slot(0),slot(0),slot(1),slot(1),slot(2)];
function hide(e){e.active=false;e.shade.visible=e.node.visible=e.cue.g.visible=false;e.tag.hidden=true}
function spawn(kind,x,z,dummy=false,wait=0){
 const e=enemies.find(k=>!k.active&&k.kind===kind);
 if(!e)return;
 let hp=dummy?130:[106,81,604][kind];
 Object.assign(e,{x,z,hp,maxHp:hp,active:true,dummy,angle:dummy?-.57:Math.atan2(hero.x-x,hero.z-z),vx:0,vz:0,mode:'seek',dead:0,hit:0,age:dummy?1:0,delay:wait,speed:0,pattern:0,called:false,did:false,reach:0,rad:[.54,.49,.94][kind]});
 e.shade.visible=e.node.visible=true;
 e.tag.hidden=kind===2;e.tag.className=dummy?'tag dummy':'tag';
 e.label.textContent=dummy?'练习云':species[kind];
 e.node.position.set(x,0,z);e.node.rotation.y=e.angle;
 if(!dummy){pulse(x,.067,z,1.41,0xf8cbff);sprayFx(x,.03,z,15,purpleFx,.116,2.3,.63)}
 return e
}
function release(){jumpHeld=padBoost=false;keys.clear();held.clear();lookId=stickId=null;stickX=stickY=reqDash=reqJump=reqBurst=reqSkill=requested=0;$('#joy i').style.transform='none';root.querySelectorAll('.down').forEach(x=>x.classList.remove('down'))}
function rollStart(){
 let p=hero;if(p.dashCd>.001||p.roll>0||p.burst>0)return;
 reqDash=0;p.roll=.375;p.dashCd=.91;p.swing=0;p.grace=.395;
 p.dashA=p.moving?p.moveA:p.angle;p.angle=p.dashA;perfect=0;p.stun=0;
 fire('roll');pulse(p.x,.05,p.z,.95,0x93ffff,.26)
}
function begin(training){
 release();resetFx();enemies.forEach(hide);clearStorm();clearFeathers();
 hero.skillCd=0;
 Object.assign(hero,{x:training?-.55:0,z:training?1.42:2.69,y:0,angle:training?.19:PI,hp:maxLife(),gliding:false,power:training?100:44,vx:0,vz:0,vy:0,gait:0,pace:0,combo:-1,chain:0,dashCd:0,roll:0,swing:0,burst:0,grace:0,hit:0,stun:0,fx:0,fz:0,moving:false,moveA:0});
 mode=training?'practice':'fight';fighting=!training;
 elapsed=down=streak=comboWindow=record=interlude=finish=wave=stepTime=perfect=0;paused=false;ended='';
 $('#overlay').hidden=true;$('#fight').hidden=!training;
 aimYaw=yaw=0;orbitPitch=0;zoomRatio=1;
 if(training){spawn(0,2.23,-.12,true);sound.music(0)}
 else nextWave();
 sound.pause(false)
}
function nextWave(){
 wave++;enemies.forEach(hide);interlude=0;
 if(wave>1){let gain=min(maxLife()-hero.hp,18);hero.hp+=gain;hero.power=min(100,hero.power+18);if(gain)badge('+'+gain,hero.x,1.58,hero.z,'good')}
 function at(kind,a,dist,delay){
  const toward=lengthOf(hero.x,hero.z)>2?Math.atan2(-hero.x,-hero.z):yaw+PI;
  let dx=hero.x+sin(toward+a)*dist,dz=hero.z+cos(toward+a)*dist,r=min(1,8/max(.001,lengthOf(dx,dz)));
  spawn(kind,dx*r,dz*r,false,delay)
 }
 if(wave===1){at(0,.47,4.84,.88);at(0,-.57,5.64,1.62);tell('第一波　靠近后按住星击，连续挥杖',2.74)}
 if(wave===2){at(1,.76,5.36,1.18);at(1,-.76,6.1,2.2);at(0,0,6.77,1.61);tell('第二波　闪开红色冲刺路线',2.43)}
 if(wave===3){at(2,0,5.6,1.53);tell('雷云王降临　跳起躲开震波',2.64)}
 planned=enemies.filter(e=>e.active).length;
 fire('spawn');sound.music(wave===3?2:1)
}
function confine(p,r=walkR){
 const f=r/max(r,lengthOf(p.x,p.z));p.x*=f;p.z*=f
}
function towardPlayer(e){return Math.atan2(hero.x-e.x,hero.z-e.z)}
function nearest(){
 let best=null,d=1e4;for(const e of enemies){if(e.active&&!e.dead&&e.hp>0&&gap(hero,e)<d){best=e;d=gap(hero,e)}}return best
}
function hurt(e,n){
 const p=hero;if(finish||e.dead)return;
 if(p.grace>0||p.roll>0){
  if(p.roll>0&&!perfect){
   perfect=1;slow=.28;p.power=min(100,p.power+22);p.dashCd=min(.32,p.dashCd);
   badge('完美闪避',p.x,1.94,p.z,'good');fire('collect');sprayFx(p.x,.69,p.z,22,blueFx,.093,3.32,.46)
  }
  return
 }
 if(p.y>.65&&e.kind!==2)return;
 p.hp=max(0,p.hp-n);p.hit=1;p.stun=.18;p.grace=1.03;
 p.swing=0;p.chain=0;streak=comboWindow=0;
 let a=towardPlayer(e);p.fx=sin(a)*7.6;p.fz=cos(a)*7.6;glare=1;shake=.124;stop=.063;
 badge('−'+n,p.x,1.53+p.y,p.z,'ouch');fire('hurt');sprayFx(p.x,.77+p.y,p.z,18,[0xff5346,0xff9242,0xfff5b1],.083,2.37);
 if(!p.hp){finish=.001;ended='lose';fire('lose')}
}
function hitEnemy(e,n,heavy,star=false,feather=false,flank=0){
 if(!e.active||e.dead||finish)return;
 const p=hero,a=towardPlayer(e)+PI;
 n=Math.round(n*(1+book.level.star*.2));e.hp=max(0,e.hp-n);e.hit=1;
 let speed=feather?.47:e.kind===2?.57:heavy?5.52:1.9;
 if(e.mode==='wind'||e.mode==='attack')speed*=.08;
 e.vx=sin(a)*speed;e.vz=cos(a)*speed;
 if(star&&e.kind!==2){e.mode='seek';e.delay=.85}
 if(!star)p.power=min(100,p.power+(feather?4:heavy?16:10));
 streak++;comboWindow=2.14;record=max(streak,record);
 shake=max(shake,feather?.025:heavy?.112:.056);stop=max(stop,feather?.013:heavy?.069:.039);
 badge(String(n),e.x+flank*.53*cos(yaw),e.kind===2?1.99:1.33,e.z-flank*.53*sin(yaw),feather?'frost':heavy?'crit':'');
 fire(feather?'chime':'hit',heavy?2:p.combo);
 sprayFx(e.x,.91,e.z,heavy?28:17,feather||p.combo===1?blueFx:silver,heavy?.139:.096,heavy?4.52:3.18);
 if(!e.hp){
  if(e.kind===2)clearStorm();
  e.dead=.001;e.mode='gone';down++;
  pulse(e.x,.08,e.z,1.36,0x8ffbff);sprayFx(e.x,1.08,e.z,33,purpleFx,.16,3.98,.77);fire('collect');
  p.power=min(100,p.power+8)
 }
}
function swingStart(star=false){
 const p=hero,enemy=nearest();
 p.combo=star?2:(p.chain>0?(p.combo+1)%3:0);
 p.len=star?.79:[.41,.419,.57][p.combo];
 p.swing=p.len;p.chain=p.len+.44;p.did=false;p.arc=false;p.burst=star?p.len:0;
 if(enemy&&gap(p,enemy)<5.48)p.angle=towardPlayer(enemy)+PI;
 else if(p.moving)p.angle=p.moveA;
 p.surge=enemy?clamp(gap(p,enemy)-1.32,0,star?.04:gap(p,enemy)>3.6?.12:.64):.225;
 requested=0;
 if(star){reqBurst=0;p.power=0;p.grace=.94;fire('burst');pulse(p.x,.12,p.z,3.77,0xf9eca1,.57)}
 else fire('swing',p.combo)
}
function strike(){
 const p=hero,star=p.burst>0,big=p.combo===2;
 if(star){
  const c=[0xfffcdd,0xffec58,0xffc22c,0xb5fcff];
  for(let i=0;i<27;i++){
   const a=i*TAU/27,r=range(2,5.13);sprayFx(p.x+r*cos(a),.098,p.z+r*sin(a),6,c,.15,3.36,.834)
  }
  pulse(p.x,.1,p.z,5.96,0xfff4a0,.49);
  pulse(p.x,.26,p.z,5.35,0xffda24,.48);pulse(p.x,.04,p.z,5.69,0xb3feff,.66);
  shake=.162;slow=.21
 }
 for(let e of enemies){
  if(!e.active||e.dead)continue;
  let d=gap(e,p),cosA=cos(towardPlayer(e)+PI-p.angle);
  if(d<(star?5.77:big?2.49:1.91)+e.rad&&(big||cosA>-.09||d<1.1)){
   hitEnemy(e,star?88:[18,22,32][p.combo],big,star)
  }
 }
}
function playerTick(dt){
 let p=hero;
 const key=s=>+keys.has(s);
 let dx=key('KeyD')+key('ArrowRight')-key('KeyA')-key('ArrowLeft')+stickX;
 let dz=key('KeyS')+key('ArrowDown')-key('KeyW')-key('ArrowUp')+stickY;
 if(isTown()&&walkTo){dx=sin(p.moveA-yaw);dz=cos(p.moveA-yaw)}
 let move=min(1,lengthOf(dx,dz));p.moving=move>.063;
 if(p.moving)p.moveA=yaw+Math.atan2(dx,dz);
 const running=keys.has('ShiftLeft')||keys.has('ShiftRight')||lengthOf(stickX,stickY)>.84;
 let effective=(running||walkTo||p.gliding?6.22:3.55)*(1+.12*book.level.boots);
 for(let id of ['hit','stun','chain','dashCd','skillCd','grace'])p[id]=max(0,p[id]-dt*(id==='hit'?3.55:1));
 if(reqDash>0)rollStart();
 if(p.stun<=0&&p.roll<=0){
  if(reqSkill>0&&p.skillCd<=0)castFeathers();
  if(reqJump>0&&p.y===0){p.vy=7.91;reqJump=0;fire('jump');sprayFx(p.x,.05,p.z,7,mist,.046,1.16)}
  if(reqBurst>0&&p.power>=100&&p.burst<=0)swingStart(true);
  else if(p.swing<=0&&(held.size||requested>0))swingStart(false)
 }
 requested-=dt;reqJump-=dt;reqDash-=dt;reqBurst-=dt;reqSkill-=dt;
 let speed=p.stun>0||p.roll>0?0:move*effective*(p.swing>0?.28:1);
 if(p.moving&&p.roll<=0&&p.swing<=0)p.angle=rotate(p.angle,p.moveA,21,dt);
 let a=p.moveA;
 p.vx=damp(p.vx,speed*sin(a),17,dt);p.vz=damp(p.vz,speed*cos(a),17,dt);
 let forward=0;
 if(p.swing>0){
   p.swing=max(0,p.swing-dt);p.burst=max(0,p.burst-dt);
   let f=1-p.swing/p.len;
   if(f>.145&&f<.53)forward=p.surge/(p.len*.385);
   if(f>=.213&&!p.arc){sweep(p.combo,p.angle,p.burst>0);p.arc=true}
   if(f>=.426&&!p.did){strike();p.did=true}
 }
 if(p.roll>0){
   let progress=1-p.roll/.375;
   p.roll=max(0,p.roll-dt);forward=2.31+9.1*sin(progress*PI);
   if(rand()<.53)sprayFx(p.x,.17,p.z,2,blueFx,.059,1.51,.28)
 }
 p.x+=(p.vx+p.fx+sin(p.angle)*forward)*dt;p.z+=(p.vz+p.fz+cos(p.angle)*forward)*dt;
 p.fx*=Math.exp(-8*dt);p.fz*=Math.exp(-8*dt);
 confine(p,isTown()?12.38:walkR);
 p.pace=lengthOf(p.vx,p.vz);
 if(p.y>0||p.vy>0){
  p.vy-=20.4*dt;
  p.gliding=!!(book.level.sail&&p.vy<0&&jumpHeld&&p.y>.03&&!p.roll&&!p.swing);
  if(p.gliding)p.vy=max(-1.34,p.vy);
  p.y+=p.vy*dt;
  if(p.y<=0){p.y=p.vy=0;p.gliding=false;fire('land');sprayFx(p.x,.03,p.z,12,mist,.058,1.8);pulse(p.x,.035,p.z,.68,0xffffdd,.205)}
 } else if(p.roll<=0&&p.pace>.12){
   p.gait+=p.pace*dt;stepTime+=p.pace*dt;
   if(stepTime>.78){stepTime%=.78;fire('step',running?1:0);sprayFx(p.x,.045,p.z,running?3:1,mist,.042,1.08,.28)}
 }
 if(comboWindow>0){comboWindow-=dt;if(comboWindow<=0)streak=0}
}
const hotspots=Array.from({length:3},()=>{
 const g=group(scene);
 const shade=flatShape(g,groundCircle,0xff2777,.28,.05);
 const edge=flatShape(g,groundRing,0xff4a69,.99,.055);
 const sweep=flatShape(g,groundRing,0xffffcb,.91,.062);
 const flash=group(g);
 const boltMat=new T.MeshBasicMaterial({color:0xfffcfc});
 const haloMat=new T.MeshBasicMaterial({color:0xa35bff,blending:T.AdditiveBlending,transparent:true,opacity:.63,depthWrite:false});
 let last=[0,0,0];
 for(let i=1;i<9;i++){
   const point=[range(-.19,.19),i*.84,range(-.18,.18)];
   pole(flash,last,point,.043,boltMat,.033,5);
   pole(flash,last,point,.126,haloMat,.107,5);last=point
 }
 flash.children.forEach(m=>{m.castShadow=m.receiveShadow=false});
 glow(flash,0,.51,0,0xffb4ff,2.98,.82);
 return {g,edge,shade,sweep,flash}
});
function clearStorm(){hotspots.forEach(o=>o.g.visible=false)}
function callStorm(e){
 e.mode='storm';e.did=false;e.duration=e.delay=e.called?1.24:1.48;e.speed=0;
 fire('cue');tell('落雷来了，翻滚离开红圈！',1.16);
 const a=towardPlayer(e);
 hotspots.forEach(({g,edge,shade,sweep,flash},i)=>{
   const k=[0,-1,1][i]*3.27;
   g.visible=i===0||e.called;
   g.position.set(hero.x+k*cos(a),0,hero.z-k*sin(a));
   g.scale.setScalar(i?1.43:1.94);
   edge.visible=shade.visible=sweep.visible=true;
   flash.visible=false;sweep.scale.setScalar(.01)
 })
}
function updateStorm(e){
 const prog=sat(1-e.delay/e.duration);
 for(let o of hotspots){
   if(!o.g.visible)continue;
   o.sweep.scale.setScalar(min(1,prog/.79));
   o.shade.material.opacity=.33+.254*prog;
   o.flash.visible=prog>=.79;
   o.flash.scale.x=.79+sin(prog*90)*.24;
   o.flash.scale.y=1.71*sat((1-prog)*9);
   if(prog>=.79&&!e.did){
     const m=o.g.position;
     if(gap(m,hero)<o.g.scale.x)hurt(e,29);
     sprayFx(m.x,.11,m.z,27,purpleFx,.132,3.22,.67);pulse(m.x,.08,m.z,2.32,0xfdaaff)
   }
 }
 if(prog>=.79&&!e.did){fire('slam',2);e.did=true;shake=.146}
 if(e.delay<=0){clearStorm();e.mode='rest';e.delay=.57}
}
function windUp(e){
 const fast=e.kind===1,king=e.kind===2;
 if(king&&e.pattern++%2===1){callStorm(e);return}
 e.mode='wind';e.duration=e.delay=fast?.74:king?(e.called?.87:1.13):.82;
 e.reach=king?3.71:fast?.91:1.83;
 e.angle=towardPlayer(e);e.dash=gap(hero,e)+1.48;e.speed=0;e.did=false;
 fire('cue',e.kind)
}
function foeTick(e,dt){
 if(!e.active)return;
 if(e.dead){
  e.dead+=dt*1.96;if(e.dead>=1){hide(e);if(e.dummy)interlude=1.14}
  return
 }
 let p=hero,king=e.kind===2,fast=e.kind===1;
 e.age+=dt;e.delay-=dt;e.hit=max(0,e.hit-5.23*dt);
 e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=Math.exp(-7.9*dt);e.vz*=Math.exp(-7.9*dt);
 if(e.dummy){confine(e,7.7);e.angle=rotate(e.angle,towardPlayer(e),2.11,dt);return}
 if(king&&!e.called&&e.hp<=e.maxHp*.5){
  e.called=true;tell('雷云王召唤了两只疾风精灵',2);
  for(const side of [-1,1])spawn(1,side*5.85,-3.91,false,side>0?2.25:1.46);fire('spawn')
 }
 if(e.age<.49)return;
 let d=gap(e,p);
 if(e.mode==='seek'){
  e.angle=rotate(e.angle,towardPlayer(e),9.7,dt);
  const trigger=fast?4.95:king?(e.pattern%2===1?20:2.76):1.42;
  if(d<trigger&&e.delay<=0)windUp(e);
  else{
    const v=(king?e.called?2.68:2.13:fast?2.75:1.85)*sat((d-(fast?2.31:king?1.67:.996))*1.71);
    e.speed=v/2.75;e.x+=sin(e.angle)*v*dt;e.z+=cos(e.angle)*v*dt
  }
 }else if(e.mode==='storm'){
   e.angle=rotate(e.angle,towardPlayer(e),6,dt);
   updateStorm(e);
 }else if(e.mode==='wind'){
   if(!fast)e.angle=rotate(e.angle,towardPlayer(e),5,dt);
   if(e.delay<=0){e.mode='attack';e.delay=e.duration=fast?.43:king?.52:.38;e.startX=e.x;e.startZ=e.z}
 }else if(e.mode==='attack'){
  let f=sat(1-e.delay/e.duration);
  if(fast){
   let dist=e.dash*soft(f);
   e.x=e.startX+sin(e.angle)*dist;e.z=e.startZ+cos(e.angle)*dist;
   if(!e.did&&gap(e,p)<.94){hurt(e,12);e.did=true}
   if(rand()<.51)sprayFx(e.x,.38,e.z,2,blueFx,.08,1.63,.26)
  }else if(f>=.47&&!e.did){
    e.did=true;fire('slam',e.kind);
    if(king){
     shake=.187;pulse(e.x,.1,e.z,e.reach,0xff7342,.3);pulse(e.x,.049,e.z,e.reach+.19,0xffd5a8,.37);
     for(let i=0;i<21;i++){let a=i*TAU/21;sprayFx(e.x+sin(a)*2.93,.1,e.z+cos(a)*2.93,3,purpleFx,.14,3.16,.43)}
     if(d<e.reach&&p.y<.64)hurt(e,28)
    }else{
     pulse(e.x,.09,e.z,e.reach,0xffb369,.24);
     if(d<e.reach)hurt(e,14)
    }
  }
  if(e.delay<=0){e.mode='rest';e.delay=king?.86:fast?.98:.74}
 }else if(e.delay<=0){e.delay=fast?.71:king?.64:.49;e.mode='seek'}
 confine(e,king?9.04:walkR)
}
function separate(){
 const live=enemies.filter(e=>e.active&&!e.dead);
 for(let i=0;i<live.length;i++){
   let e=live[i];
   if(e.mode==='attack'&&e.kind===1)continue;
   for(let j=-1;j<i;j++){
    const q=j<0?hero:live[j];
    if(q===hero&&(q.roll>0||q.y>.88))continue;
    const d=gap(e,q),limit=e.rad+(q===hero?.37:q.rad)+.043;
    if(d>limit)continue;
    const a=Math.atan2(e.x-q.x,e.z-q.z),k=e.mode==='wind'||e.kind===2?.14:.63;
    e.x+=sin(a)*(limit-d)*k;e.z+=cos(a)*(limit-d)*k;
    q.x-=sin(a)*(limit-d)*(1-k);q.z-=cos(a)*(limit-d)*(1-k);
    confine(q)
   }
   confine(e)
 }
}
function advance(dt){
 tm+=dt;
 if(isTown()){
  book.clock+=dt;navigateTick(dt);if(paused)return;
  playerTick(dt);resolveTown();advanceFeathers(dt);
  if(book.clock-lastSave>5){lastSave=book.clock;saveGame()}
  return
 }
 if(finish){
   finish+=dt;if(finish>1.52)panel(ended);return
 }
 if(fighting)elapsed+=dt;
 playerTick(dt);
 advanceFeathers(dt);
 for(let e of enemies)foeTick(e,dt);
 separate();
 if(interlude>0){
   interlude-=dt;
   if(interlude<=0){if(fighting){nextWave()}else spawn(0,2.2,-.2,true)}
 }else if(fighting&&!finish&&enemies.every(e=>!e.active)){
  if(wave===3){
   ended='win';earnReward();finish=.001;fire('win');hero.angle=yaw;
   for(let i=0;i<7;i++)sprayFx(hero.x+range(-3,3),.21,hero.z+range(-3,3),28,[0xffca29,0xf97850,0x5efffb,0xffffff],.104,5.67,1.35)
  }else {tell('风暴暂歇　恢复体力与星能',1.69);interlude=2.38;fire('clear')}
 }
}
function updateActors(dt){
 const p=hero;
 heroNode.position.set(p.x,p.y,p.z);heroNode.rotation.y=p.angle;
 lead.update(tm,dt,{speed:min(1,p.pace/4.48),gait:p.gait,vy:p.vy,air:p.y>0,attack:p.swing>0?1-p.swing/p.len:-1,combo:max(0,p.combo),dodge:p.roll>0?1-p.roll/.375:-1,hit:p.hit,ko:ended==='lose'?min(1,finish*1.64):0,win:ended==='win'?min(1,finish):0});
 heroShade.position.set(p.x,.027,p.z);heroShade.scale.set(1.32-p.y*.211,1.045-p.y*.192,1);
 for(let e of enemies){
  if(!e.active)continue;
  e.node.position.set(e.x,0,e.z);e.node.rotation.y=e.angle;
  e.node.scale.setScalar(max(.001,soft(e.age/.38)));
   e.rig.update(tm,dt,{speed:e.speed,wind:e.mode==='wind'||e.mode==='storm'?sat(1-e.delay/e.duration):0,attack:e.mode==='attack'?sat(1-e.delay/e.duration):-1,hit:e.hit,dead:sat(e.dead)});
  e.shade.position.set(e.x,.025,e.z);const d=e.rad*(1-e.dead);
  e.shade.scale.set(d*2.61,d*1.91,1);
  e.cue.update(e)
 }
}
