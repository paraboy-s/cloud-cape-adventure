const fs=require('fs');
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'');
const text=(file,s)=>fs.writeFileSync(file,s.trim().replace(/\r?\n/g,'\r\n')+'\r\n');
const items=[
 ['Microsoft WebView2 SDK · 1.0.4370.26','.build/sdk/LICENSE.txt'],
 ['Microsoft WebView2 third-party notices','.build/sdk/NOTICE.txt'],
 ['Three.js','../../node_modules/three/LICENSE'],
 ['Lucide','../../node_modules/lucide-static/LICENSE']
];
// The checked-in notices also support building from the prebuilt HTML without npm.
text('.build/notices.txt',items.every(([,file])=>fs.existsSync(file))
 ?items.map(([title,file])=>title+'\n\n'+read(file).trim()).join('\n\n----------------------------------------------------------\n\n')
 :read('notices.txt'));
let html=read('../../outputs/Cloud-Cape-Adventure.html');
const escaped=s=>s.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
const a='自动保存到本地浏览器。更换设备或移动游戏文件前，请先导出一份存档。';
const b='自动保存到本机。更换电脑或切换到网页版时，请先导出一份存档。';
html=html.replace(a,b).replace(escaped(a),escaped(b)).replace(escaped(a).toLowerCase(),escaped(b));
if(!html.includes(escaped(b))&&!html.includes(b))throw Error('missing save description');
html=html.replace('<div id="help">','<div id="help"><div>帮助与许可 · 全屏切换<strong>F1 · F11</strong></div>');
fs.writeFileSync('.build/windows.html',html);
