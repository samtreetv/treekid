// A storm outside Denon's windows, in super slow motion. Light swells, never flickers. Rain fades in over 45 seconds.
import {T,clamp,smooth,CALM} from './core.js';
export const ST={bolt:{value:0},bz:{value:20}};
export const STORM=`uniform float bolt,bz;const vec3 cBolt=vec3(.80,1.,.92);float storm(float z){return bolt*(.38+.62*exp(-pow(abs(z-bz)*.075,1.5)));}`;
let f=null,wait=5,A=null,k=0;const R=(a,b)=>a+Math.random()*(b-a);
const swell=(t,at,up,dn)=>t<at?0:t<at+up?smooth(0,1,(t-at)/up):Math.exp(-(t-at-up)/dn);
// one strike: two or three slow swells, drifting from window to window
function strike(z){const n=Math.random()<.5?2:3,l=[];let at=0;for(let i=0;i<n;i++){l.push([at,R(.9,1.5),R(1.5,2.6),i===n-1?1:R(.4,.7)]);at+=R(1.1,2)}f={t:0,l,z0:z+R(-3,9),v:R(-1.6,1.6),p:CALM?.4:R(.8,1),told:0,end:at+13};thunder(R(2.2,4),f.p)}
function sound(){const s=window.apollonSound,ac=s?.ac;if(!ac||ac.state!=='running')return null;if(A)return A;const sr=ac.sampleRate,N=sr*7|0,w=ac.createBuffer(2,N,sr),b=ac.createBuffer(2,N,sr);
 for(let c=0;c<2;c++){const W=w.getChannelData(c),B=b.getChannelData(c);let q=0;for(let i=0;i<N;i++){const r=Math.random()*2-1;W[i]=r;q=(q+.02*r)/1.02;B[i]=q*3.5}const X=sr*.4|0;for(const D of[W,B])for(let i=0;i<X;i++){const a=i/X;D[i]=D[i]*Math.sqrt(a)+D[N-X+i]*Math.sqrt(1-a)}}
 const out=ac.createGain();out.gain.value=0;out.connect(s.out);const loop=(buf,end,types)=>{const n=ac.createBufferSource();n.buffer=buf;n.loop=true;n.loopEnd=end;let o=n;const g=ac.createGain();for(const[t,fr,q]of types){const x=ac.createBiquadFilter();x.type=t;x.frequency.value=fr;x.Q.value=q;o.connect(x);o=x}o.connect(g);g.connect(out);n.start();return g},E=7-.4;
 const rain=loop(w,E,[['highpass',350,.4],['lowpass',1500,.3]]),wind=loop(b,E,[['bandpass',210,.6]]);rain.gain.value=.05;wind.gain.value=.16;for(const[g,fr,d]of[[rain,.07,.014],[wind,.043,.08]]){const o=ac.createOscillator(),m=ac.createGain();o.frequency.value=fr;m.gain.value=d;o.connect(m).connect(g.gain);o.start()}
 return A={ac,out,b}}
function thunder(after,p){const a=sound();if(!a||k<.05)return;const{ac,out,b}=a,t=ac.currentTime+after,n=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;n.playbackRate.value=.6;l.type='lowpass';l.frequency.setValueAtTime(70,t);l.frequency.linearRampToValueAtTime(210,t+1.6);l.frequency.exponentialRampToValueAtTime(55,t+11);
 g.gain.setValueAtTime(0,t);let u=t;for(const[d,v]of[[1.4,.9],[1.1,.45],[1.3,.75],[1.8,.35],[1.6,.5],[4.5,0]]){u+=d;g.gain.linearRampToValueAtTime(v*p*.9,u)}n.connect(l).connect(g).connect(out);n.start(t,Math.random()*5);n.stop(u+.1)}
export const Storm={ST,
 // z: where you stand. on(z) is called once at the height of each strike
 tick(dt,z,on){k=Math.min(1,k+dt/45);const a=sound();if(a)a.out.gain.setTargetAtTime(k*k,a.ac.currentTime,.4);
  if(!f){wait-=dt;if(wait<0)strike(z);ST.bolt.value*=Math.exp(-dt);return}
  f.t+=dt;let b=0;for(const[at,u,d,v]of f.l)b=Math.max(b,v*swell(f.t,at,u,d));ST.bolt.value+=(b*f.p-ST.bolt.value)*(1-Math.exp(-dt*7));ST.bz.value=f.z0+f.v*f.t;if(!f.told&&f.t>2.4){f.told=1;on&&on()}if(f.t>f.end){f=null;wait=R(11,26)}},
 strike,leave(){k=0;f=null;wait=4;ST.bolt.value=0;if(A)A.out.gain.setTargetAtTime(0,A.ac.currentTime,1.2)},get level(){return k}};
