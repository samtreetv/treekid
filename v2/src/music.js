
(()=>{
'use strict';
// Optional user-provided recording; relative path for GitHub Pages.
const audioURL='./assets/distant-music.mp3';
const title='Spiegel im Spiegel — Frank Kim (supplied recording)';
const AudioClass=window.AudioContext||window.webkitAudioContext;
const input=document.createElement('input');input.type='file';input.accept='audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac';input.style.display='none';document.body.append(input);
const delay=60+Math.random()*30,fade=30,rate=.82;
let level=1,ac,master,filter,proximity,pan,dry,wet,deadline=null,recording=null,buffer=null,selected=title,muted=false,version=0,loading=null,unlocking=null,lastError='',spatialTimer=null;
function init(){if(ac)return;try{ac=new AudioClass({sampleRate:32000})}catch{ac=new AudioClass()}
master=ac.createGain();master.gain.value=muted?0:level;master.connect(ac.destination);
const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=95;hp.Q.value=.55;
filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1050;filter.Q.value=.55;
proximity=ac.createGain();proximity.gain.value=.65;
pan=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
hp.connect(filter).connect(proximity).connect(pan);
dry=ac.createGain();dry.gain.value=.68;wet=ac.createGain();wet.gain.value=.38;
const reverb=ac.createConvolver(),sr=ac.sampleRate,ir=ac.createBuffer(2,Math.floor(sr*3.6),sr);
for(let c=0;c<2;c++){const d=ir.getChannelData(c);let v=0;for(let i=Math.floor(sr*.045);i<d.length;i++){v=.57*v+.43*(Math.random()*2-1);d[i]=v*Math.exp(-6.5*i/d.length);}}
reverb.buffer=ir;pan.connect(dry).connect(master);pan.connect(reverb).connect(wet).connect(master);ac.apollonInput=hp;
spatialTimer=setInterval(spatial,180);spatial();}
function spatial(){if(!ac)return;let distance=17,side=0,air=false;try{if(typeof cam!=='undefined'){const dx=-5.9-cam.x,dz=3.47-cam.z;distance=Math.hypot(dx,dz);side=(dx*Math.cos(cam.yaw)-dz*Math.sin(cam.yaw))/Math.max(1,distance);}air=typeof falling!=='undefined'&&falling;}catch{}
const t=ac.currentTime,near=1/(1+distance*.095);filter.frequency.setTargetAtTime(air?1900:820+near*900,t,.65);proximity.gain.setTargetAtTime(air?.54:.55+near*.40,t,.75);if(pan.pan)pan.pan.setTargetAtTime(air?0:Math.max(-.55,Math.min(.55,side*.50)),t,.6);}
async function decodeEmbedded(){let response=await fetch(audioURL).catch(()=>({}));if(!response.ok)response=await fetch('.'+audioURL);/* v2 folder: use v1's copy */if(!response.ok)throw Error('Optional music file not available');return ac.decodeAudioData(await response.arrayBuffer());}
function schedule(b,name){let t=Math.max(ac.currentTime+.08,deadline),src=ac.createBufferSource(),g=ac.createGain();src.buffer=b;src.playbackRate.value=rate;src.loop=true;g.gain.value=0;src.connect(g).connect(ac.apollonInput);
const curve=Float32Array.from({length:128},(_,i)=>.25*(.5-.5*Math.cos(Math.PI*i/127)));g.gain.setValueAtTime(0,t);g.gain.setValueCurveAtTime(curve,t,fade);src.start(t);
if(recording){const old=recording,now=ac.currentTime;try{if(old.g.gain.cancelAndHoldAtTime)old.g.gain.cancelAndHoldAtTime(now);else{const v=old.g.gain.value;old.g.gain.cancelScheduledValues(now);old.g.gain.setValueAtTime(v,now);}old.g.gain.linearRampToValueAtTime(0,now+1.8);old.src.stop(now+1.85)}catch{try{old.src.stop()}catch{}}}
recording={src,g,t};buffer=b;selected=name;lastError='';}
let attemptedMusic=false;function ensureEmbedded(){if(recording||loading||attemptedMusic)return;attemptedMusic=true;const v=++version;loading=decodeEmbedded().then(b=>{if(v===version)schedule(b,title)}).catch(e=>{lastError=e.message}).finally(()=>{loading=null});}
function unlock(){if(!AudioClass)return Promise.resolve(false);if(unlocking)return unlocking;try{init();if(deadline===null)deadline=ac.currentTime+delay;if(ac.state==='running'){ensureEmbedded();return Promise.resolve(true)}unlocking=ac.resume().then(()=>{ensureEmbedded();return true}).catch(e=>{lastError=String(e);return false}).finally(()=>unlocking=null);return unlocking}catch(e){lastError=String(e);return Promise.resolve(false)}}
async function load(f){if(!f)return false;if(!(await unlock()))return false;const v=++version;try{const b=await ac.decodeAudioData(await f.arrayBuffer());if(v!==version)return false;schedule(b,f.name);return true}catch(e){lastError='Could not decode audio: '+e.message;console.warn(lastError);return false}}
function mute(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:level,ac.currentTime,.3);return muted;}
window.addEventListener('pointerdown',()=>unlock(),{capture:true});window.addEventListener('keydown',e=>{if(e.target===input||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k==='m'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();unlock();input.click();return;}if(k==='n'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();unlock();mute();return;}unlock();},{capture:true});
input.addEventListener('change',()=>{if(input.files[0])load(input.files[0]);input.value=''});
window.addEventListener('drop',e=>{const f=e.dataTransfer?.files?.[0];if(f&&(f.type.startsWith('audio/')||/\.(mp3|wav|m4a|aac|ogg|flac|aif|aiff|opus)$/i.test(f.name))){e.preventDefault();e.stopImmediatePropagation();load(f);}},true);
window.apollonSound={load,mute,get ac(){return ac},get out(){return master},duck(v){level=v;if(master)master.gain.setTargetAtTime(muted?0:v,ac.currentTime,.8)},get state(){return {source:selected,loaded:!!buffer,sourceDuration:buffer?.duration||null,delay,fade,muted,context:ac?.state||'awaiting interaction',secondsUntilFade:deadline===null?null:Math.max(0,deadline-ac.currentTime),gain:recording?.g.gain.value||0,scheduled:!!recording,playbackRate:recording?.src.playbackRate.value||null,lowpass:filter?.frequency.value||null,error:lastError};}};
})();
