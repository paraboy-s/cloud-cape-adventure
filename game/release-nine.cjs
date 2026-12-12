const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
const href=require('url').pathToFileURL(path.resolve('../outputs/Cloud-Cape-Adventure.html')).href;
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
 const p=await b.newPage({viewport:{width:1360,height:820},offline:true,acceptDownloads:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.setDefaultTimeout(5000);
 const act=(a,v)=>p.locator('[data-a="'+a+'"]'+(v==null?'':'[data-val="'+v+'"]')).first().click();
 const key=k=>p.keyboard.press(k);
 const lock=on=>p.waitForFunction(on=>!!document.pointerLockElement===on,on);
 const game=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloudcape-nine-isles-v1')));
 const snap=async n=>{await p.waitForTimeout(350);await p.screenshot({path:'nine-'+n+'.jpg',quality:93})};
 await p.goto(href);await p.waitForSelector('main[data-ready="1"]');assert.equal(await p.evaluate(()=>typeof window.test),'undefined');
 await snap('start');await key('f');await act('accept');await key('b');
 const saved=p.waitForEvent('download');await act('save');let dl=await saved;
 await dl.saveAs(path.resolve('qa-nine.json'));
 await act('page','market');await act('buy','mushroom');assert.equal((await game()).inv.mushroom,1);await act('sell','mushroom');
 await act('page','bench');await act('craft','tea');assert.equal((await game()).inv.tea,2);
 await act('page','bag');
 const chooser=p.waitForEvent('filechooser');await act('restore');await (await chooser).setFiles('qa-nine.json');await act('confirmLoad');
 await p.waitForSelector('#start');assert.equal((await game()).inv.tea,1);console.log('offline build OK, import/export OK');
 await p.mouse.click(698,540);await lock(true);
 await p.mouse.move(770,540);await p.keyboard.down('Alt');await lock(false);await p.locator('#tools [data-page=map]').click();await p.keyboard.up('Alt');
 await snap('map');await act('fly',1);
 await p.keyboard.down('Space');await p.keyboard.down('d');await p.waitForTimeout(430);await p.keyboard.up('d');await key('p');await p.locator('#resume').click();await snap('flying');
 await p.keyboard.down('Space');
 await p.waitForSelector('main[data-zone=town]',{timeout:95000});await p.keyboard.up('Space');console.log('arrival',await game());await snap('arrival');
 await key('f');await act('deliver');await key('b');await act('page','suit');await act('change',1);await key('Escape');await snap('outfit');
 await p.reload();await p.waitForSelector('main[data-ready="1"]');assert.equal((await game()).costume,1);assert.equal((await game()).chapter,1);
 await key('r');await act('practice');await p.waitForSelector('main[data-zone=practice]');await key('e');await p.waitForSelector('#skill small:visible');await key('q');await p.waitForSelector('#burst small:visible');
 await key('p');await p.locator('#return').click();await p.waitForSelector('main[data-zone=town]');console.log('PASS release',errors);assert.equal(errors.length,0)
} finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
