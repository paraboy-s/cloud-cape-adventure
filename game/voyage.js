const pivot=V(),camAim=V(),ray=V();
let nowPitch=.27,camDist=8.6,autoLight=-1,started=false,soundOn=true,stickId=null,lookId=null,lookX=0,lookY=0,prev=0,frames=0,msSum=0,renderScale=1,scaleLimit=1,frameId=0,online=true;
function layout(){
 w=stage.clientWidth;h=stage.clientHeight;
 cam.aspect=w/max(h,1);cam.fov=clamp(43+max(0,1.17-cam.aspect)*19,42,63);cam.updateProjectionMatrix();
 skyMat.uniforms.aspect.value=cam.aspect;
 scaleLimit=min(2,Math.max(1.07,devicePixelRatio||1),sqrt(2240000/(w*h)));
 renderScale=scaleLimit;renderer.setPixelRatio(renderScale);renderer.setSize(w,h,false);
 if(paused)paint(0)
}
function updateCam(dt,first=false){
 const ahead=nearest(),inFight=fighting&&!finish,dyaw=+keys.has('KeyC')-keys.has('KeyZ');
 aimYaw+=dyaw*dt*2.17;
 yaw=first?aimYaw:rotate(yaw,aimYaw,18,dt);
 const tight=cam.aspect<.96;
 let pitchGoal=clamp((inFight?.59:isTown()?.228:.227)+orbitPitch,.104,1.28);
 let wantDist=(inFight?11.8:isTown()?9.16:8.49)*zoomRatio;
 if(tight)wantDist*=min(inFight?1.53:1.29,1+.77*(1-cam.aspect));
 nowPitch=first?pitchGoal:damp(nowPitch,pitchGoal,5.7,dt);
 camDist=first?wantDist:damp(camDist,wantDist,5.9,dt);
 let p=hero;
 camAim.set(p.x,p.y*.24+(inFight?.78:1.03),p.z);
 if(inFight&&ahead){
  let k=min(.32,1.4/max(.1,gap(p,ahead)));camAim.x+=(ahead.x-p.x)*k;camAim.z+=(ahead.z-p.z)*k
 }else if(!finish&&ahead&&!fighting){
  let k=tight?.32:.178;
  camAim.x+=clamp((ahead.x-p.x)*k,-1.03,1.03);camAim.z+=clamp((ahead.z-p.z)*k,-.6,.6)
 }
 if(first)pivot.copy(camAim);
 else pivot.lerp(camAim,1-Math.exp(-10*dt));
 const distance=camDist*(1-.093*slow);
 cam.position.set(sin(yaw)*cos(nowPitch),sin(nowPitch),cos(yaw)*cos(nowPitch)).multiplyScalar(distance).add(pivot);
 cam.position.x+=range(-shake,shake)*.71;cam.position.y+=range(-shake,shake)*.68;
 cam.lookAt(pivot);cam.updateMatrixWorld();
 skyMat.uniforms.pan.value=yaw*.156+hero.x*.006;
 skyMat.uniforms.pitch.value=clamp((nowPitch-.227)*.54-.027,-.164,.394);
 for(let [tree,x,z] of blockers){
   const dx=x*focusLand.scale.x-pivot.x,dz=z*focusLand.scale.z-pivot.z;
   const u=dx*sin(yaw)+dz*cos(yaw),v=dx*cos(yaw)-dz*sin(yaw);
   tree.visible=!(u>0&&u<distance+1.24&&abs(v)<2.56+.152*u)
 }
}
function paint(dt,first=false){
 let phase=autoLight===-1?max(0,wave-1):autoLight;
 const a=first?1:1-Math.exp(-dt*1.68);
 const time=book.clock%240,auto=autoLight<0&&(isTown()||onRoute());
 nite=blend(nite,auto?soft((time-161)/20)*soft((237-time)/17):+(phase===2),a);
 dusk=blend(dusk,auto?soft((time-125)/26)*soft((177-time)/17)+.51*soft((time-220)/17)*soft((240-time)/6):+(phase===1),a);
 if(onRoute()){period.value=tm;nightUI.value=nite;sunsetUI.value=dusk;skyTrip.render();flightHud();return}
 if(isTown())updateTown(dt);
 wings.visible=hero.gliding;wings.rotation.x=.35+.12*sin(tm*6);
 environ();updateActors(dt);updateCam(dt,first);
 if(isTown())clearSight();renderer.clear();renderer.render(skyScene,skyCam);renderer.render(scene,cam);hud()
}
function hud(){
 const p=hero;
 $('#hpNum').textContent=p.hp+' / '+maxLife();$('#health').style.width=100*p.hp/maxLife()+'%';$('#energy').style.width=p.power+'%';
 $('#danger').style.opacity=glare*.78;
 $('#roll small').hidden=p.dashCd<=0;$('#roll small').textContent=p.dashCd.toFixed(1);
 $('#skill small').hidden=p.skillCd<=0;$('#skill small').textContent=(Math.ceil(p.skillCd*10)/10).toFixed(1);
 $('#burst').classList.toggle('ready',p.power>=100);$('#burst').classList.toggle('charging',p.power<100);
 $('#burst small').hidden=p.power>=100;$('#burst small').textContent=p.power+'%';
 $('#chain').style.opacity=streak>=2?1:0;$('#chain b').textContent=streak;
 $('#mission').textContent=!fighting?'灯塔草场':wave===3?'雷云王':'守护灯塔';
 let king=enemies[4];$('#boss').hidden=wave!==3||!king.active;
 if(king.active)$('#bossHp').style.width=(100*king.hp/king.maxHp)+'%';
 $('#count').textContent=!fighting?'自由练习':'第 '+wave+' / 3 波';
 $('#heal span').textContent='× '+book.inv.tea;
 $('#doWhat').textContent='开始挑战';
 if(isTown())townHud();
 for(let e of enemies){
   if(!e.active||e.kind===2)continue;
   e.tag.hidden=!!e.dead||e.age<.24;
   e.tag.classList.toggle('angry',e.mode==='wind');
   e.hpFill.style.width=100*e.hp/e.maxHp+'%';
   if(!e.dummy)e.label.textContent=e.mode==='wind'?'！'+(e.kind===1?'冲刺':'重击'):species[e.kind];
   anchor(e.tag,e.x,1.44+.054*sin(3*tm),e.z,clamp((camDist+1)/cam.position.distanceTo(e.node.position),.81,1.12))
 }
 for(let q of pops)anchor(q.tag,q.x+q.drift*q.age,q.y+1.26*sqrt(q.age),q.z,1+.26*sin(min(1,q.age*4)*PI));
}
function panel(reason){
 if(paused||(ended&&reason==='pause'))return;paused=true;leaveLook();release();layer.hidden=true;sound.pause(true);$('#overlay').hidden=false;
 let win=reason==='win',lost=reason==='lose',result=win||lost;
 $('#help').hidden=result||onRoute();
 $('#result').textContent=win?'灯塔守住了！':lost?'风暴还未散去':'冒险暂停';
 $('#desc').textContent=result?'净化 '+down+' 只精灵　最高 '+record+' 连击　用时 '+elapsed.toFixed(1)+' 秒':fighting?'守护灯塔 · 第 '+wave+' 波':'灯塔草场 · 自由练习';
 $('#hint').textContent=win?'乌云散去，灯塔的光又能指引归航的船了。':lost?'红圈快蓄满时翻滚，或在雷云王砸地时跳起。':matchMedia('(pointer:coarse)').matches?'左侧摇杆移动，拉满奔跑。滑动画面转动镜头，按住星击连续攻击。':'靠近精灵会自动瞄准。闪避可打断挥杖，命中和完美闪避都能积攒星能。';
 $('#resume').hidden=result;$('#again').textContent=fighting?'重新挑战':'开始挑战';
 $('#again').classList.toggle('gold',result);$('#return').hidden=!fighting;
 if(isTown()||onRoute()){
  $('#desc').textContent=onRoute()?'飞往 '+ports[journeyEnd].name:here().name+' · 第 '+dayNo()+' 天';
  $('#hint').textContent=onRoute()?'W / S 控制升降，A / D 控制左右，空格加速。穿过金环，避开雷云。':'走近后按 F 互动，也可以按住 Alt 点击头顶标记。';
  $('#again').hidden=true
 }else $('#again').hidden=false;
 $('#return').hidden=isTown()||onRoute();
 if(win)$('#hint').textContent='获得 90 枚金币和 2 块晶矿。'+(book.at===6?'回到岛上找霆霆交信吧！':'可在工坊强化装备。');
 $('#resume').textContent='继续';$('#hud').style.visibility='hidden'
}
function resume(){
 if(!paused||ended)return;
 layer.hidden=false;paused=false;$('#overlay').hidden=true;$('#hud').style.visibility='';prev=0;sound.pause(false);queueFrame()
 if(!lastTouch)enterLook()
}
function restart(practice){
 hidePage();walkTo=null;$('#hud').style.visibility='';begin(practice);toggleTown(false);prev=0;paint(0,true);queueFrame()
 if(!lastTouch)enterLook()
}
function press(name,on=true,from='button'){
 if(name==='jump')jumpHeld=on;
 if(name==='attack'){if(on){held.add(from);requested=.25}else held.delete(from)}
 let id=byId(name);
 if(id)id.classList.toggle('down',name==='attack'?held.size>0:on);
 if(!on)return;
 if(name==='jump')reqJump=.13;
 if(name==='roll')reqDash=.19;
 if(name==='skill'&&hero.skillCd<=0)reqSkill=.44;
 if(name==='burst'){
  if(hero.power<100){tell('星能 '+hero.power+'%　命中或完美闪避可充能',1.2);return}
  reqBurst=.38
 }
}
function audioInit(){if(!started){started=true;sound.enable(soundOn);sound.music(wave===3?2:+fighting)}}
function toggleAudio(){
 soundOn=!soundOn;started=true;sound.enable(soundOn);$('#audio').setAttribute('aria-pressed',String(soundOn));if(soundOn)fire('ui')
}
function lightingSwitch(){
 autoLight=(autoLight+2)%4-1;
 tell([(isTown()||onRoute())?'自动昼夜':'随波次变化','晴昼','黄昏','星夜'][autoLight+1],1);fire('ui')
}
function goFull(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else root.requestFullscreen().catch(()=>tell('当前窗口不支持全屏'))
}
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=goFull;
$('#audio').onclick=toggleAudio;$('#time').onclick=lightingSwitch;
$('#again').onclick=()=>restart(false);$('#return').onclick=()=>{enterTown();enterLook()};
$('#pause').onclick=()=>panel('pause');$('#resume').onclick=resume;
$('#start').onclick=interactNear;
// Alt releases the native pointer. An explicit lock exit can be resumed on keyup.
let altHeld=false,lookWanted=false,lockPending=false,wasLocked=false,exitingLock=false,softLook=false;
let lastTouch=matchMedia('(pointer:coarse)').matches;
const locked=()=>document.pointerLockElement===canvas;
function mouseStatus(){
 root.dataset.mouse=altHeld&&!paused?'cursor':lookWanted&&!paused&&(locked()||softLook)?'aim':'free';
 $('#altHint').textContent=altHeld?'松开恢复镜头':'按住显示光标'
}
function unlockView(){
 if(locked()&&!exitingLock){exitingLock=true;document.exitPointerLock()}
 mouseStatus()
}
function leaveLook(){
 lookWanted=softLook=altHeld=false;unlockView()
}
function lockFailed(){
 if(!lockPending)return;
 lockPending=false;
 if(lookWanted&&!altHeld&&!paused&&!ended){
  softLook=true;
  tell('当前窗口限制鼠标锁定，可用 Z / C 辅助转向',2.3)
 }
 mouseStatus()
}
function enterLook(){
 if(paused||ended||lastTouch||onRoute())return;
 lookWanted=true;
 if(lockPending||exitingLock||altHeld||locked()){mouseStatus();return}
 lockPending=true;
 try{canvas.requestPointerLock()?.catch(lockFailed)}catch{lockFailed()}
}
document.addEventListener('pointerlockerror',lockFailed);
document.addEventListener('pointerlockchange',()=>{
 const previous=wasLocked;wasLocked=locked();lockPending=false;
 if(wasLocked){
  softLook=false;
  if(!lookWanted||altHeld||paused||ended)unlockView()
 }else if(exitingLock){
  exitingLock=false;
  if(lookWanted&&!altHeld)enterLook()
 }else if(previous&&lookWanted&&!altHeld&&!paused&&!ended){
  // Browser escape gestures can release the pointer before the key reaches us.
  panel('pause')
 }
 mouseStatus()
});
function cursorMode(on){
 if(on===altHeld)return;
 altHeld=on;
 if(on){
  aimYaw=yaw;
  press('attack',false,'left');press('roll',false,'right');
  requested=reqDash=0;unlockView()
 }else if(lookWanted&&!paused&&!ended){
  document.activeElement?.blur?.();enterLook()
 }
 mouseStatus()
}
mouseStatus();
const actions={KeyJ:'attack',KeyK:'roll',KeyL:'burst',KeyQ:'burst',KeyE:'skill',Space:'jump'};
window.addEventListener('keydown',e=>{
 const k=e.code;
 if(!$('#folio').hidden){folioKey(e);return}
 if((k==='AltLeft'||k==='AltRight'||e.key==='Alt')&&!e.ctrlKey&&!e.metaKey){
  e.preventDefault();if(!e.repeat&&!paused&&!ended)cursorMode(true);return
 }
 if(e.metaKey||e.ctrlKey||e.altKey||altHeld)return;
 if(e.target.matches('button')&&e.code==='Enter'&&!ended)return;
 if(actions[k]||k.startsWith('Arrow')||k==='KeyF'||k==='Tab')e.preventDefault();
 if(e.repeat)return;
 audioInit();
 if(k==='Escape'||k==='KeyP'){
  if(paused)resume();else if(!ended)panel('pause');return
 }
 if(paused||ended){if(k==='Enter'&&paused&&ended)restart(false);return}
 if(k==='KeyF'&&!fighting&&!onRoute()){interactNear();return}
 if(isTown()&&pageKeys[k]){e.preventDefault();openPage(pageKeys[k]);return}
 if(k==='KeyH'&&fighting){drinkTea();return}
 if(!lookWanted&&!lastTouch&&(actions[k]||['KeyW','KeyA','KeyS','KeyD'].includes(k)))enterLook();
 if(k==='KeyM')toggleAudio();if(k==='KeyT')lightingSwitch();
 keys.add(k);if(!onRoute()&&actions[k])press(actions[k],true,k)
});
window.addEventListener('keyup',e=>{
 if(e.code==='AltLeft'||e.code==='AltRight'||e.key==='Alt'){
  e.preventDefault();if(!e.altKey)cursorMode(false);return
 }
 keys.delete(e.code);if(actions[e.code])press(actions[e.code],false,e.code)
});
window.addEventListener('pointerdown',e=>{
 lastTouch=e.pointerType!=='mouse';
 if(lastTouch&&lookWanted)leaveLook();
 if(!e.target.closest('#audio'))audioInit()
},{capture:true});
for(let b of root.querySelectorAll('#actions button')){
 b.addEventListener('pointerdown',e=>{if(paused||ended||e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(b.id,true,e.pointerId)});
 for(let k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>press(b.id,false,e.pointerId));
 b.addEventListener('click',e=>{if(e.detail===0){press(b.id,true);press(b.id,false)}})
}
root.addEventListener('contextmenu',e=>e.preventDefault());
// Mouse chords send a single pointerdown but separate mousedown events per button.
root.addEventListener('mousedown',e=>{
 if(paused||ended||onRoute()||altHeld||e.altKey||e.button===1||e.button>2||e.target!==canvas&&!(e.button===2&&e.target.closest('#actions')))return;
 e.preventDefault();
 if(!lookWanted||softLook)enterLook();
 if(e.button===0)press('attack',true,'left');
 if(e.button===2)press('roll',true,'right');
});
window.addEventListener('mouseup',e=>{
 if(e.button===0)press('attack',false,'left');
 if(e.button===2)press('roll',false,'right');
});
canvas.addEventListener('auxclick',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(ended||paused||e.pointerType==='mouse')return;
 e.preventDefault();
 canvas.setPointerCapture(e.pointerId);
 lookX=e.clientX;lookY=e.clientY;lookId=e.pointerId
});
document.addEventListener('mousemove',e=>{
 if(paused||ended||altHeld||e.altKey||!lookWanted||(!locked()&&!softLook))return;
 if(held.has('left')&&!(e.buttons&1))press('attack',false,'left');
 aimYaw-=clamp(e.movementX,-350,350)*.0046;
 orbitPitch=clamp(orbitPitch+clamp(e.movementY,-260,260)*.0035,-.21,.66)
});
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'||lookId!==e.pointerId)return;
 if(paused||ended)return;
 aimYaw-=(e.clientX-lookX)*.0072;orbitPitch=clamp(orbitPitch+(e.clientY-lookY)*.0042,-.21,.66);lookX=e.clientX;lookY=e.clientY
});
for(let k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{
 if(e.pointerId===lookId)lookId=null;
 if(k==='pointercancel'&&e.pointerType==='mouse'){lookId=null;press('attack',false,'left');press('roll',false,'right')}
});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(!paused&&!altHeld)zoomRatio=clamp(zoomRatio*Math.exp(clamp(e.deltaY*(e.deltaMode?.029:.0013),-.26,.26)),.57,1.48)},{passive:false});
const joy=$('#joy');
function movePad(e){
 const r=joy.getBoundingClientRect(),x=(e.clientX-r.x-r.width*.5)/(.388*r.width),y=(e.clientY-r.y-r.height*.5)/(.388*r.height),k=max(1,lengthOf(x,y));
 stickX=x/k;stickY=y/k;$('#joy i').style.transform='translate('+(stickX*66)+'%,'+(stickY*66)+'%)'
}
joy.addEventListener('pointerdown',e=>{stickId=e.pointerId;joy.setPointerCapture(e.pointerId);movePad(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===stickId)movePad(e)});
joy.addEventListener('lostpointercapture',e=>{if(e.pointerId===stickId){stickId=null;stickX=stickY=0;$('#joy i').style.transform='none'}});
function away(){saveGame();leaveLook();release();if((fighting||onRoute())&&!paused&&!ended)panel('pause');if(document.hidden)sound.pause(true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{prev=0;if(!paused||!$('#folio').hidden)sound.pause(false);if(!paused)queueFrame()}});
window.addEventListener('blur',away);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();online=false;away()});
canvas.addEventListener('webglcontextrestored',()=>{online=true;prev=0;queueFrame()});
function queueFrame(){if(!frameId&&!document.hidden&&!paused&&online)frameId=requestAnimationFrame(tick)}
function run(dt){
 if(onRoute()){flyTime(dt);return}
 let left=dt;
 while(left>1e-6&&!paused){
  const slice=min(.012,left);left-=slice;
  if(stop>0){stop-=slice;continue}
  slow=max(0,slow-slice);
  const step=slice*(slow>0?.46:1);
  advance(step);effectTick(step)
 }
}
function tick(now){
 frameId=0;if(paused||document.hidden||!online)return;
 let ms=prev?max(0,now-prev):16.7;prev=now;const dt=min(.11,ms*.001);
 run(dt);paint(dt);queueFrame();
 if(ms<540&&ms>0){msSum+=ms;frames++}
 if(frames>=24){
   const avg=msSum/frames;
   const next=avg>37?max(min(.72,scaleLimit),renderScale*.82):avg<18?min(scaleLimit,renderScale*1.094):renderScale;
   if(abs(renderScale-next)>.052){renderScale=next;renderer.setPixelRatio(renderScale)}
   frames=msSum=0
 }
}
function portrait(){
 const sceneP=new T.Scene(),camP=new T.PerspectiveCamera(27,1,.05,10);
 sceneP.background=C(0xffcc65);sceneP.add(heroNode);
 const key=new T.DirectionalLight(0xffefda,2.5);key.position.set(-2,3,3);sceneP.add(new T.HemisphereLight(0xfffffe,0xe7d5c5,1.99),key);
 camP.position.set(-.19,1.32,2.18);camP.lookAt(0,1.19,0);
 renderer.setSize(168,168,false);renderer.clear();renderer.render(sceneP,camP);
 $('#avatar').style.backgroundImage='url('+canvas.toDataURL('image/png')+')';scene.add(heroNode)
}
portrait();layout();enterTown();$('#splash').hidden=true;root.dataset.ready='1';
new ResizeObserver(layout).observe(stage);queueFrame();
