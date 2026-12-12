let pastimeRun = null;
function pastimeStop(){
  const s = pastimeRun;
  if(!s)return;
  cancelAnimationFrame(s.frame);
  clearTimeout(s.timer);
  pastimeRun = null;
}
function pastimeKey(k){
  const s = pastimeRun;
  if(!s)return false;
  if(k==='Space' && s.fishing)return pastimeAction('p-reel');
  if(!s.fishing && /^(Digit|Numpad)[1-5]$/.test(k))return pastimeAction('p-star',k.slice(-1));
  if(!s.fishing && k==='KeyH')return pastimeAction('p-hint');
  return false;
}
function pastimeAction(a,v,el,event){
  const s=pastimeRun;
  if(!s || !a?.startsWith('p-'))return false;
  if(a==='p-leave'){pastimeStop();closePage();return true}
  if(s.run)s.run(a,Number(v));
  return true;
}
function pastimePage(page){
  pastimeStop();
  const fishing=page==='pond', moon=book.at===8, flag=moon?'moonMap':'starMap';
  const s=pastimeRun={fishing,frame:0,timer:0,run:null};
  const btn=(action,label,symbol,cls='')=>`<button type="button" data-a="p-${action}" class="ptBtn ${cls}">${icon(symbol)}<span>${label}</span></button>`;
  const exit=btn('leave','离开','arrow-left');
  const title=fishing?'云鳍鱼上钩了':moon?'月白的五芒星阵':'露娜的航路星图';
  const count=moon?5:3,bonus=moon?40:25;
  const pts=moon?[[50,17],[80,42],[69,81],[31,81],[20,42]]:[[23,68],[50,22],[77,65]];
  const ticks=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const water=()=>`
    <div class="ptBay" aria-hidden="true">
      <svg class="ptScape" viewBox="0 0 800 244" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ptSea" x2="0" y2="1"><stop stop-color="#8ee8d2"/><stop offset=".48" stop-color="#279fa9"/><stop offset="1" stop-color="#12647d"/></linearGradient>
          <linearGradient id="ptRay" x2="0" y2="1"><stop stop-color="#ffffc7" stop-opacity=".43"/><stop offset="1" stop-color="#ffffc7" stop-opacity="0"/></linearGradient>
          <g id="ptLeaf"><path d="M0 0Q-17 -72 15 -96Q34 -71 0 0" fill="#19876d"/><path d="M0 0Q0 -50 14 -91" stroke="#71c48c" fill="none" stroke-width="2"/></g>
        </defs>
        <path fill="url(#ptSea)" d="M0 0h800v244H0z"/>
        <path fill="url(#ptRay)" d="M128 0H258L102 219H0ZM278 0H316L203 199H143ZM471 0H659L563 200H311Z"/>
        <path fill="#85e4d6" opacity=".73" d="M0 0h800v54Q674 37 604 49T398 47T149 44T0 45Z"/>
        <path fill="#d3ffed" opacity=".73" d="M19 48h159l-86 6zM513 32h131l-89 6zM189 78h106l-60 4zM570 81h199l-111 5z"/>
        <path fill="#176d73" d="M0 142Q97 137 168 185T379 211T626 180T800 131V244H0Z"/>
        ${ticks(20,i=>`<use href="#ptLeaf" transform="translate(${38+i*39} 246) rotate(${39*Math.cos(i*3.71)}) scale(${.47+.21*Math.sin(i*2)+.79*Math.abs(i-10)/10})"/>`)}
        ${ticks(23,i=>`<circle cx="${(i*177+21)%790}" cy="${(i*59)%145+75}" r="${2+i%5}" stroke="#c1fff5" stroke-width="1.5" fill="#efffff" fill-opacity=".13" opacity=".56"/>`)}
        <path d="M0 207Q134 170 280 226T604 222T800 184V244H0Z" fill="#155065"/>
        <ellipse cx="406" cy="53" rx="76" ry="7" fill="none" stroke="#f3fff5" stroke-width="2"/>
        <ellipse cx="406" cy="53" rx="45" ry="4" fill="#f3fff5" fill-opacity=".38"/>
        <g class="ptBob">
          <path d="M443 -21Q399 17 400 42V146q0 15-13 11q-8-3-6-13" fill="none" stroke="#efffef" stroke-width="2"/>
          <path d="M400 18v49" stroke="#713b27" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="400" cy="43" rx="11" ry="17" fill="#fff7dc"/>
          <path d="M389 43a11 17 0 0 1 22 0Z" fill="#fa532e"/>
          <circle cx="400" cy="18" r="4" fill="#ec5c30"/>
        </g>
      </svg>
      <div class="ptSwim">
        <svg viewBox="0 0 180 110" class="ptKoi">
          <g class="ptTail"><path fill="#ffd262" d="M55 55Q35 16 5 21Q22 41 18 52Q6 68 6 90Q38 86 55 55"/><path d="M43 57Q31 35 18 31Q29 51 23 57L15 78Q36 71 43 57" fill="#ef7d28"/></g>
          <path d="M72 41Q85 5 121 16Q111 28 108 40M98 72Q83 99 59 89Q58 76 75 66" fill="#ffb62c"/>
          <path d="M39 56Q79 8 136 29Q158 39 161 59Q136 86 98 84Q64 82 39 56" fill="#ffbe31"/>
          <path d="M45 58Q92 79 161 57Q139 88 91 82Q63 79 45 58" fill="#ffefae"/>
          <path d="M82 27Q68 41 76 58Q86 66 85 81Q95 84 105 82Q107 69 98 58Q86 46 104 23Z" fill="#fff6d4"/>
          <path d="M119 46Q116 64 87 67Q97 77 112 70Q124 64 119 46Z" fill="#f17d28"/>
          <path d="M124 35Q119 53 130 63" stroke="#ee9322" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <circle cx="139" cy="45" r="8" fill="#fff"/><circle cx="140" cy="45" r="6" fill="#192943"/><circle cx="142" cy="42" r="2" fill="#fff"/>
          <ellipse cx="135" cy="58" rx="6" ry="3" fill="#f17946"/>
          <path d="M152 57q4 4 9 1" fill="none" stroke="#722b27" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="ptRail"><div class="ptZone"></div><div class="ptNeedle"></div></div>
    </div>`;
  const sky=()=>`
    <div class="ptSky">
      <svg viewBox="0 0 800 265" class="ptScape" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${ticks(97,i=>`<circle cx="${(i*211)%800}" cy="${(i*i*51+27*i+17)%265}" r="${i%7===0?1.98:.93}" fill="#fff2ce" opacity="${.24+i%5*.15}"/>`)}
        <g stroke="#bbeeff" opacity=".16" stroke-width="1" fill="none" transform="rotate(-21 400 132)">
          ${ticks(4,i=>`<ellipse cx="400" cy="132" rx="${107+i*87}" ry="${63+i*33}"/>`)}
          <path d="M-10 132H810M400 -40V340"/>
        </g>
        <path d="M0 170l92 42 76-10 95 42 166-16 110 20 64-32 78 10 119-59v98H0z" fill="#25395d" opacity=".53"/>
        <path d="M0 182l72 26 93 40 94-8 156 28 220-25 90-36 75-13v71H0Z" fill="#0d2842"/>
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="ptScape ptLines" aria-hidden="true">
        <polyline fill="none" stroke="#ffe393" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>
      ${pts.map(([x,y],i)=>`<button type="button" data-a="p-star" data-val="${i+1}" aria-label="${i+1} 号星" class="ptStar" style="left:${x}%;top:${y}%">${icon('star')}<b>${i+1}</b></button>`).join('')}
    </div>`;
  const instruction=fishing?'等白色指针进入金色区，按空格或点击收竿。':'记住亮起的顺序，再依次点击星星或按对应数字。';
  const summary=fishing?'已钓到 '+book.fish+' 条':book[flag]?'已点亮':'首次 +'+bonus+' 金币';
  const info=fishing?'浮标动了，准备好收竿！':'留心看，星星就要亮了。';
  const markup=`<section class="ptGame" id="ptGame">
    <div class="ptHead"><b>${icon(fishing?'fish':moon?'moon':'orbit')}${title}</b><span>${summary}</span></div>
    <div class="ptExplain">${instruction}</div>
    ${fishing?water():sky()}
    <div class="ptTools"><div class="ptStatus" role="status" aria-live="polite">${info}</div>
    <div class="ptKeys">${fishing?btn('reel','收竿','fish','ptPrime'):btn('show','再看一遍','refresh-cw')+btn('hint','提示下一颗','sparkles','ptPrime')}${exit}</div></div>
  </section>`;
  function launch(){
    const host=document.getElementById('ptGame');
    if(!host||s!==pastimeRun)return;
    const $p=q=>host.querySelector(q),say=text=>$p('.ptStatus').textContent=text;
    const finish=text=>{say(text);$p('.ptHead span').textContent=fishing?'已钓到 '+book.fish+' 条':'已点亮';saveGame()};
    if(fishing){
      const rail=$p('.ptRail'),zone=$p('.ptZone'),needle=$p('.ptNeedle'),fish=$p('.ptSwim'),label=$p('[data-a="p-reel"] span');
      let speed=1930,center=.53,width=.32,p=.02,sign=1,stamp=0,result=false,green=false;
      const zoneLayout=()=>{
        zone.style.left=(center-width/2)*100+'%';zone.style.width=width*100+'%';
      };
      zoneLayout();
      const animate=now=>{
        if(s!==pastimeRun||result)return;
        p+=sign*Math.min(55,Math.max(0,now-(stamp||now)))/speed;stamp=now;
        if(p<=0||p>=1){sign*=-1;p=Math.max(0,Math.min(p,1))}
        needle.style.left=100*p+'%';
        fish.style.left=14+72*p+'%';
        fish.style.transform='translate(-50%,-50%) scaleX('+sign+')';
        const inside=Math.abs(p-center)<=width*.5;
        if(inside!==green){
          green=inside;
          rail.classList.toggle('ptReady',green);
          host.classList.toggle('ptBite',green);
          label.textContent=green?'现在收竿！':'收竿';
          if(green)fire('ui')
        }
        s.frame=requestAnimationFrame(animate)
      };
      s.run=(a)=>{
        if(a!=='p-reel')return;
        if(result){
          result=false;green=false;p=.02;sign=1;stamp=0;
          center=.39+Math.random()*.24;width=.32;speed=1930;zoneLayout();
          host.classList.remove('ptCaught','ptBite');rail.classList.remove('ptReady');
          label.textContent='收竿';say(info);
          s.frame=requestAnimationFrame(animate);
        }else if(green){
          result=true;cancelAnimationFrame(s.frame);
          book.inv.fish++;book.fish++;
          host.classList.add('ptCaught');label.textContent='再钓一条';
          finish('云鳍鱼 +1　背包里共有 '+book.inv.fish+' 条。');fire('collect')
        }else{
          say('差一点！等指针亮起再收竿。');
          width=Math.min(.49,width+.05);speed=Math.min(2800,speed+290);zoneLayout();fire('ui')
        }
      };
      s.frame=requestAnimationFrame(animate)
    }else{
      const stars=Array.from(host.querySelectorAll('.ptStar')),line=$p('polyline');
      const replay=$p('[data-a="p-show"]'),hint=$p('[data-a="p-hint"]');
      const start=Math.floor(Math.random()*count),step=(moon?2:1)*(Math.random()<.5?-1:1);
      const order=pts.map((_,i)=>(start+i*step+count*3)%count);
      let solved=0,showing=true,done=false;
      const connect=(n,closed=false)=>{
        const path=order.slice(0,n);
        if(closed)path.push(order[0]);
        line.setAttribute('points',path.map(i=>pts[i].join(',')).join(' '))
      };
      function display(){
        clearTimeout(s.timer);showing=true;done=false;solved=0;connect(0);
        hint.hidden=false;hint.disabled=true;replay.disabled=true;
        replay.querySelector('span').textContent='再看一遍';
        stars.forEach(b=>{b.className='ptStar';b.disabled=true});
        let i=0;
        function pulse(){
          if(s!==pastimeRun)return;
          if(i===count){
            showing=false;hint.disabled=replay.disabled=false;
            stars.forEach(b=>{b.disabled=false;b.classList.remove('ptLit')});connect(0);
            say('轮到你了，点亮第一颗星。');return
          }
          const k=order[i++];
          say('第 '+i+' / '+count+' 颗　'+(k+1)+' 号星');
          stars.forEach((b,j)=>b.classList.toggle('ptLit',j===k));
          connect(i);fire('chime');s.timer=setTimeout(pulse,820)
        }
        say(info);s.timer=setTimeout(pulse,430)
      }
      s.run=(a,v)=>{
        if(showing)return;
        if(a==='p-show'){display();return}
        if(done)return;
        const target=order[solved];
        if(a==='p-hint'||(a==='p-star'&&v-1!==target)){
          stars[target].classList.add('ptHint');
          say((a==='p-hint'?'下一颗是 ':'别急，接着点 ')+(target+1)+' 号星。');fire('ui');return
        }
        if(a!=='p-star')return;
        stars[target].classList.remove('ptHint');stars[target].classList.add('ptLit');stars[target].disabled=true;
        solved++;connect(solved,solved===count);
        if(solved<count){say('已点亮 '+solved+' / '+count+' 颗。');fire('chime');return}
        done=true;hint.hidden=true;replay.querySelector('span').textContent='再玩一次';
        const first=!book[flag];book[flag]=true;
        if(first){
          book.coins+=bonus;
          const funds=document.getElementById('funds');
          if(funds)funds.innerHTML=icon('coins')+book.coins
        }
        finish((moon?'神殿星阵已点亮！':'航路星图已修复！')+(first?' 金币 +'+bonus:''));
        fire('win')
      };
      display()
    }
  }
  s.frame=requestAnimationFrame(launch);
  return markup
}
