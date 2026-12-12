const {chromium}=require('playwright-core'),assert=require('assert');
(async()=>{
 let b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
 const p=await b.newPage({viewport:{width:1060,height:720}});p.setDefaultTimeout(7000);p.on('pageerror',e=>console.error(e.message,e.stack));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,220))});await p.goto(require('url').pathToFileURL(require('path').resolve('trial.html')).href);
 const snap=async n=>{await p.waitForTimeout(150);await p.screenshot({path:n+'.jpg',quality:89})};
 const act=async(a,v)=>p.locator('[data-a="'+a+'"]'+(v==null?'':'[data-val="'+v+'"]')).first().click();
 const st=()=>p.evaluate(()=>[test.book.at,test.state.page,test.state.near,test.state.goal,test.book.chapter,test.state.ended]);
 const wait=async()=>{
  await p.evaluate(()=>{for(let j=0;j<95&&!test.state.paused;j++)test.run(.07);test.paint(.016)});console.log('walk',await st())
 }
 const guide=async k=>{
  await p.evaluate(k=>{test.guideTo(k)},k);await wait();
 }
 const press=key=>p.keyboard.press(key);
 await press('f');await act('accept');await act('page','map');
 for(const [n,id] of [1,2,3,4,5,7,6,8,0].entries()){
  await act('fly',id);
  await p.evaluate(()=>{for(let j=0;j<400&&test.state.mode==='sky';j++)test.run(.1);test.paint(.016)});
  console.log('Arrived',await st());await snap('isle'+id);
  assert.equal((await st())[0],id);
  if(id===2||id===4||id===5||id===3||id===7||id===6||id===8){
   for(let step=0;step<4;step++){
    const state=await st();if(!state[3].startsWith('采集')&&!state[3].startsWith('收集'))break;
    await guide(id===2?'mushroom':state[3].includes('木材')?'wood':'ore')
   }
   if(id===3||id===8){
    await guide('stars');await p.waitForSelector('[data-a=p-hint]:enabled',{timeout:10000});
    for(let i=0;i<(id===3?3:5);i++){await act('p-hint');await p.locator('.ptHint').click()}
    await snap('stars'+id);await act('p-leave')
   }
   if(id===5){await guide('bench');await act('key');await p.locator('#dismiss').click()}
   if(id===7){
    await guide('pond');await snap('fish');await p.waitForSelector('.ptBite');await press('Space');assert(await p.evaluate(()=>test.book.fish));await act('p-leave')
   }
   if(id===6){
    await guide('ward');await act('battle');
    await p.evaluate(()=>{for(let i=0;i<540&&!test.state.paused;i++){for(let e of test.enemies)if(e.active&&!e.dead)test.hitEnemy(e,616,true);test.run(.07)}test.paint(.01)});
    assert.equal((await st())[5],'win');await p.locator('#return').click()
   }
   await guide('npc')
  }else await press('f');
  console.log('talk',await st());await act('deliver');assert.equal((await st())[4],n+1);
  if(id)await act('page','map')
 }
 await snap('finale');await p.reload();await p.waitForSelector('main[data-ready="1"]');
 const book=await p.evaluate(()=>test.book);console.log('final',book);assert.equal(book.chapter,9);
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
