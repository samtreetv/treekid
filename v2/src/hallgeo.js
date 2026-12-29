// Unpacks v1's hall and turns any of it into matter.
import {T,rnd,rr,pause} from './core.js';
import {META,HALL,POSTERS,ARTS} from './hall.js';
import vaultURL from './vault.js';
import {KP,makePlate} from './v1.js';
export {ARTS};
const G={};let ready;
export const loadHall=()=>ready||(ready=(async()=>{
 const raw=Uint8Array.from(atob(HALL),c=>c.charCodeAt(0));const buf=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const get=k=>{const[o,n,d]=META[k];return new {u1:Uint8Array,i1:Int8Array,u2:Uint16Array,i4:Int32Array}[d](buf,o,n)};
 const pos=a=>{const n=a.length/3,o=new Float32Array(n*3),off=[6,.5,2];for(let i=0;i<n;i++)for(let k=0;k<3;k++)o[i*3+k]=a[k*n+i]/65535*56-off[k];return o};const inter=(a,c,A)=>{const n=a.length/c,o=new A(a.length);for(let i=0;i<n;i++)for(let k=0;k<c;k++)o[i*c+k]=a[k*n+i];return o};
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(pos(get('p')),3));sg.setAttribute('normal',new T.BufferAttribute(inter(get('n'),3,Int8Array),3,true));sg.setAttribute('col',new T.BufferAttribute(inter(get('c'),4,Uint8Array),4,true));const di=get('i'),ix=new Uint32Array(di.length);let a=0;for(let i=0;i<di.length;i++)ix[i]=a+=di[i];sg.setIndex(new T.BufferAttribute(ix,1));G.solid=sg;G.cut=META.cut;
 for(const k of['vault','frieze','ornament','window','skylight','sky']){const g=new T.BufferGeometry(),u=get(k+'U'),n=u.length/2,uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=(u[i]-8192)/4096;uv[i*2+1]=(u[n+i]-8192)/4096}g.setAttribute('position',new T.BufferAttribute(pos(get(k+'P')),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(inter(get(k+'N'),3,Int8Array),3,true));G[k]=g}
 G.vaultImg=new Image();G.vaultImg.src=vaultURL;await G.vaultImg.decode();
 G.posters=POSTERS.map(([art,name,f])=>{const n=f.length/5,p=[],u=[];for(let i=0;i<n;i++){p.push(f[i*5],f[i*5+1],f[i*5+2]);u.push(f[i*5+3],f[i*5+4])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return {art,name,g,p,u}});return G})());
// v1 prints its posters at runtime; do it a few at a time
const plates={};let printing;
export const printPlates=(on)=>printing||(printing=(async()=>{for(const s of KP.sections){plates['section:'+s.id]=await makePlate({...s},true);on&&on('section:'+s.id);await pause()}for(const n of KP.nodes){plates['kp:'+n.id]=await makePlate(n);on&&on('kp:'+n.id);await pause()}return plates})());
export const plate=k=>plates[k];
const px=im=>{const c=document.createElement('canvas');c.width=Math.min(200,im.width||im.naturalWidth);c.height=Math.round(c.width*(im.height||im.naturalHeight)/(im.width||im.naturalWidth));const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);return x.getImageData(0,0,c.width,c.height)};
// n points spread over the hall by area, coloured by what they came from
export function sample(N,W){const L=[];let tot=0;const add=(p,ix,cnt,w,colour)=>{for(let i=0;i<cnt;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2,A=[p[a*3],p[a*3+1],p[a*3+2]],B=[p[b*3]-A[0],p[b*3+1]-A[1],p[b*3+2]-A[2]],C=[p[c*3]-A[0],p[c*3+1]-A[1],p[c*3+2]-A[2]];tot+=Math.hypot(B[1]*C[2]-B[2]*C[1],B[2]*C[0]-B[0]*C[2],B[0]*C[1]-B[1]*C[0])*(typeof w==='function'?w(a):w);L.push([tot,A,B,C,a,b,c,colour])}};
 const sc=G.solid.attributes.col.array;add(G.solid.attributes.position.array,G.solid.index.array,G.solid.index.count,a=>{const m=sc[a*4+3];return m===230?W.relief:m===30?W.relief:m>=190?W.gold:W.wall},(a)=>{const m=sc[a*4+3];return [sc[a*4]/255,sc[a*4+1]/255,sc[a*4+2]/255].map(v=>v*(m>180?1:1.5))});
 const tex=(g,im,w,k)=>{const d=px(im),u=g.attributes.uv.array;add(g.attributes.position.array,null,g.attributes.position.count,w,(a,b,c,s,t)=>{const U=(1-s-t)*u[a*2]+s*u[b*2]+t*u[c*2],V=(1-s-t)*u[a*2+1]+s*u[b*2+1]+t*u[c*2+1],i=(Math.min(d.height-1,Math.max(0,V*d.height|0))*d.width+Math.min(d.width-1,Math.max(0,U*d.width|0)))*4;return [d.data[i]/255*k,d.data[i+1]/255*k,d.data[i+2]/255*k]})};
 tex(G.vault,G.vaultImg,W.vault,.95);for(const q of G.posters)if(q.img)tex(q.g,q.img,W.poster,1.15);
 if(W.floor)add([-4.2,0,0,4.2,0,0,4.2,0,50,-4.2,0,0,4.2,0,50,-4.2,0,50],null,6,W.floor,()=>[.5,.33,.2]);
 const P=new Float32Array(N*3),C=new Uint8Array(N*3);for(let q=0;q<N;q++){const t=rnd()*tot;let lo=0,hi=L.length-1;while(lo<hi){const d=lo+hi>>1;L[d][0]<t?lo=d+1:hi=d}const[,A,B,D,a,b,c,f]=L[lo];let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}for(let k=0;k<3;k++)P[q*3+k]=A[k]+u*B[k]+v*D[k];const c3=f(a,b,c,u,v);for(let k=0;k<3;k++)C[q*3+k]=Math.min(255,c3[k]*255)}return [P,C]}
