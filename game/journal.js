// Permanent progress is saved separately from the transient combat and flight states.
const ports=[
 ['云岬灯塔','奥利','邮局长','mail','#da653c',21,53,'那场风暴以后，灯塔只收过一封信。收信人是你，寄信人是你爷爷。','wood','berry'],
 ['风车花田','米娅','花匠','flower','#d58031',36,23,'风车转得慢的时候，可以听见种子在磨盘下面唱歌。','flower','wood'],
 ['蘑菇森林','栗栗','采菇人','trees','#438466',56,34,'发光的菌伞下面，是萤火虫的候车亭。别踩到它们的行李。','mushroom','berry'],
 ['星月观测站','露娜','天文学家','orbit','#745bb5',79,18,'每颗星星都有一个地址。只要望远镜还在，就没有寄不出去的信。','ore','flower'],
 ['雪松山谷','波波','雪山向导','mountain-snow','#488eb2',87,48,'我在岸边堆了一个雪人。它在这儿等邮差，比我有耐心。','ore','wood'],
 ['蒸汽工坊','洛克','机械师','cog','#ab6841',66,62,'好齿轮的声音像下雨，坏齿轮的声音像我打喷嚏。','wood','ore'],
 ['风暴遗迹','霆霆','遗迹守护龙','cloud-lightning','#564899',34,78,'你听见的雷声，其实是旧航道里那些迟到的回音。','ore','mushroom'],
 ['珊瑚空港','布丁','旅行商','anchor','#248e96',80,84,'空港的水池连着云海。金色的小鱼喜欢在阳光底下读信。','berry','flower'],
 ['月光神殿','月白','守灯人','moon','#9258a2',12,21,'月光走了很远的路才到这里。你也是。','flower','ore']
].map(([name,who,job,icon,color,x,y,chat,home,more],id)=>({name,who,job,icon,color,x,y,chat,id,home,more}));
const letters=[
 [1,'风车旁的种子','请替我把这包种子送给风车花田的米娅。那是老邮差出发前，留给她的最后一个春天。','当年种下的花都开过三回了。今天，我终于能把缺的那一排补上。'],
 [2,'给林间的小灯','带这封信去蘑菇森林。栗栗需要两朵月光菇修补林间路灯，岛上就能采到。','原来你还带了月光菇！灯一亮，迷路的小动物就能找到回家的路。'],
 [3,'星图上的折痕','露娜一直在等这张星图。到星月观测站，按星光亮起的次序修复星图。','找到了！这条细细的光带通往北方。你爷爷当年在那里留下了一只邮袋。'],
 [4,'雪地里的回声','替我把航线送给雪松山谷的波波。带两块晶矿给他换掉冻裂的路标。','路标又亮了。那只邮袋我保管得很好，不过上面的锁，要找洛克打开。'],
 [5,'铜锁与风钥匙','去蒸汽工坊，凑齐两份木材和一块晶矿，在工坊里做好风钥匙。','咔哒。邮袋里有一本被水泡过的航海日志，还有一个写着布丁名字的信封。'],
 [7,'会游泳的信','珊瑚空港的布丁喜欢把信藏进钓鱼浮标。去池边钓一条云鳍鱼，带给他。','鱼肚子才不是信箱！看，信夹在浮标的木缝里。里面画着一座被雷云困住的岛。'],
 [6,'穿过风暴','去风暴遗迹，和霆霆一起守住石碑，击败雷云王。航线这头还有人在等回信。','云层散开了。你看，那道月光下面，最后一座岛终于出现了。'],
 [8,'一盏灯的名字','到月光神殿按顺序点亮五颗星，把爷爷的旧灯芯交给月白。','他把九岛的名字刻在灯芯上。每一封送达的信，都是让它重新发光的火种。'],
 [0,'亲爱的小邮差','带着亮起的灯芯回云岬灯塔，交给奥利。最后这封信，该由你亲手拆开。','“我亲爱的小邮差，路再远，也别忘了给自己留一封写着回家地址的信。——爷爷”']
].map(([to,title,mail,reply])=>({to,title,mail,reply}));
const stuff={wood:['木材','tree-pine',7],flower:['风铃花','flower',9],mushroom:['月光菇','tent-tree',11],ore:['晶矿','gem',12],berry:['云莓','cherry',8],fish:['云鳍鱼','fish',20],tea:['莓果茶','cooking-pot',23]};
const plans={
 wing:['热气球','wind','每级改善操纵和加速续航。',3,{wood:2,ore:1,coin:40}],
 star:['星杖','star','每级使所有攻击伤害增加 20%。',3,{ore:2,coin:45}],
 coat:['护身披肩','shield','每级增加 20 点最大体力。',3,{flower:2,wood:1,coin:39}],
 boots:['踏风靴','feather','每级增加 12% 移动速度。',2,{mushroom:1,wood:1,coin:30}],
 sail:['滑翔翼','send','跳起后按住空格，展开双翼滑翔。',1,{wood:2,flower:1,coin:30}],
 tea:['莓果茶','cooking-pot','挑战时按 H 或点击茶杯，恢复 45 点体力。',99,{berry:2}]
};
const decor={
 field:['云莓田','sprout',{wood:2,coin:18},1.18,'栽种云莓，成熟后可反复采收。'],
 light:['星光路灯','star',{ore:1,coin:18},.5,'夜晚亮起，照亮回家的路。'],
 cafe:['云朵咖啡馆','store',{wood:4,ore:2,coin:75},1.62,'每完成一次飞行，积攒 10 枚金币。'],
 tree:['樱花树','flower',{flower:3,coin:22},.78,'每次返航后都能采集鲜花。'],
 seat:['原木椅','house',{wood:1,coin:8},.73,'在长椅上休息，切换到下一个时段。'],
 lodge:['邮差驿站','mail',{wood:3,ore:1,coin:52},1.32,'每次飞行获得 5 枚代投报酬，可请朋友做客。']
};
const keySave='cloudcape-nine-isles-v1';
function initialVoyage(){return {v:1,at:0,chapter:0,started:false,coins:65,inv:{wood:2,flower:1,ore:1,berry:2,mushroom:0,tea:1,fish:0},level:{wing:0,star:0,coat:0,boots:0,sail:0},friends:Array(9).fill(0),visited:[0],looted:[],games:[],clock:48,travel:0,rings:0,fish:0,clears:0,starMap:false,moonMap:false,key:false,storm:false,garden:[],jobs:0,order:null,guest:-1,resources:{},pick:0,costume:0,best:0}}
const isPort=n=>Number.isInteger(n)&&n>=0&&n<9;
function validateVoyage(s){
 const ok=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max;
 const base=initialVoyage();
 if(s?.v!==1||!isPort(s.at)||!ok(s.chapter,9)||!ok(s.coins)||!Number.isFinite(s.clock)||s.clock<0||s.clock>1e8||!Array.isArray(s.garden)||s.garden.length>32)return;
 for(const f of ['travel','rings','fish','clears','jobs','pick','best'])if(!ok(s[f]))return;
 for(const f of ['started','starMap','moonMap','key','storm'])if(typeof s[f]!=='boolean')return;
 for(const k in base.inv)if(!ok(s.inv?.[k]))return;
 for(const k in base.level)if(!ok(s.level?.[k],plans[k][3]))return;
 if(!Array.isArray(s.friends)||s.friends.length!==9||s.friends.some(x=>!ok(x,5))||!(s.guest===-1||isPort(s.guest)))return;
 for(const f of ['visited','looted','games'])if(!Array.isArray(s[f])||s[f].length>9||!s[f].every(isPort))return;
 if(s.costume!==undefined&&!ok(s.costume,5))return;
 if(s.order&&(!isPort(s.order.to)||!isPort(s.order.from)))return;
 for(const b of s.garden)if(!b||typeof b.kind!=='string'||!Object.hasOwn(decor,b.kind)||![b.x,b.z,b.angle,b.due,b.yield].every(Number.isFinite)||lengthOf(b.x,b.z)>13||b.yield<0||b.yield>1e7)return;
 if(!s.resources||typeof s.resources!=='object'||!Object.values(s.resources).every(Number.isFinite))return;
 return {...base,...s}
}
let book=initialVoyage(),localOK=true;
try{book=validateVoyage(JSON.parse(localStorage.getItem(keySave)))||book}catch{localOK=false}
const here=()=>ports[book.at],letter=()=>letters[book.chapter],goal=()=>!book.started?0:letter()?.to??book.order?.to??0;
const maxLife=()=>100+book.level.coat*20;
const hasCost=cost=>Object.entries(cost).every(([k,q])=>(k==='coin'?book.coins:book.inv[k])>=q);
function charge(cost){if(!hasCost(cost))return false;for(let [k,v] of Object.entries(cost))if(k==='coin')book.coins-=v;else book.inv[k]-=v;return true}
function saveGame(){
 try{localStorage.setItem(keySave,JSON.stringify(book));localOK=true}catch{localOK=false}
}
function affinity(i){book.friends[i]=min(5,book.friends[i]+1)}
const dayNo=()=>Math.floor(book.clock/240)+1;
const weatherFor=i=>i===6&&!book.storm?'storm':i===4?'wind':(['clear','wind','clear','storm','clear'][(i+book.travel*2+dayNo())%5]);
const weatherName={clear:'晴朗',wind:'顺风',storm:'雷雨'};
function needs(){
 if(!book.started||!letter())return null;
 const id=letter().to;
 if(id===2&&book.inv.mushroom<2)return ['采集月光菇 '+min(2,book.inv.mushroom)+'/2','mushroom'];
 if(id===3&&!book.starMap)return ['在观测站修复星图','stars'];
 if(id===4&&book.inv.ore<2)return ['采集晶矿 '+min(2,book.inv.ore)+'/2','ore'];
 if(id===5&&!book.key)return book.inv.wood<2?['收集木材 '+book.inv.wood+'/2','wood']:book.inv.ore<1?['收集一块晶矿','ore']:['制作风钥匙','bench'];
 if(id===7&&!book.inv.fish)return ['去池边钓一条云鳍鱼','pond'];
 if(id===6&&!book.storm)return ['在遗迹击败雷云王','ward'];
 if(id===8&&!book.moonMap)return ['点亮神殿星阵','stars'];
 return null
}
function currentGoal(){
 const dest=goal();
 if(!book.started)return book.at===0?'和邮局长奥利交谈':'返回云岬灯塔接信';
 if(!letter()&&!book.order)return '接取新委托或建设家园';
 if(dest!==book.at)return '飞往'+ports[dest].name;
 return needs()?.[0]||'交给'+ports[dest].who
}
function obligation(){
 if(!book.started)return book.at===0?'npc':'jetty';
 if(!letter()&&!book.order)return 'post';
 return goal()!==book.at?'jetty':needs()?.[1]||'npc'
}
function price(k){let p=here();return Math.ceil(stuff[k][2]*((p.home===k||p.more===k)? .85 : 1.15+((dayNo()+p.id+Object.keys(stuff).indexOf(k))%3)*.2))}
const atlasBadges=()=>[
 ['mail','首封来信',book.chapter>=1,'完成第一封信'],
 ['map','云海旅人',book.visited.length===9,'踏上九座岛屿'],
 ['star','穿云之翼',book.rings>=20,'累计穿过 20 个星环'],
 ['fish','耐心钓手',book.fish>=3,'钓到 3 条云鳍鱼'],
 ['package','寻宝家',book.looted.length===9,'开启九岛宝箱'],
 ['shield','云岬守卫',book.clears>0,'完成一次三波挑战'],
 ['house','回家的路',book.garden.length>=3,'摆放 3 件家园设施'],
 ['heart','挚友',book.friends.includes(5),'与一位居民达到 5 心'],
 ['moon','第九盏灯',book.chapter>=9,'送完九封主线信件']
];
