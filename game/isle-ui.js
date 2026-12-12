const wings=group(heroNode,0,1.14,-.29);
wings.visible=false;
for(let side of [-1,1]){
 const wing=group(wings);
 for(let i=0;i<5;i++){
  const vane=ell(wing,side*(.584+.19*i),.13*i,-.421+.143*i,.68,.102,.184,i%2?0x8ef3ed:0xfff6d8);
  vane.rotation.z=side*.369;
 }
 pole(wing,[0,0,.08],[side*1.82,.75,.29],.046,0xeaac48);
 ell(wing,side*1.83,.74,.29,.133,.154,.138,0xffc33e,ico)
}
let jumpHeld=false;
const pageKeys={Tab:'journal',KeyB:'bag',KeyG:'map',KeyR:'ward'};
const pageTabs={journal:['book-open','手记'],map:['map','航线'],bag:['backpack','背包'],bench:['hammer','工坊'],market:['store','集市'],home:['house','家园'],collection:['trophy','图鉴']};
let currentPage='',selectedPort=0,visiting=0,lastMessage='',postTarget=0;
const icon=n=>byId('icon-'+n)?.innerHTML||'';
const canFly=i=>isPort(i)&&(i!==6||book.chapter>=6)&&(i!==8||book.chapter>=7);

const pageBody=$('#sheetBody');
function enterTown(){
 hidePage();suitUp(book.costume);begin(true);enemies.forEach(hide);mode='town';hero.x=-.31;hero.z=1.86;hero.angle=.21;
 paintTown();toggleTown(true);prev=0;paint(0,true);queueFrame()
}
function townHud(){
 $('#mission').textContent=here().name;
 $('#count').textContent=book.at===4?'飘雪':book.at===8?'月辉':weatherName[weatherFor(book.at)];
 $('#wallet').textContent=book.coins;$('#day').textContent='第 '+dayNo()+' 天';
 $('#todo').textContent=!book.started?'爷爷的来信':letter()?'第 '+(book.chapter+1)+' 封 · '+letter().title:'九岛邮路已连通';
 $('#nextStep').textContent=currentGoal();
 const o=pointNear;
 $('#doWhat').textContent=!o?'旅程手记':o.type==='person'?'和'+o.name+'交谈':o.type==='item'?'采集'+o.name:o.type==='decor'?o.name:locWords[o.key];
 labelsTown()
}
function interactNear(){
 if(paused||ended)return;
 if(!isTown()){restart(false);return}
 nearTown();if(pointNear)interact(pointNear);else openPage('journal')
}
function interact(o){
 if(paused||!reachable(o)||!isTown())return;
 walkTo=focusTarget=null;
 if(o.type==='item'||o.key==='chest'){
  const key=o.key;
  let msg;
  if(key==='chest'){
   if(book.looted.includes(book.at))return;
   book.looted.push(book.at);book.coins+=32;book.inv.tea++;book.inv[here().home]+=2;
   msg='宝箱 · 金币 +32　莓果茶 +1　'+stuff[here().home][0]+' +2';
   o.art.g.visible=o.art.shadow.visible=false;fire('win')
  }else{
   book.inv[key]++;book.pick++;book.resources[o.keyId]=book.clock+45;
   msg=stuff[key][0]+' +1　背包中有 '+book.inv[key]+' 份';fire('collect')
  }
  pulse(o.x,.075,o.z,1.36,0xffda70);sprayFx(o.x,.64,o.z,19,silver,.083,2.1,.56);tell(msg);nearTown();saveGame();return
 }
 if(o.type==='person'){visiting=o.id;lastMessage='';openPage('talk');return}
 if(o.type==='decor'){pointNear=o;homeSelection=o.idx;openPage('home');return}
 openPage(({post:'journal',jetty:'map'})[o.key]||o.key)
}
function earnReward(){
 book.coins+=90;book.inv.ore+=2;book.clears++;
 if(!book.best||book.best>Math.round(elapsed*10))book.best=Math.round(elapsed*10);
 if(book.at===6)book.storm=true;saveGame()
}
function drinkTea(){
 if(!fighting||paused||ended)return;
 if(!book.inv.tea||hero.hp>=maxLife()){tell(book.inv.tea?'体力充沛':'莓果茶已喝完，去工坊补充吧');return}
 book.inv.tea--;let amount=min(45,maxLife()-hero.hp);hero.hp+=amount;
 badge('+'+amount,hero.x,1.7,hero.z,'good');pulse(hero.x,.05,hero.z,1.47,0x68fecb);fire('collect');saveGame()
}
function flightHud(){
 const s=skyState;
 $('#mission').textContent='飞往'+ports[journeyEnd].name;
 $('#count').textContent=Math.floor(s.progress*100)+'%';
 $('#flightNumbers').textContent='星环 '+s.rings+' / '+s.total+'　　 燃料 '+Math.round(s.fuel)+'%';
 $('#distance').style.width=s.progress*100+'%'
}
function takeOff(to){
 if(!canFly(to)||book.at===to||!isTown())return;
 saveGame();hidePage();release();leaveLook();resetFx();walkTo=null;journeyEnd=to;mode='sky';toggleTown(false);
 skyTrip=makeSkyTrip();
 skyTrip.begin({from:book.at,to,level:book.level.wing,weather:weatherFor(to),notify:msg=>tell(msg),sound:name=>fire(name)});
 skyState=skyTrip.status();paused=false;sound.pause(false);prev=0;
 $('#flyGuide').textContent=lastTouch?'左侧摇杆升降转向　按住加速':'W / S 升降　A / D 转向　空格加速';
 tell('穿过金环，避开雷云',2);fire('jump');paint(0,true);queueFrame()
}
function flyTime(dt){
 const axis=k=>+keys.has(k);
 const x=axis('KeyD')+axis('ArrowRight')-axis('KeyA')-axis('ArrowLeft')+stickX;
 const up=axis('KeyW')+axis('ArrowUp')-axis('KeyS')-axis('ArrowDown')-stickY;
 dt=min(.1,dt);tm+=dt;book.clock+=dt;effectTick(dt);
 skyTrip.step(dt,{x,up,boost:keys.has('Space')||padBoost});skyState=skyTrip.status();
 if(!skyState.done)return;
 skyTrip.dispose();skyTrip=null;
 book.at=journeyEnd;book.travel++;book.rings+=skyState.rings;
 if(!book.visited.includes(book.at))book.visited.push(book.at);
 const gold=4+3*skyState.rings+(skyState.rings===skyState.total?18:0);book.coins+=gold;
 for(const b of book.garden)b.yield+=b.kind==='cafe'?10:b.kind==='lodge'?5:b.kind==='tree'?1:0;
 saveGame();enterTown();fire('clear');tell(here().name+'　穿过 '+skyState.rings+' 环　金币 +'+gold,3.2)
}
$('#turbo').onpointerdown=e=>{e.preventDefault();padBoost=true;e.currentTarget.setPointerCapture(e.pointerId)};
for(let name of ['pointerup','lostpointercapture','pointercancel'])$('#turbo').addEventListener(name,()=>padBoost=false);
$('#heal').onclick=drinkTea;
window.addEventListener('pagehide',saveGame);
$('#missionLog').onclick=()=>openPage('journal');
for(let b of root.querySelectorAll('[data-page]'))b.onclick=()=>openPage(b.dataset.page);
$('#dismiss').onclick=()=>closePage();
$('#folio').onclick=e=>{if(e.target===$('#folio'))closePage()};
function folioKey(e){
 if(e.metaKey||e.ctrlKey)return;
 if(e.code==='AltLeft'||e.code==='AltRight'){e.preventDefault();if(!e.repeat)altHeld=true;return}
 if(e.code==='Space'||e.code==='Tab')e.preventDefault();
 if(e.repeat)return;
 const k=e.code;
 if(k==='Escape'||pageKeys[k]===currentPage){closePage();return}
 if(pageKeys[k]){openPage(pageKeys[k]);return}
 if(currentPage==='pond'||currentPage==='stars'){pastimeKey(k);return}
 if(k==='KeyF'&&!e.altKey){const act=$('#sheetBody [data-quick]');if(act&&!act.disabled)act.click();else closePage()}
}
function hidePage(){
 if(typeof pastimeStop==='function')pastimeStop();
 currentPage='';$('#folio').hidden=true;
 layer.hidden=false;$('#hud').style.visibility='';
}
function closePage(){
 hidePage();saveGame();nearTown();resume();fire('ui')
}
function openPage(which){
 if(!isTown())return;
 if(which==='map')selectedPort=currentPage==='home'?0:goal();
 if(which==='journal'){
  const options=ports.filter(x=>x.id!==book.at&&canFly(x.id));
  postTarget=options[(book.jobs+book.at+dayNo())%options.length].id
 }
 if(which==='home'&&currentPage!=='home'&&pointNear?.type!=='decor')homeSelection=-1;
 if(!paused){
  paused=true;lookWanted=softLook=false;unlockView();release();walkTo=null;
  $('#hud').style.visibility='hidden';layer.hidden=true;$('#folio').hidden=false
 }
 currentPage=which;fire('ui');saveGame();refreshPage();pageBody.scrollTop=0
}
function refreshPage(message=''){
 if(typeof pastimeStop==='function')pastimeStop();
 const oldScroll=pageBody.scrollTop;
 const p=currentPage;
 $('#tabs').innerHTML=Object.entries(pageTabs).map(([key,[ic,name]])=>'<button data-a="page" data-val="'+key+'" class="'+(p===key?'tabOn':'')+'">'+icon(ic)+name+'</button>').join('');
 $('#funds').innerHTML=icon('coins')+book.coins;
 pageBody.dataset.p=p;
 pageBody.innerHTML=(p==='stars'||p==='pond')?pastimePage(p):({journal:storyPage,talk:talkPage,bench:craftPage,map:routesPage,ward:arenaPage,bag:bagPage,suit:suitPage,market:marketPage,home:homePage,collection:collectionPage})[p]();
 pageBody.scrollTop=oldScroll;
 $('#sheetFoot').innerHTML='<span>'+icon(message?'check':'pin')+(message||here().name+' · 第 '+dayNo()+' 天')+'</span><span>'+icon(localOK?'badge-check':'bell')+(localOK?'本地自动存档':'存档不可用，请导出备份')+'</span>'
}
function btn(a,v,label,i='',type='',disabled=false,quick=false){
 return '<button class="paperBtn '+type+'" data-a="'+a+'" data-val="'+v+'" '+(disabled?'disabled':'')+(quick?' data-quick':'')+'>'+(i?icon(i):'')+label+'</button>'
}
function coinTag(n){return '<em class="coinTxt">'+icon('coins')+n+'</em>'}
function costText(c){
 return Object.keys(c).map(k=>'<span class="req '+((k==='coin'?book.coins:book.inv[k])<c[k]?'poor':'')+'">'+(k==='coin'?coinTag(c[k]):icon(stuff[k][1])+stuff[k][0]+' '+book.inv[k]+'/'+c[k])+'</span>').join('')
}
function paperHead(i,title,sub){return '<div class="pieceTitle"><div>'+icon(i)+'<b>'+title+'</b></div><small>'+sub+'</small></div>'}
function emblem(i,col='#308580'){return '<span class="emblem" style="--pigment:'+col+'">'+icon(i)+'</span>'}
function storyPage(){
 const l=letter(),o=book.order,to=o?o.to:postTarget;
 const objective=!book.started?ports[0].chat:l?.mail||'九座岛重新连成一条邮路。来信会继续寄到这里，云海上总有人等你。';
 let s=paperHead('book-open','旅程手记','主线信件　'+book.chapter+' / 9');
 s+='<div class="cols"><div class="envelope"><small>云岬邮局　·　'+(!book.started?'待领取':l?'投递中':'全线通邮')+'</small>'+
 '<h2>'+(!book.started?'爷爷的来信':l?.title||'九岛的灯都亮了')+'</h2><p>'+objective+'</p>'+
 '<div class="note">'+icon('flag')+currentGoal()+'</div><div class="rowBtns">'+(goal()!==book.at&&(l||o||!book.started)?btn('page','map','查看航线','map','accent'):btn('guide',obligation(),'前往目标','navigation','accent'))+btn('page','bag','查看背包','backpack')+'</div></div>';
 s+='<div class="stack"><section class="paperCard"><h3>'+icon('mail')+'邮筒委托</h3><p>'+ports[o?.from??book.at].who+' 寄给 '+ports[to].who+' 的明信片<br>'+ports[to].name+'　·　报酬 '+coinTag(38)+'</p><div class="rowBtns">'+(o?(to===book.at?btn('guide','npc','送达','gift','accent'):btn('select',to,'查看目的地','map','accent'))+btn('cancel','','退回'):btn('order',to,'接取委托','mail','accent'))+'</div></section>'+
 '<section class="paperCard"><h3>'+icon('compass')+'岛上探索</h3><div class="rowBtns">'+btn('guide','pond','鱼池','fish')+(book.looted.includes(book.at)?'':btn('guide','chest','宝箱','package'))+btn('page','ward','守卫战','shield')+btn('page','home','家园','house')+btn('page','suit','衣橱','palette')+'</div></section></div></div>';
 if(book.chapter)s+='<div class="mailbox">'+letters.slice(0,book.chapter).reverse().map(l=>'<details><summary>'+icon('mail')+l.title+'　·　'+ports[l.to].who+'</summary><p>'+l.reply+'</p></details>').join('')+'</div>';
 return s
}
function talkPage(){
 const p=ports[visiting],local=visiting===book.at,first=local&&visiting===0&&!book.started;
 const l=letter(),ready=local&&book.started&&l?.to===visiting;
 const v=book.friends[visiting],k=p.more,job=local&&book.order?.to===visiting;
 let talk=lastMessage||(first?p.chat:ready?(needs()?l.mail:'你好，邮差！这封信是给我的吗？'):p.chat);
 let choices=first?btn('accept','','接下第一封信','mail','accent',false,true):ready?needs()?btn('guide',needs()[1],needs()[0],'navigation','accent',false,true):btn('deliver','','交付主线信','mail','accent',false,true):'';
 if(job)choices+=btn('settle','','交付明信片','gift','accent',false,!choices);
 if(!choices&&l&&book.started)choices+=btn('page','map','前往'+ports[l.to].name,'map','accent',false,true);
 if(!choices&&!book.started&&!first)choices+=btn('select',0,'回灯塔接信','mail','accent');
 choices+=btn('exit','','再见','hand');
 return paperHead(p.icon,p.name,'居民 · '+p.job)+'<div class="cols talkCols"><div class="envelope">'+
 '<div class="talkName">'+emblem(p.icon,p.color)+'<div><h2>'+p.who+'</h2><small>'+p.job+'</small></div></div>'+
 '<p>'+talk+'</p>'+(lastMessage&&book.started&&l?'<div class="note">'+icon('mail')+'下一封 · '+l.title+'<br>'+l.mail+'</div>':'')+
 '<div class="rowBtns">'+choices+'</div></div><div class="stack"><section class="paperCard"><h3>'+icon('heart')+'好感度</h3><div class="hearts">'+Array.from({length:5},(_,i)=>'<span class="'+(v>i?'loved':'')+'">'+icon('heart')+'</span>').join('')+'</div><p>喜欢'+stuff[k][0]+'。达到五心时会回赠礼物。</p>'+btn('give',k,v===5?'挚友':'赠送'+stuff[k][0]+' × 1','gift','',v===5||!book.inv[k])+'</section><section class="paperCard"><h3>'+icon('package')+'当地特产</h3><div class="rowBtns">'+[p.home,p.more].map(key=>btn(local?'guide':'page',local?key:'market',stuff[key][0],stuff[key][1])).join('')+'</div></section></div></div>'
}


function routesPage(){
 const p=ports[selectedPort],start=here(),blocked=!canFly(selectedPort),same=book.at===selectedPort;
 const track=[0,1,2,3,4,5,7,6,8,0].map(i=>ports[i].x+','+ports[i].y).join(' ');
 const pins=ports.map(o=>'<button data-a="select" data-val="'+o.id+'" class="portPin '+(o===p?'selected ':'')+(canFly(o.id)?'':'sealed')+'" style="--isle:'+o.color+';left:'+o.x+'%;top:'+o.y+'%"><i>'+icon(o.icon)+'</i><strong>'+o.name+'</strong>'+(o===start?'<em>所在</em>':goal()===o.id?'<em>送达</em>':'')+'</button>').join('');
 const explanation=blocked?'送完第 '+(selectedPort===6?6:7)+' 封主线信后开放。':same?'你正停留在这里。':goal()===selectedPort?letter()?.mail||currentGoal():'途中穿越金环可以赚取金币，避开雷云能节省燃料。';
 return paperHead('route','九岛航线','已探索 '+book.visited.length+' / 9　·　飞行 '+book.travel+' 次')+
 '<div class="routes"><div class="skyPaper"><svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="#fffad6" stroke-width=".62" stroke-dasharray="1.6 1.1" points="'+track+'"/><path d="M '+start.x+' '+start.y+' Q '+((start.x+p.x)*.5)+' '+((start.y+p.y)*.5-14)+' '+p.x+' '+p.y+'" stroke="#ea8036" stroke-width="1.1" stroke-dasharray="2 1" fill="none"/></svg>'+pins+'<div class="mapStar">'+icon('compass')+'</div></div>'+
 '<div class="paperCard portDetail">'+emblem(p.icon,p.color)+'<h2>'+p.name+'</h2><small>'+weatherName[weatherFor(p.id)]+'　·　'+p.job+' '+p.who+'</small><div class="rowBtns">'+[p.home,p.more].map(k=>'<span class="req">'+icon(stuff[k][1])+stuff[k][0]+'</span>').join('')+'</div><p>'+explanation+'</p>'+
 (same?btn('exit','','继续探索','navigation','accent'):btn('fly',p.id,blocked?'未开放':'驾驶热气球','wind','accent',blocked,true))+'</div></div>'
}
function bagPage(){
 return paperHead('backpack','邮差背包','采集 '+book.pick+' 次　·　钓鱼 '+book.fish+' 次')+
 '<div class="tiles">'+Object.entries(stuff).map(([k,[name,i]])=>'<div class="paperCard smallCard">'+emblem(i)+'<div><h3>'+name+'</h3><small>持有 '+book.inv[k]+' 份</small></div>'+(k==='tea'?btn('page','bench','制作'):btn('guide',k==='fish'?'pond':k,'寻找'))+'</div>').join('')+
 (book.key?'<div class="paperCard smallCard">'+emblem('cog')+'风钥匙 × 1</div>':'')+'</div><div class="rowBtns">'+btn('page','market','去集市','store','accent')+btn('page','bench','强化装备','hammer')+btn('page','suit','邮差衣橱','palette')+btn('save','','导出存档','file-down')+btn('restore','','读取存档','file-up')+'</div><p class="fine">自动保存到本地浏览器。更换设备或移动游戏文件前，请先导出一份存档。</p>'
}
const forgeKey={wood:2,ore:1};
function craftPage(){
 const key=book.at===5&&book.chapter===4&&!book.key;
 return paperHead('hammer','邮差工坊','强化装备会立即生效')+
 (key?'<div class="paperCard questCraft"><h3>'+icon('cog')+'主线 · 风钥匙</h3>'+costText(forgeKey)+btn('key','','制作风钥匙','hammer','accent',!hasCost(forgeKey))+'</div>':'')+
 '<div class="tiles">'+Object.entries(plans).map(([k,[name,ic,desc,limit,cost]])=>{
  let lv=book.level[k]||0,full=lv>=limit;
  return '<div class="paperCard"><h3>'+icon(ic)+name+'<small>'+(k==='tea'?'持有 '+book.inv.tea:'等级 '+lv+' / '+limit)+'</small></h3><p>'+desc+'</p><div class="materials">'+(full?'':costText(cost))+'</div>'+btn('craft',k,full?'已满级':lv?'升级':'制作',full?'check':'hammer','accent',full||!hasCost(cost))+'</div>'
 }).join('')+'</div>'
}
const resale=k=>Math.floor(price(k)*.68);
function marketPage(){
 return paperHead('store','云海集市',here().name+' · 岛屿特产价格较低，货价每天变化')+
 '<div class="tiles shop">'+Object.entries(stuff).map(([k,[name,ic]])=>{
  const sell=resale(k),buy=price(k);
  return '<div class="paperCard"><h3>'+icon(ic)+name+'<small>持有 '+book.inv[k]+'</small></h3><div class="rowBtns">'+btn('buy',k,'买入 '+coinTag(buy),'','accent',book.coins<buy)+btn('sell',k,'卖出 '+coinTag(sell),'','',!book.inv[k])+'</div></div>'
 }).join('')+'</div>'
}
function arenaPage(){
 return paperHead('shield','守卫石碑','通关 '+book.clears+' 次　·　最快 '+(book.best?(book.best/10).toFixed(1)+' 秒':'暂无记录'))+
 '<div class="cols"><div class="envelope battlePaper"><small>灯塔草场　/　三波挑战</small><h2>雷云王的风暴</h2><p>卷云精灵会在近处重击，疾风精灵会沿着红线冲刺。最后一波，雷云王会降下闪电，再召唤两只帮手。</p><div class="note">'+icon('gift')+'通关奖励　90 金币 · 2 晶矿</div><div class="rowBtns">'+btn('battle','','开始守卫战','shield','accent',false,true)+btn('practice','','自由练习','wind')+'</div></div>'+
 '<section class="paperCard"><h3>'+icon('star')+'出发准备</h3><p>体力上限 '+maxLife()+'　星杖等级 '+book.level.star+'<br>莓果茶 '+book.inv.tea+' 杯，战斗中按 H 回复体力。</p><p>按住左键连续攻击，右键翻滚。用 E 发射追踪星，星能满后按 Q 释放星落。地面出现震波时按空格跳跃。</p>'+btn('page','bench','前往工坊','hammer')+'</section></div>'
}
function collectionPage(){
 const works=atlasBadges();
 return paperHead('trophy','旅途图鉴','成就 '+works.filter(v=>v[2]).length+' / '+works.length+'　·　委托 '+book.jobs+' 次')+
 '<div class="tiles">'+works.map(([ic,name,won,desc])=>'<div class="paperCard smallCard '+(won?'earned':'faded')+'">'+emblem(ic,won?'#dc8a26':'#879e9a')+'<div><h3>'+name+'</h3><small>'+desc+'</small></div></div>').join('')+
 '</div><div class="heartsLine">'+ports.map(o=>'<button data-a="select" data-val="'+o.id+'">'+icon(o.icon)+o.who+' '+book.friends[o.id]+'♡</button>').join('')+'</div>'
}
function guideTo(k){
 if(k==='jetty'){openPage('map');return}
 const available=places.filter(p=>p.key===k&&p.art.g.visible).sort((a,b)=>gap(a,hero)-gap(b,hero));
 if(!available.length){
  if(stuff[k]){openPage('market');refreshPage('附近没有可采集的'+stuff[k][0]+'，可以在集市购买');return}
  refreshPage('当前岛屿没有这个地点');return
 }
 const o=available[0];closePage();nearTown();navigate(o)
}
function befriend(i){
 const prev=book.friends[i];affinity(i);
 if(prev===4){book.coins+=50;book.inv.tea+=2;return '　挚友回礼 · 50 金币和两杯茶'}
 return ''
}
function exportProgress(){
 saveGame();
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}));
 a.href=url;a.download='云岬物语-第'+dayNo()+'天.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
let pendingSave=null;
function uploadSave(){
 const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
 f.onchange=async()=>{
  if(!f.files.length)return;
  try{
   if(f.files[0].size>200000)throw Error();
   const data=validateVoyage(JSON.parse(await f.files[0].text()));
   if(!data)throw Error();
   if(currentPage!=='bag')return;
   pendingSave=data;
   pageBody.innerHTML=paperHead('file-up','读取存档','将替换目前的本地进度')+'<div class="envelope"><h2>'+ports[data.at].name+'</h2><p>第 '+(Math.floor(data.clock/240)+1)+' 天　已送达 '+data.chapter+' 封信　金币 '+data.coins+'</p><div class="rowBtns">'+btn('confirmLoad','','替换当前进度','check','accent')+btn('page','bag','取消')+'</div></div>'
  }catch{if(currentPage==='bag')refreshPage('存档无效，请选择这款游戏导出的文件')}
 };
 f.click()
}
$('#sheet').addEventListener('click',e=>{
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return;
 const a=el.dataset.a,v=el.dataset.val||'',n=Number(v);
 if(a.startsWith('p-')){pastimeAction(a,v,el,e);return}
 if(a.startsWith('h-')){homeAction(a,v,el,e);return}
 const who=ports[visiting];
 let msg='';
 switch(a){
  case 'exit':closePage();return;
  case 'page':openPage(v);return;
  case 'guide':guideTo(v);return;
  case 'select':if(currentPage!=='map')openPage('map');selectedPort=n;break;
  case 'fly':takeOff(n);return;
  case 'battle':restart(false);return;
  case 'practice':restart(true);return;
  case 'change':if(!suits[n]?.[2]())return;suitUp(n);msg='换上了'+suits[n][0];break;
  case 'save':exportProgress();return;
  case 'restore':uploadSave();return;
  case 'confirmLoad':if(pendingSave){book=pendingSave;pendingSave=null;lastSave=0;saveGame();enterTown();tell('存档已读取')}return;
  case 'order':if(!book.order)book.order={to:n,from:book.at};msg='已接取明信片委托';break;
  case 'cancel':book.order=null;msg='明信片已退回';break;
  case 'settle':
   if(book.order?.to!==book.at)return;
   book.order=null;book.jobs++;book.coins+=38;msg='委托完成 · 获得 38 金币'+befriend(visiting);break;
  case 'accept':
   if(book.started)return;
   book.started=true;lastMessage='请替我把这封信带到风车花田。风向标旁的码头可以起飞。';msg='获得信件 · '+letter().title;break;
  case 'deliver':{
   const l=letter();if(!l||l.to!==book.at||needs())return;
   if(book.at===2)book.inv.mushroom-=2;
   if(book.at===4)book.inv.ore-=2;
   if(book.at===7)book.inv.fish--;
   if(book.at===5)book.key=false;
   book.chapter++;let pay=letter()?55:175;book.coins+=pay;
   msg='第 '+book.chapter+' 封信送达 · 金币 +'+pay+befriend(book.at);
   if(book.chapter===1||book.chapter===9)msg+='　新套装已放进背包衣橱';lastMessage=l.reply;fire('win');break
  }
  case 'give':
   if(book.friends[visiting]>=5||v!==who.more||!book.inv[v])return;
   book.inv[v]--;msg=who.who+' 好感 +1'+befriend(visiting);lastMessage='是我最喜欢的'+stuff[v][0]+'！谢谢你。';break;
  case 'buy':if(book.coins<price(v))return;book.coins-=price(v);book.inv[v]++;msg='买入'+stuff[v][0]+' × 1';break;
  case 'sell':if(!book.inv[v])return;book.inv[v]--;book.coins+=resale(v);msg='卖出'+stuff[v][0]+' · 金币 +'+resale(v);break;
  case 'key':if(!charge(forgeKey))return;book.key=true;msg='风钥匙制作完成，去和洛克交谈吧';break;
  case 'craft':{
   const p=plans[v];if(book.level[v]>=p[3]||!charge(p[4]))return;
   if(v==='tea')book.inv.tea++;else book.level[v]++;
   hero.hp=maxLife();msg=p[0]+(v==='tea'?' +1':'已装备');break
  }
  default:return
 }
 fire(['buy','sell','give','craft','key','settle','accept'].includes(a)?'collect':'ui');saveGame();nearTown();refreshPage(msg)
})


const suits=[
 ['云岬邮差','初始套装',()=>true,0x0f9194,0x09606b,0xed2a26,0xb81f26],
 ['风车暖阳','送达首封信',()=>book.chapter>=1,0xff9b18,0xb45118,0x298cbc,0x164459],
 ['海盐薄荷','钓到 3 条鱼',()=>book.fish>=3,0x62ccb3,0x20886e,0xfff3bd,0xe1b25f],
 ['晚霞樱桃','完成 2 个委托',()=>book.jobs>=2,0xd3436d,0x882041,0x99f1e9,0x3875a4],
 ['宝藏猎人','开启 3 个宝箱',()=>book.looted.length>=3,0x374973,0x182b44,0xffb232,0xc27a19],
 ['星月信使','完成九岛邮路',()=>book.chapter>=9,0x7455bf,0x463476,0xfde99f,0xc58444]
];
function suitPage(){
 return paperHead('palette','邮差衣橱','已解锁 '+suits.filter(s=>s[2]()).length+' / '+suits.length)+'<div class="tiles">'+suits.map(([name,need,ok,c,d,r],i)=>{
  const str=n=>'#'+n.toString(16).padStart(6,'0'),active=book.costume===i;
  return '<button class="paperCard outfit '+(active?'equipped':'')+'" data-a="change" data-val="'+i+'" '+(ok()?'':'disabled')+'><svg viewBox="0 0 56 54" aria-hidden="true"><path d="M19 9 9 12 2 28 11 32 15 24 13 46 Q26 52 43 46 L41 24 45 32 54 28 47 12 37 9Z" stroke="'+str(d)+'" stroke-width="3" stroke-linejoin="round" fill="'+str(c)+'"/><path d="M15 8 Q29 3 41 8 L40 17 L51 20 49 25 32 19 Q22 19 15 15Z" fill="'+str(r)+'"/><path d="M25 26H27 M31 26H33 M25 34H27 M31 34H33" stroke="#ffde76" stroke-width="3" stroke-linecap="round"/></svg><span>'+name+'<small>'+(active?'已穿戴':ok()?'点击换装':need)+'</small></span></button>'
 }).join('')+'</div><div class="rowBtns">'+btn('page','bag','返回背包','arrow-left')+'</div>'
}
const fabric=[];
function suitUp(n){
 const swatch=suits[n]&&suits[n][2]()?n:0;book.costume=swatch;
 if(!fabric.length){
  const old=suits[0].slice(3).map(x=>C(x));
  lead.body.traverse(m=>{
   if(!m.isMesh)return;
   const colors=m.geometry.getAttribute('color');
   if(!colors){
    if(m.material.color.getHex()===suits[0][5]&&m.material.side===T.DoubleSide)fabric.push({silk:m.material});
    return
   }
   const cells=[];
   for(let i=0;i<colors.count;i++){
    const k=old.findIndex(c=>abs(c.r-colors.getX(i))+abs(c.g-colors.getY(i))+abs(c.b-colors.getZ(i))<.0001);
    if(k>=0)cells.push([i,k])
   }
   if(cells.length)fabric.push({colors,cells})
  })
 }
 const paint=suits[swatch].slice(3).map(c=>C(c));
 for(let {colors,cells,silk} of fabric){
  if(silk){silk.color.copy(paint[2]);continue}
  for(let [i,k] of cells){let c=paint[k];colors.setXYZ(i,c.r,c.g,c.b)}
  colors.needsUpdate=true
 }
}
