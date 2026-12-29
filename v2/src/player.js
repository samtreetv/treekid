// The player: an arch of light that comes up out of the floor in grain, with the real YouTube player standing inside it.
import {T,uT,cnv,ct,clamp,smooth} from './core.js';import {LOOK,AIR} from './airbrush.js';import {VIDEOS} from './playlist.js';import {still,fill,wash,lines} from './pictures.js';
const HWD=1.86,SH=2.78,RISE=.6,RAD=(HWD*HWD+RISE*RISE)/(2*RISE),CY=SH+RISE-RAD,SW=3.2,SHH=1.8,SY=.86; // half width, shoulder, arch rise; screen width, height, bottom
export function makePlayer(S,ui){const g=new T.Group(),edge={value:-1},on={value:0};g.visible=false;S.add(g);
 const VS='varying vec3 w;varying vec2 p,u;varying vec3 n;void main(){p=position.xy;u=uv;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';
 const GR=`uniform float edge,on,uT;varying vec3 w,n;varying vec2 p,u;${AIR}
 // comes up out of the floor the way the beings' feet dissolve into it
 void grain(){float r=h2(gq()+17.);if(r>min(smoothstep(0.,1.1,edge-w.y),smoothstep(-.02,.34,w.y)))discard;}
 float shape(vec2 q){return max(abs(q.x)-${HWD.toFixed(2)},length(q-vec2(0.,${CY.toFixed(3)}))-${RAD.toFixed(3)});}`;
 const mat=(f,u={},o={})=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...LOOK,uT,edge,on,...u},vertexShader:VS,fragmentShader:GR+f,...o});
 const pth=[[-HWD,0],[-HWD,SH]];const a0=Math.atan2(SH-CY,HWD);for(let i=1;i<40;i++){const a=Math.PI-a0-(Math.PI-2*a0)*i/40;pth.push([Math.cos(a)*RAD,CY+Math.sin(a)*RAD])}pth.push([HWD,SH],[HWD,0]);
 const sh=new T.Shape(pth.map(q=>new T.Vector2(...q)));const slab=new T.Mesh(new T.ShapeGeometry(sh),mat(`void main(){grain();float e=shape(p),g=gr();vec3 c=mix(cInk,cDeep*.75,smoothstep(0.,3.2,p.y+g*.2));c=mix(c,cPlum,smoothstep(-.62,-.05,e+g*.10)*.75);c=mix(c,cPink,smoothstep(-.30,.0,e+g*.07));c=mix(c,cRose,smoothstep(-.09,.0,e+g*.03));gl_FragColor=vec4(fin(c),1.);}`));g.add(slab);
 const P3=[];for(let i=0;i<pth.length-1;i++){const[a,b]=pth[i],[c,d]=pth[i+1],n=i===0||i===pth.length-2?20:1;for(let j=0;j<n;j++)P3.push(new T.Vector3(a+(c-a)*j/n,b+(d-b)*j/n,0))}P3.push(new T.Vector3(HWD,0,0));
 const rim=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P3,false,'catmullrom',.1),160,.085,12),mat(`void main(){grain();vec3 V=normalize(cameraPosition-w);float f=1.-abs(dot(normalize(n),V)),g=gr();vec3 c=mix(vec3(1.,.90,.90),cRose,smoothstep(.05,.55,f+g*.10));c=mix(c,cPink,smoothstep(.45,.95,f+g*.12));c*=.92+.08*sin(uT*.9);gl_FragColor=vec4(fin(c),1.);}`));rim.layers.enable(1);g.add(rim);
 const sc=cnv(960,540),st=ct(sc),scr=new T.Mesh(new T.PlaneGeometry(SW,SHH),mat(`uniform sampler2D t;void main(){grain();vec3 c=pow(texture2D(t,u).rgb,vec3(1./2.2));c*=.86+.08*sin(uT*.7)+.05*sin(uT*1.9)*on;gl_FragColor=vec4(fin(c),1.);}`,{t:{value:st}}));scr.position.set(0,SY+SHH/2,.02);g.add(scr);
 const tc=cnv(1400,250),tt=ct(tc),ttl=new T.Mesh(new T.PlaneGeometry(2.8,.5),mat(`uniform sampler2D t;void main(){grain();float a=texture2D(t,u).a;if(a<.02)discard;gl_FragColor=vec4(fin(vec3(1.,.93,.93)),a);}`,{t:{value:tt}},{transparent:true,side:T.FrontSide}));ttl.position.set(0,SY+SHH+.33,.03);g.add(ttl);
 // the live player is a page element laid exactly onto the 3D screen
 const tv=document.querySelector('#tv'),bar=document.querySelector('#tvb'),web=location.protocol.startsWith('http');let v=null,k=0,want=0,frame=null,later=null,dir=1,ready=0;
 const drop=()=>{tv.replaceChildren();frame=null;on.value=0;ready=0},ask=(f,a=[])=>frame?.contentWindow?.postMessage(JSON.stringify({event:'command',func:f,args:a}),'*');
 const paint=async()=>{const q=v,i=VIDEOS.indexOf(q),X=sc.getContext('2d');wash(X,960,540,i+1);st.needsUpdate=true;const x=tc.getContext('2d');x.clearRect(0,0,1400,250);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const[L,s]=lines(x,q.t,1060,78,2,36);L.forEach((l,j)=>x.fillText(l,700,125+(j-(L.length-1)/2)*s*1.12));tt.needsUpdate=true;const im=await still(q.id);if(im&&v===q){fill(X,im,960,540);st.needsUpdate=true}};
 const start=()=>{ready=1;if(web){frame=document.createElement('iframe');frame.src=`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.title=v.t;frame.onload=()=>frame?.contentWindow?.postMessage('{"event":"listening","id":1}','*');tv.replaceChildren(frame)}else{const p=document.createElement('p');p.textContent='videos play here once this is online';tv.replaceChildren(p)}on.value=1};
 // when a film ends, the next one starts
 addEventListener('message',e=>{if(!frame||e.source!==frame.contentWindow||!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin))return;try{const d=JSON.parse(e.data),s=d.event==='onStateChange'?d.info:d.info?.playerState;if(s===0)me.next(1)}catch{}});
 const A=new T.Matrix4(),B=new T.Matrix4(),c4=new T.Vector4();
 const lay=(el,cam,w,h,X,Y,Wm)=>{const s=Wm/w;B.set(s,0,0,X,0,-s,0,Y,0,0,1,.03,0,0,0,1);A.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(g.matrixWorld).multiply(B);const m=A.elements;for(const[x,y]of[[0,0],[w,0],[0,h],[w,h]]){c4.set(x,y,0,1).applyMatrix4(A);if(c4.w<.12)return false}
  const W2=innerWidth/2,H2=innerHeight/2,r=[];for(const c of[0,1,3]){const x=m[c*4],y=m[c*4+1],q=m[c*4+3];r.push([W2*(x+q),H2*(q-y),0,q])}el.style.transform=`matrix3d(${[...r[0],...r[1],0,0,1,0,...r[2]].map(n=>Math.abs(n)<1e-12?0:n.toFixed(12)).join(',')})`;return true};
 const me={g,get on(){return want>0},get v(){return v},get up(){return k},get z(){return g.position.z},get dir(){return dir},edge,
  show(q,z,d){const same=want&&k>.5&&Math.abs(g.position.z-z)<3&&d===dir;v=q;drop();want=1;if(!same){dir=d;k=0;g.position.set(0,0,z);g.rotation.y=d>0?Math.PI:0}paint();window.apollonSound?.duck?.(.12)},
  next(n){if(v)me.show(VIDEOS[(VIDEOS.indexOf(v)+n+VIDEOS.length)%VIDEOS.length],g.position.z,dir)},
  hide(now){if(!want&&!now)return;want=0;drop();window.apollonSound?.duck?.(1);if(now){k=0;g.visible=false;tv.className=bar.className=''}},
  update(dt,cam,clear){k=clamp(k+(want?dt/2.6:-dt/1.8),0,1);const e=smooth(0,1,k);edge.value=-.1+e*4.9;g.visible=k>0;if(want&&k===1&&!ready)start();
   g.updateMatrixWorld();cam.updateMatrixWorld();const front=(cam.position.z-g.position.z)*-dir>.05,flat=innerWidth<innerHeight;
   const a=want&&ready&&front&&clear&&lay(tv,cam,1280,720,-SW/2,SY+SHH,SW);tv.className=a?'on':'';const b=want&&k>.7&&clear&&(flat||front&&lay(bar,cam,1280,104,-SW/2,SY-.03,SW));if(flat)bar.style.transform='';bar.className=(b?'on':'')+(flat?' flat':'');bar.querySelector('a').href='https://www.youtube.com/watch?v='+(v?.id||'')}};
 const[bp,bn,bc]=bar.querySelectorAll('button');bp.onclick=()=>me.next(-1);bn.onclick=()=>me.next(1);bc.onclick=()=>me.hide();
 return me}
