// Keep the draft out of the save data until the player confirms its position.
let homeSelection=-1;
const capeGarden=(()=>{
 let draft=null;
 const fixed=()=>[
   [2.96,-7.71,3.04,'house','云岬邮局'],[1.45,.42,.59,'paw-print','奥利'],[3.46,-.76,.62,'mail','邮筒'],
   [-5.74,-3.97,.95,'compass','飞行码头'],[7.38,-2.82,1.16,'store','集市'],[-3.55,-6.03,1.05,'hammer','工坊'],
   [7.42,4.93,.95,'shield','守卫石碑'],[-7.84,3.35,1.22,'fish','云鳍鱼池'],
   ...(!book.looted.includes(0)?[[11.09*Math.sin(.77),11.09*Math.cos(.77),.64,'package','宝箱']]:[])
 ];
 const footprint=k=>Math.max(decor[k][3],({cafe:1.86,lodge:1.61,seat:.89,field:1.37})[k]||0);
 const circle=(a,r)=>({x:a.x+Math.sin(a.angle)*r,z:a.z+Math.cos(a.angle)*r});
 function blocked(p){
   const r=footprint(p.kind),keep=book.garden.filter(b=>b!==p.src);
   const check=(pos,radius)=>{
     if(Math.hypot(pos.x+.31,pos.z-1.86)<radius+.62)return '请给返航的邮差留点空间';
     if(Math.hypot(pos.x,pos.z)+radius>12.48)return '离岛边太近了，往里挪一点';
     for(let [x,z,d,,name] of fixed())if(Math.hypot(pos.x-x,pos.z-z)<d+radius+.29)return '请给'+name+'留点空间';
     for(let b of keep){
       if(Math.hypot(pos.x-b.x,pos.z-b.z)<radius+footprint(b.kind)+.22)return '与'+decor[b.kind][0]+'重叠了';
       if(b.kind==='lodge'){
         let visitor=circle(b,1.71);
         if(Math.hypot(pos.x-visitor.x,pos.z-visitor.z)<radius+.59)return '请留出驿站的迎客位置'
       }
     }
     return ''
   };
   return check(p,r)||(p.kind==='lodge'?check(circle(p,1.71),.56):'')
 }
 const ready=b=>b.kind==='field'?book.clock>=b.due?2:0:['tree','cafe','lodge'].includes(b.kind)?Math.floor(b.yield):0;
 const crop=b=>b.kind==='field'?'berry':b.kind==='tree'?'flower':'coin';
 const currency=k=>k==='coin'?'金币':stuff[k][0];
 const give=(k,n)=>{if(k==='coin')book.coins+=n;else book.inv[k]+=n};
 function collect(list){
   const totals={};
   for(let b of list){
     const n=ready(b);
     if(n<=0)continue;
     const k=crop(b);give(k,n);totals[k]=(totals[k]||0)+n;
     if(b.kind==='field')b.due=book.clock+60;
     b.yield=0
   }
   return Object.entries(totals).map(([k,n])=>currency(k)+' +'+n).join(' · ')
 }
 function choose(kind,src=null,point=null){
   homeSelection=src?book.garden.indexOf(src):-1;
   draft={owner:book,kind,src,x:src?.x??-3.5,z:src?.z??4.5,angle:src?.angle??0,moving:false,remove:false,invite:false};
   if(point){draft.x=point.x;draft.z=point.z}
   else if(!src&&blocked(draft)){
     const spots=[[2,5.5],[-.5,9],[-8,-.5],[6.5,1],[-5.5,8],[-.5,-3.5],[-9,-4],[10,-.5]];
     const open=spots.find(([x,z])=>!blocked({...draft,x,z}));
     if(open){[draft.x,draft.z]=open;return}
     find:for(let r=4;r<=12;r+=.5)for(let j=0;j<40;j++){
       draft.x=Math.round(2*r*Math.sin(j*Math.PI/20))/2;
       draft.z=Math.round(2*r*Math.cos(j*Math.PI/20))/2;
       if(!blocked(draft))break find
     }
   }
 }
 function sync(){
   let src=book.garden[homeSelection]||null;
   if(!draft||draft.owner!==book||draft.src!==src)choose(src?.kind||'field',src);
   return draft
 }
 const button=(a,v,body,cls='',attrs='')=>'<button type="button" class="hm-btn '+cls+'" data-a="h-'+a+'" data-val="'+v+'" '+attrs+'>'+body+'</button>';
 const text=(n,label)=>icon(n)+'<span>'+label+'</span>';
 function art(k){
   const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
   let v='';
   if(k==='cafe'||k==='lodge'||k==='post'){
     const c=k==='cafe'?'#d87830':k==='post'?'#cb5237':'#4f7e97';
     v='<path d="M8 18H40V40H8Z" fill="#995b3c"/><path d="M9 14H39V37H9Z" fill="#ffdc9c"/><path d="M33 7H38V19H33Z" fill="#95503b"/><path d="M3 22 9 9H39L45 22V24H3Z" fill="'+c+'"/><path d="M8 15H40M5 20H43" stroke="#ffe4a7" opacity=".36" stroke-width="1"/><path d="M20 39V29Q24 22 28 29V39" fill="#31757a"/><path d="M11 27H17V32H11ZM31 27H37V32H31Z" fill="#fff7b1" stroke="#845737" stroke-width="1.4"/>';
     if(k==='cafe')v+='<path d="M4 21H44L41 26H7Z" fill="#fff7d8"/><path d="M10 21H16V26H10ZM21 21H27V26H21ZM32 21H38V26H32Z" fill="#d86a32"/>';
     else v+='<rect x="17" y="12" width="14" height="9" rx="1" fill="#fffbdf"/><path d="M18 13 24 17 30 13" fill="none" stroke="#ae573e" stroke-width="1.4"/>'+circle(24,17,1.8,'#df432d');
   }else if(k==='tree'){
     v='<path d="M25 41 23 18M24 31 14 22M24 29 34 16" stroke="#8f5840" stroke-width="5" stroke-linecap="round"/>';
     for(let [x,y,r,c] of [[15,22,11,'#cb5b74'],[33,22,10,'#d47789'],[25,16,14,'#f897af'],[14,16,9,'#ffb7c2'],[32,13,8,'#fdb1c6'],[24,23,8,'#ed8399'],[20,10,6,'#ffd5d3'],[12,15,2,'#fff3dd'],[33,20,2,'#ffded5'],[23,26,2,'#ffe7df']])v+=circle(x,y,r,c)
   }else if(k==='seat'){
     v='<path d="M9 17V38M39 17V38" stroke="#794b31" stroke-width="4"/><path d="M5 11H43V23H5Z" fill="#a15a2e"/><path d="M5 11H43V19H5ZM5 25H43L46 31H2Z" fill="#e7a655"/><path d="M2 31H46V34H2Z" fill="#875139"/>';
   }else if(k==='field'){
     v='<path d="M3 37 7 13H41L45 37V41H3Z" fill="#a45f35"/><path d="M3 37 7 13H41L45 37Z" fill="#754735" stroke="#d39250" stroke-width="3"/>';
     for(let x of [12,24,36])for(let y of [15,28]){
       v+=circle(x,y,6,'#376e41')+circle(x-2,y-3,4,'#7ab441')+circle(x+2,y-2,3,'#99c651')+circle(x-1,y+1,3,'#ee5255')+circle(x+2,y+3,2,'#fd8260')
     }
   }else{
     v='<path d="M24 20V40M19 40H29" stroke="#29475b" stroke-width="4" stroke-linecap="round"/>'+circle(24,15,14,'#fff5a9')+'<path d="M24 1 28 10 38 11 31 18 33 28 24 23 15 28 17 18 10 11 20 10Z" fill="#ffbd37" stroke="#b97524" stroke-width="1.2"/>';
   }
   return '<svg aria-hidden="true" class="hm-art" viewBox="0 0 48 48"><ellipse cx="24" cy="40" rx="18" ry="4" fill="#245749" opacity=".18"/>'+v+'</svg>'
 }
 const pos=(x,z)=>'left:'+(50+x*100/30)+'%;top:'+(50+z*100/30)+'%';
 function canvasArt(p,err){
   const editing=!p.src||p.moving;
   let coast='';
   for(let i=0;i<54;i++){
     const a=i*Math.PI/27,r=155+Math.sin(5*a)*3+Math.cos(11*a)*2+Math.sin(19*a)*3;
     coast+=(i?' L':'M')+(180+Math.cos(a)*r).toFixed(1)+' '+(180+Math.sin(a)*r).toFixed(1)
   }
   coast+='Z';
   let svg='<svg class="hm-chart" viewBox="0 0 360 360" aria-hidden="true"><defs><pattern id="hh-wave" width="50" height="33" patternUnits="userSpaceOnUse"><path d="M6 14q5 5 10 0q5 5 10 0M35 28q4 4 8 0" stroke="#fffcdf" stroke-width="1.5" stroke-linecap="round" opacity=".59" fill="none"/></pattern><pattern id="hh-dot" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.2" fill="#276d52" opacity=".24"/></pattern></defs><rect width="360" height="360" fill="#a4d8d3"/><rect width="360" height="360" fill="url(#hh-wave)"/><path d="'+coast+'" transform="translate(0,7)" fill="#518d70" stroke="#e7fbec" stroke-width="11"/><path d="'+coast+'" transform="translate(0,5)" fill="#689665" stroke="#89784f" stroke-width="4"/><path d="'+coast+'" fill="#b5d689" stroke="#e7e59a" stroke-width="6"/>';
   for(let i=0;i<62;i++){
     const a=i*.64,r=142+Math.sin(i*2.8)*6;
     svg+='<circle cx="'+(180+Math.cos(a)*r).toFixed(1)+'" cy="'+(180+Math.sin(a)*r).toFixed(1)+'" r="'+(2+i%4)+'" fill="'+['#629b58','#84b45a','#fff6c1','#619c63','#9dbe5d'][i%5]+'"/>'
   }
   svg+='<path d="M180 181Q203 147 215 89M182 183Q129 154 112 132L139 108M87 221Q137 181 181 183Q231 169 269 146M182 183Q209 217 269 239" stroke="#f2e3ac" opacity=".9" stroke-dasharray="3 6" stroke-linecap="round" stroke-width="6" fill="none"/><path fill="#65b8c1" d="M66 224Q67 204 83 203Q100 202 101 215Q99 232 85 235Q68 236 66 224Z"/><circle cx="180" cy="180" r="145" fill="url(#hh-dot)"/>';
   if(editing){
     for(const [x,z,d] of fixed())svg+='<circle cx="'+(180+12*x)+'" cy="'+(180+12*z)+'" r="'+(d*12)+'" fill="#405f46" opacity=".13"/>';
   }
   svg+='<path d="M327 46V17L319 37 327 35 335 37 327 17" fill="#285c54" stroke="#285c54" stroke-width="1.5"/><path d="M327 21V34L333 36Z" fill="#fff3c6"/></svg>';
   let details=fixed().map(([x,z,r,ic,n],i)=>'<span class="hm-fix hm-f'+i+'" style="'+pos(x,z)+'" title="'+n+'">'+(i===0?art('post'):icon(ic))+'</span>').join('');
   const rotates=a=>'<i class="hm-facing" style="transform:rotate('+(-a)+'rad)"></i>';
   for(const [i,b] of book.garden.entries()){
     const active=p.src===b;
     details+=button('pick',i,art(b.kind)+(active?rotates(b.angle):'')+(ready(b)?'<i class="hm-mature"></i>':''),
       'hm-pin'+(active?' hm-active':'')+(active&&editing?' hm-dim':''),'style="'+pos(b.x,b.z)+(p.moving?';pointer-events:none':'')+'" aria-label="管理'+decor[b.kind][0]+'" title="'+decor[b.kind][0]+'"')
   }
   if(editing)details+='<span class="hm-ghost '+(err?'hm-invalid':'')+'" style="'+pos(p.x,p.z)+';--foot:'+(footprint(p.kind)*200/30)+'%"><i></i>'+art(p.kind)+rotates(p.angle)+'</span>';
   return '<div class="hm-isle">'+button('point','',svg,'hm-plot','aria-label="在岛上选择摆放位置"')+details+'<span class="hm-count">'+icon('house')+book.garden.length+' / 32</span></div>'
 }
 function controls(p,err){
   const b=p.src,[name,,cost,,desc]=decor[p.kind],rot=['南','东','北','西'][((Math.round(p.angle*2/Math.PI)%4)+4)%4];
   const heading='<div class="hm-line"><strong>'+name+'</strong><span class="hm-direction">朝'+rot+'</span></div>';
   if(!b||p.moving){
     const enough=p.moving||hasCost(cost),full=!b&&book.garden.length>=32;
     const msg=full?'家园已放满 32 件设施':err||(!enough?'所需材料或金币不足':'');
     const price=p.moving?'搬移免费，已积攒的产出会保留。':costText(cost);
     return heading+'<div class="hm-help">'+(p.kind==='field'?'在岛上活动 60 秒即可收获 2 颗云莓，采后自动补种。':desc)+'</div><div class="hm-price">'+price+'</div>'+
       (msg?'<div class="hm-warn" role="status">'+msg+'</div>':'')+
       '<div class="hm-actions">'+(b?button('cancel','', '取消'):'')+button('turn','',text('refresh-cw','旋转'))+
       button('commit','',text('check',b?'确认搬移':'确认建造'),'hm-primary',msg?'disabled':'')+'</div>'
   }
   if(p.remove){
     const refund=Object.entries(cost).map(([k,n])=>'<span class="req">'+icon(k==='coin'?'coins':stuff[k][1])+currency(k)+' +'+n+'</span>').join('');
     return heading+'<div class="hm-help">将自动收取可用产出，返还全部建造花费。</div><div class="hm-price">'+refund+'</div><div class="hm-actions">'+button('cancel','','保留')+button('demolish','','确认拆除','hm-red')+'</div>'
   }
   if(p.invite){
     const friends=ports.filter(o=>o.id&&book.visited.includes(o.id));
     return '<div class="hm-line"><strong>邀请朋友</strong>'+button('cancel','','返回')+'</div>'+
       (friends.length?'<div class="hm-invite">'+friends.map(o=>button('guest',o.id,o.who,book.guest===o.id?'hm-primary':'')).join('')+'</div>':'<div class="hm-help">先去其他岛屿拜访居民，就能邀请他们来做客。</div>')+
       (book.guest>0?button('guest',-1,'送别'+ports[book.guest].who):'')
   }
   let ops='',hint=desc;
   if(ready(b))ops+=button('collect','',text('gift','收取'+currency(crop(b))+' ×'+ready(b)),'hm-primary');
   else if(p.kind==='field')hint='再活动 '+Math.ceil(b.due-book.clock)+' 秒可收获 2 颗云莓。打开手记时暂停生长。';
   if(p.kind==='lodge')ops+=button('invite','',text('heart',book.guest>0?'做客中 · '+ports[book.guest].who:'邀请朋友'));
   if(p.kind==='seat')ops+=button('rest','',text('clock','休息一会儿'),'hm-primary');
   return heading+'<div class="hm-help">'+hint+'</div>'+(ops?'<div class="hm-actions">'+ops+'</div>':'')+
     '<div class="hm-actions">'+button('move','',text('pin','搬移'))+button('turn','',text('refresh-cw','旋转'))+button('remove','',text('shovel','拆除'),'hm-danger')+'</div>'
 }
 function render(){
   if(book.at!==0){
     draft=null;homeSelection=-1;
     return '<div class="hm-panel hm-away">'+art('post')+'<strong>家园在云岬灯塔</strong><span>回到灯塔岛就能布置设施、采收和待客。</span><button class="hm-btn hm-primary" data-a="page" data-val="map">'+text('map','打开航线图')+'</button></div>'
   }
   const p=sync(),err=blocked(p),total=book.garden.filter(ready).length;
   const stock=['wood','flower','ore'].map(k=>'<span title="'+stuff[k][0]+'">'+icon(stuff[k][1])+book.inv[k]+'</span>').join('');
   const palette=Object.entries(decor).map(([k,[name]])=>button('kind',k,art(k)+'<span>'+name+'</span>','hm-kind','aria-pressed="'+(!p.src&&k===p.kind)+'"')).join('');
   const hint=p.remove?'拆除前请确认返还清单':p.src&&!p.moving?'点选岛上的设施进行管理':'点选空地确定位置，箭头标记正面';
   return '<div class="hm-panel"><div class="hm-layout"><div class="hm-view">'+canvasArt(p,err)+'<div class="hm-note">'+icon('pin')+hint+'</div></div>'+
     '<div class="hm-side"><div class="hm-line"><strong>家园设施</strong><div class="hm-stock">'+stock+'</div></div>'+
     '<div class="hm-palette">'+palette+'</div><div class="hm-inspect">'+controls(p,err)+'</div>'+
     (total?button('all','',text('gift','一键收取 · '+total+' 处'),'hm-all'):'')+'</div></div></div>'
 }
 function action(a,v,el,event){
   if(book.at!==0)return;
   const p=sync(),b=p.src,[name,,cost]=decor[p.kind];
   const commit=msg=>{saveGame();paintTown();fire('collect');refreshPage(msg)};
   if(a==='h-kind'&&Object.hasOwn(decor,v)){
     const point=!b&&p.chosen?{x:p.x,z:p.z}:null;
     choose(v,null,point);draft.chosen=!!point
   }else if(a==='h-pick'&&book.garden[+v]){
     const obj=book.garden[+v];choose(obj.kind,obj)
   }else if(a==='h-point'){
     if(p.remove||p.invite)return;
     if(b&&!p.moving)return refreshPage('请先选择「搬移」，再点选空地');
     if(event?.detail===0&&event.clientX===0&&event.clientY===0)return;
     const r=el.getBoundingClientRect();
     const x=Math.round((event.clientX-r.left-r.width/2)*60/r.width)/2;
     const z=Math.round((event.clientY-r.top-r.height/2)*60/r.height)/2;
     if(!Number.isFinite(x+z))return;
     p.x=x;p.z=z;p.chosen=true
   }else if(a==='h-turn'){
     const angle=(p.angle+Math.PI/2)%(Math.PI*2);
     if(b&&!p.moving){
       const err=blocked({...p,angle});if(err)return refreshPage(err);
       p.angle=b.angle=angle;return commit(name+'已旋转')
     }
     p.angle=angle
   }else if(a==='h-commit'){
     if(b&&!p.moving)return;
     const err=blocked(p);if(err)return refreshPage(err);
     if(!b){
       if(book.garden.length>=32)return refreshPage('家园已放满 32 件设施');
       if(!charge(cost))return refreshPage('所需材料或金币不足');
       book.garden.push({kind:p.kind,x:p.x,z:p.z,angle:p.angle,due:p.kind==='field'?book.clock+60:0,yield:0})
     }else Object.assign(b,{x:p.x,z:p.z,angle:p.angle});
     choose(p.kind,b||book.garden.at(-1));return commit(name+(b?'已搬移':'已建好'))
   }else if(a==='h-all'){
     const msg=collect(book.garden);if(msg)return commit(msg)
   }else if(b){
     if(a==='h-move')p.moving=true;
     if(a==='h-cancel')choose(b.kind,b);
     if(a==='h-remove')p.remove=true;
     if(a==='h-demolish'&&p.remove){
       const extras=collect([b]);for(const [k,n] of Object.entries(cost))give(k,n);
       book.garden.splice(book.garden.indexOf(b),1);
       if(!book.garden.some(o=>o.kind==='lodge'))book.guest=-1;
       choose(b.kind);return commit('已返还全部建造花费'+(extras?' · '+extras:''))
     }
     if(a==='h-collect'&&ready(b))return commit(collect([b]));
     if(a==='h-rest'&&b.kind==='seat'){
       book.clock+=60;return commit('休息片刻，时光向前走了一段')
     }
     if(a==='h-invite'&&b.kind==='lodge')p.invite=true;
     if(a==='h-guest'&&b.kind==='lodge'&&p.invite&&(+v===-1||(+v>0&&book.visited.includes(+v)))){
       book.guest=+v;p.invite=false;return commit(+v===-1?'客人已踏上归途':ports[+v].who+'来驿站做客了')
     }
   }
   refreshPage()
 }
 return {render,action}
})();
function homePage(){return capeGarden.render()}
function homeAction(a,v,el,event){return capeGarden.action(a,v,el,event)}
