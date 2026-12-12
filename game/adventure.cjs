const fs=require('fs'),es=require('esbuild');
const rd=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'');
const opts=process.argv[2];
if (opts && opts !== 'debug') throw new Error('Unknown build option');
fs.mkdirSync('../outputs', {recursive:true});
const parts=['common','lighthouse','balloon','gull','island','water','sky','flight','occlusion','isle-land','hero','spirits','gameaudio','effects','isle-battle','magic','destinations','residents','fly','journal','world','pastimes','homestead','isle-ui','voyage'];
function src(n){
 let code=rd(n+'.js');
 if(n==='balloon')code=code.replace('function buildBalloon(parent,api)','function buildBalloon(parent,api,crew=false)').replace('// A little pilot','if(crew){ // A little pilot').replace('const clothGeo=', '} const clothGeo=').replace('ribbon.frustumCulled=false;', 'ribbon.frustumCulled=false;ribbon.visible=crew;')+'\nfunction buildAirBalloon(parent,api){return buildBalloon(parent,api,true)}';
 if(n==='destinations')code=code.replace('function makeLandmark(', 'function makeVillageLandmark(');
 if(n==='common')code=code.replace("root.dataset.unsupported=1;return","root.dataset.unsupported=1;document.querySelector('#splash span').textContent='请在支持 WebGL 的浏览器中开启图形加速后重试';return");
 if(n==='flight')code=code.replace('bake(land);bake(balloon);','bake(land);bake(balloon);island.traverse(o=>{o.castShadow=o.receiveShadow=false});');
 return code
}
let entry="import * as THREE from 'three';\n(function(){\n"+parts.map(src).join('\n')+"\n})();";
if(opts==='debug')entry=entry.replace('new ResizeObserver(layout).observe(stage);queueFrame();',()=>rd('adventure-test.js')+'\nnew ResizeObserver(layout).observe(stage);queueFrame();');
let code=es.buildSync({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',minify:opts!=='debug',legalComments:'none',target:['es2020']}).outputFiles[0].text;
let markup=rd('adventure.html').replace('##POSTER##',()=>'data:image/webp;base64,'+fs.readFileSync('cover.webp').toString('base64'));
markup=markup.replace('</style>',()=>['isles','pastimes','homestead'].map(n=>rd(n+'.css')).join('\n')+'\n</style>').replace('<!--ICONS-->',()=>rd('atlas.html'));
markup=markup.replace(/@@([a-z0-9-]+)@@/g,(_,icon)=>rd('../node_modules/lucide-static/icons/'+icon+'.svg').replace('<svg','<svg aria-hidden="true"')).replace('</body>','<!-- '+rd('../node_modules/lucide-static/LICENSE')+' -->\n</body>');
let game=markup.replace('##SCENE##',()=> '/*\n'+rd('../node_modules/three/LICENSE')+'\n*/\n'+code);
fs.writeFileSync(opts?'trial.html':'../outputs/Cloud-Cape-Adventure.html',game);
console.log(Buffer.byteLength(game))
