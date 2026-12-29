// node build.mjs → index.html + data/ (for the web) and treekid-v2.html (the same thing in one file). Both open from disk.
import {build} from 'esbuild';import fs from 'fs';
const BIG=['v1','body','being','hall','vault','pics'].filter(n=>fs.existsSync(`src/${n}.js`));
const base={bundle:true,minify:true,target:'es2022',write:false,legalComments:'inline',charset:'utf8'},rd=f=>fs.readFileSync('src/'+f,'utf8');
const page=(app)=>rd('page.html').replace('/*FOLIO*/',()=>rd('folio.css').replace(/body\.reading canvas\{display:none\}/,'')).replace('/*MUSIC*/',()=>rd('music.js')).replace('<script type="module">/*APP*/</script>',()=>app);
const safe=t=>t.replace(/<\/script/g,'<\\/script');
const one=await build({...base,entryPoints:['src/main.js'],format:'esm'});const h=page(`<script type="module">${safe(one.outputFiles[0].text)}</script>`);fs.writeFileSync('treekid-v2.html',h);
// the heavy, never-changing parts go in data/ so an edit doesn't re-upload them
fs.mkdirSync('data',{recursive:true});const names={};for(const n of BIG){const r=await build({...base,entryPoints:[`src/${n}.js`],format:'iife',globalName:'TK_'+n});fs.writeFileSync(`data/${n}.js`,r.outputFiles[0].text);const m=await build({...base,entryPoints:[`src/${n}.js`],format:'esm',metafile:true});names[n]=Object.values(m.metafile.outputs)[0].exports}
const ext={name:'data',setup(b){b.onLoad({filter:new RegExp(`src/(${BIG.join('|')})\\.js$`)},a=>{const n=a.path.match(/(\w+)\.js$/)[1];return {contents:names[n].map(e=>e==='default'?`export default TK_${n}.default;`:`export const ${e}=TK_${n}.${e};`).join('')}})}};
const app=await build({...base,entryPoints:['src/main.js'],format:'esm',plugins:[ext]});const w=page(BIG.map(n=>`<script src="data/${n}.js"></script>`).join('')+`<script type="module">${safe(app.outputFiles[0].text)}</script>`);fs.writeFileSync('index.html',w);
// the repo's main page is the same page, reading its data from v2/
const main=w.replaceAll('src="data/','src="v2/data/');if(fs.existsSync('../v2/build.mjs'))fs.writeFileSync('../index.html',main);fs.writeFileSync('main-page.html',main);
console.log('one file',(h.length/1e6).toFixed(2)+' MB','· index.html',(w.length/1e6).toFixed(2)+' MB +',BIG.map(n=>n+' '+(fs.statSync(`data/${n}.js`).size/1e6).toFixed(2)).join(', '));
