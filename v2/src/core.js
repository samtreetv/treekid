// The shared engine: renderer, glyph matter, mirror floors, and the picture pass that breaks worlds into glyphs.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {hooks} from './v1.js';
export {T};
export const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let sd=7;export const seed=s=>{sd=s},rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296},rr=(a,b)=>a+(b-a)*rnd();
export const PHONE=matchMedia('(pointer:coarse)').matches,CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canvas=document.querySelector('#c');
export const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NoToneMapping;R.info.autoReset=false;
export const clock={t:0};export const uT={value:0};
export const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c};
export const ct=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=PHONE?4:8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
let env;export const environment=()=>{if(!env){const p=new T.PMREMGenerator(R);env=p.fromScene(new RoomEnvironment(),.03).texture;p.dispose()}return env};
export const pause=()=>new Promise(r=>setTimeout(r,0));

// ---- glyphs: many languages, like HIGHERGLYPH
export const GL=[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,'-/&:+?!()×".padEnd(64,' ')];
export const atlas=(()=>{const t=new T.CanvasTexture(cnv(1024,1024,x=>{x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 96px "Hiragino Sans","Noto Sans CJK JP","Yu Gothic","PingFang SC","Apple SD Gothic Neo","DejaVu Sans Mono",sans-serif';GL.forEach((g,i)=>x.fillText(g,(i%8+.5)*128,((i>>3)+.5)*128+4))}));t.flipY=false;t.anisotropy=2;return t})();

// points of matter. They breathe, and they lean away from whoever floats near.
export const push={value:new T.Vector4(0,-99,0,1.7)};
const res={value:1000};
export function glyphPts(P,C,Z,o={}){const n=P.length/3,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P instanceof Float32Array?P:new Float32Array(P),3));g.setAttribute('col',new T.BufferAttribute(new Uint8Array(C),3,true));g.setAttribute('sz',new T.BufferAttribute(new Float32Array(Z),1));const G=new Uint8Array(n);for(let i=0;i<n;i++)G[i]=rnd()*64;g.setAttribute('gi',new T.BufferAttribute(G,1));
 const m=new T.ShaderMaterial({uniforms:{A:{value:atlas},gain:{value:o.gain||1},fog:{value:o.fog||0},uT,amp:{value:o.amp??.02},uRes:res,uPush:push},transparent:true,depthWrite:!!o.solid,blending:o.solid?T.NormalBlending:T.AdditiveBlending,
 vertexShader:`attribute vec3 col;attribute float sz,gi;varying vec3 vC;varying float vG,vP,vF;uniform float fog,uT,amp,uRes;uniform vec4 uPush;void main(){vC=col*col;float h=fract(gi*.618+position.x*3.1+position.z*1.7);vec3 p=position+amp*vec3(sin(uT*.7+h*40.),cos(uT*.6+h*50.),sin(uT*.5+h*60.));${o.push?'vec3 d=p-uPush.xyz;float l=length(d);p+=d/max(l,.05)*pow(max(0.,1.-l/uPush.w),2.)*1.5;':''}
  vG=gi;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float s=sz*uRes*.9/-v.z;vP=s;vF=exp(v.z*fog)*min(1.,s*s/4.);gl_PointSize=clamp(s,2.,${PHONE?48:90}.);}`,
 fragmentShader:`uniform sampler2D A;uniform float gain;varying vec3 vC;varying float vG,vP,vF;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.30,r)*(vP<5.?.6:.9);if(a<.05)discard;gl_FragColor=vec4(vC*gain*${o.solid?'1.':'vF'},a);}`});
 const p=new T.Points(g,m);p.frustumCulled=false;return p}

// ---- mirror floors (rendered at reduced size, blurred by the floor itself)
export function mirror(y=0){const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:PHONE?0:2}),mvp=new T.Matrix4(),c=new T.PerspectiveCamera(),plane=[new T.Plane(new T.Vector3(0,1,0),-y-.004)],F=new T.Matrix4().set(1,0,0,0,0,-1,0,2*y,0,0,1,0,0,0,0,1);c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;let sides=null;
 return {rt,uniforms:{tM:{value:rt.texture},mM:{value:mvp}},render(scene,cam,hide){const k=PHONE?.32:.5,w=Math.max(8,SZ.w*k|0),h=Math.max(8,SZ.h*k|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  cam.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(F);c.matrixWorld.copy(c.matrixWorldInverse).invert();mvp.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(c.matrixWorldInverse);
  for(const o of hide)o.visible=false;R.clippingPlanes=plane;const r0=res.value;res.value=h;R.setRenderTarget(rt);R.clear();R.render(scene,c);R.setRenderTarget(null);res.value=r0;R.clippingPlanes=[];for(const o of hide)o.visible=true}}}
export const MIRROR_GLSL=`uniform sampler2D tM;uniform mat4 mM;vec3 mirrorAt(vec3 wp,float blur){vec4 q=mM*vec4(wp,1.);vec2 u=q.xy/q.w;vec3 s=vec3(0.);float t=0.;for(int i=-1;i<=1;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i)*.0025,float(j)*.0068)*blur;float w=exp(-float(i*i)*.3-float(j*j)*.2);s+=min(texture2D(tM,u+o).rgb,vec3(4.))*w;t+=w;}return s/t;}`;

// ---- the picture pass
export const SZ={w:8,h:8,pr:1,max:1};
const mk=s=>new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:s});
const MS=PHONE?2:4,rA=mk(MS),rB=mk(MS),frozen=mk(0),b1=[mk(0),mk(0)],b2=[mk(0),mk(0)],g0=mk(0),g1=[mk(0),mk(0)],g2=[mk(0),mk(0)];
const qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blit=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
const mBr=new T.ShaderMaterial({vertexShader:VS,uniforms:{t:{value:null},k:{value:1}},depthTest:false,fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k*.7,k*1.3,l),1.);}'});
const mBl=new T.ShaderMaterial({vertexShader:VS,uniforms:{t:{value:null},d:{value:new T.Vector2()}},depthTest:false,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}'});
const mCopy=new T.ShaderMaterial({vertexShader:VS,uniforms:{t:{value:null}},depthTest:false,fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}'});
/* STILL 7, LIVE.
   A front crosses the screen. Behind it: world A, then A cut into tiles, then A spelled in glyphs, then the other side.
   kind 0: other side is world B (it re-forms glyph → tile → picture).  1: other side is raw matter (points).  2: whole world spelled in glyphs. */
const mFin=new T.ShaderMaterial({vertexShader:VS,depthTest:false,uniforms:{tA:{value:null},tB:{value:null},b1:{value:null},b2:{value:null},g0:{value:null},g1:{value:null},g2:{value:null},glow:{value:0},G:{value:atlas},tW:{value:null},grid:{value:new T.Vector2(1,1)},uT,front:{value:-1},kind:{value:0},px:{value:new T.Vector2()},cell:{value:20},expo:{value:1},expoA:{value:1},bloom:{value:.2},era:{value:0},eraA:{value:0},dir:{value:1},vig:{value:.2},inv:{value:0},cross:{value:0},iVP:{value:new T.Matrix4()},cp:{value:new T.Vector3()}},fragmentShader:`uniform float inv,cross;uniform mat4 iVP;uniform vec3 cp;
 uniform sampler2D tA,tB,b1,b2,g0,g1,g2,G;uniform float glow;bool fl=false;uniform sampler2D tW;uniform vec2 grid;uniform float uT,front,kind,cell,expo,expoA,bloom,era,eraA,dir,vig;uniform vec2 px;varying vec2 v;float gm(){float a=0.;vec2 e=px.y/900.*vec2(1.)/px;for(int i=0;i<8;i++){float t=float(i)*.7854;a+=texture2D(g0,v+vec2(cos(t),sin(t))*e*(i%2==0?9.:4.5)).a;}return smoothstep(.45,1.,a/8.);}
 float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 vec3 srgb(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}vec3 tone(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p>s){float e=1.-s;float q=1.-e*e/(p+e-s);c*=q/p;float g=1.-1./(d*(p-q)+1.);c=mix(c,vec3(q),g);}return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
 vec3 TN(vec3 c){return fl?srgb(c):tone(c);}
 vec3 look(sampler2D t,vec2 u,float ex,float e){fl=e<-1.5;if(fl)e=-e-2.;else if(e<-.5)return texture2D(t,u).rgb; // era 1: early web, few colours, big dots. era 3: oil film
  if(e>.5&&e<1.5){vec2 c=vec2(floor(px.x/px.y*190.),190.);vec2 q=(floor(u*c)+.5)/c;vec3 k=TN(texture2D(t,q).rgb*ex);vec2 m=floor(u*c);vec2 a=mod(floor(m*.5),2.),b=mod(m,2.);float d=(fract(b.x*.5+b.y*b.y*.75)+.25*fract(a.x*.5+a.y*a.y*.75))-.47;return floor(clamp(k+d*.2,0.,1.)*5.+.5)/5.;}
  vec3 k=texture2D(t,u).rgb;
  if(e>2.5){float s=.0035+.002*sin(uT+u.y*9.);k.r=texture2D(t,u+vec2(s,0.)).r;k.b=texture2D(t,u-vec2(s,0.)).b;k=TN(k*ex);float l=dot(k,vec3(.3,.6,.1));vec3 o=.5+.5*cos(6.283*(l*1.1+u.x*.5-u.y*.4+uT*.05+vec3(0.,.33,.67)));return mix(k,k*(.55+.9*o),.6);}
  return TN(k*ex);}
 vec3 avg(sampler2D t,vec2 c,float ex,float e){vec2 d=cell/px*.25;return (look(t,c+d,ex,e)+look(t,c-d,ex,e)+look(t,c+vec2(d.x,-d.y),ex,e)+look(t,c+vec2(-d.x,d.y),ex,e))*.25;}
 vec3 glyph(vec2 id,vec2 f,vec3 c,float r){float g=floor(texture2D(tW,(id+.5)/grid).r*255.+.5);if(g>62.5)return vec3(0.);float l=dot(c,vec3(.3,.6,.1)),z=mix(.62,1.12,smoothstep(.05,.7,l));vec2 q=(vec2(f.x,1.-f.y)-.5)/z+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec3(0.);vec2 u=(vec2(mod(g,8.),floor(g/8.))+q)/8.;float a=texture2D(G,u).r;return c*a*1.6+a*.10;}
 vec3 tile(vec2 f,vec3 c){vec2 b=step(vec2(.07),f)*step(f,vec2(.93));return c*b.x*b.y;}
 void main(){vec2 P=v*px,id=floor(P/cell),f=fract(P/cell),cc=(id+.5)*cell/px;vec3 o;
  float r=h(id),s=n(id*.11+vec2(uT*.13,-uT*.09))*.65+n(id*.27-uT*.07)*.35;vec2 q=vec2(dir>0.?cc.x:1.-cc.x,cc.y);
  float t=front-(1.-(q.x+q.y*.35)/1.35)-.0+(s-.5)*.42; // below 0: still A
  if(kind<.5){
   if(t<0.)o=look(tA,v,expoA,eraA);else if(t<.1)o=tile(f,avg(tA,cc,expoA,eraA));else if(t<.24){float k=(t-.1)/.14;o=r>k*.8?glyph(id,f,avg(tA,cc,expoA,eraA),r):vec3(0.);}
   else if(t<.38){float k=(t-.24)/.14;o=r<k?glyph(id,f,avg(tB,cc,expo,era),r):vec3(0.);}else if(t<.48)o=tile(f,avg(tB,cc,expo,era));else o=look(tB,v,expo,era);
  }else if(kind<1.5){vec3 m=look(tB,v,expo,0.);
   if(t<0.)o=look(tA,v,expoA,eraA);else if(t<.12)o=tile(f,avg(tA,cc,expoA,eraA));else if(t<.36&&r>(t-.12)*3.6)o=glyph(id,f,avg(tA,cc,expoA,eraA),r);else o=m;
  }else{if(t<0.)o=look(tA,v,expoA,eraA);else if(t<.12)o=tile(f,avg(tA,cc,expoA,eraA));else{vec3 k=avg(tA,cc,expoA,eraA);float l=dot(k,vec3(.3,.6,.1));o=r<smoothstep(.02,.3,l)+.15?glyph(id,f,k,r):vec3(0.);}}
  vec2 gp=floor(P/max(1.,px.y/900.));float fv=0.;vec3 fa=vec3(0.);
  // the pyramid is a force field: whatever you see through its skin is inverted, from inside looking out and from outside looking in
  if(inv>.001){vec4 fp=iVP*vec4(v*2.-1.,1.,1.);vec3 d=normalize(fp.xyz/fp.w-cp);const float S=2.15,H=2.75;float tn=-1e4,tf=1e4;for(int i=0;i<4;i++){vec3 N=i==0?vec3(H,S,0.):i==1?vec3(-H,S,0.):i==2?vec3(0.,S,H):vec3(0.,S,-H);float a=dot(N,d),b=S*H-dot(N,cp);float k=b/a;if(a>0.)tf=min(tf,k);else tn=max(tn,k);}
   float tg=d.y<0.?-cp.y/d.y:1e4;bool ins=tn<0.&&tf>0.&&cp.y>0.;float hit=ins?(tg<tf?-1.:tf):(tn>0.&&tn<tf&&tn<tg?tn:-1.);
   if(hit>0.){vec3 p=cp+d*hit;float gr=h(gp+floor(uT*8.)*7.)-.5,rb=abs(abs(p.x)-abs(p.z))*.72,y=p.y/H;float rr2=length(p-vec3(cp.x,cp.y,cp.z)*(ins?1.:.0));
    float wv=sin(rr2*9.-uT*1.7+sin(p.y*3.+uT*.6)*1.4)*.5+.5;vec2 rf=normalize(v-.5+1e-4)*(wv-.5)*.010*(1.+3.*cross);vec3 c=(front<-.2&&kind>1.5)?look(tA,clamp(v+rf,0.,1.),expoA,eraA):o;
    c=1.-clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.35);float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(.80,.86,1.),vec3(1.,.955,.965),smoothstep(.45,1.,l));          // its shadows go blue, its light goes to warm paper
    float sk=pow(wv,6.)*(.10+.5*cross);c=mix(c,vec3(.957,.275,.486),clamp(sk*(1.-.4*l)+gr*.03,0.,.7));                                      // slow rings on the skin
    float rim=exp(-rb*9.)+exp(-p.y*7.)*.8+exp(-(1.-y)*H*5.);c=mix(c,vec3(.957,.275,.486),clamp(rim*.75+gr*.12*rim,0.,.94));c=mix(c,vec3(1.,.86,.88),smoothstep(.055,.012,rb)+smoothstep(.05,.01,p.y));
    fv=smoothstep(0.,1.,inv*1.6-.6*h(gp+40.));if(!ins&&glow>0.)fv*=1.-texture2D(g0,v).a; // the lit ones keep their own colour
   o=mix(o,c,fv);fa=vec3(.957,.275,.486)*rim*.10*fv;}}
  o+=fa+(1.-.9*fv)*(glow>0.?1.-.85*gm():1.)*(texture2D(b1,v).rgb+texture2D(b2,v).rgb*1.2)*bloom*(.45+1.1*h(gp+3.))*(kind<.5?smoothstep(.3,.5,t)+step(t,0.):1.);
  if(glow>0.){vec3 a=texture2D(g1,v).rgb*.42+texture2D(g2,v).rgb*1.25;a*=glow*(.86+.28*h(gp+9.))*(1.-.86*gm())*(kind<.5?smoothstep(.3,.5,t):kind>1.5?1.-smoothstep(-.05,.1,t)*.7:1.);o=1.-(1.-min(o,vec3(1.)))*(1.-clamp(a,0.,.92));}
  vec2 w=v-.5;o*=1.-vig*dot(w,w)*1.6;o+=(h(P+fract(uT)*91.)-.5)*.018;gl_FragColor=vec4(o,1.);}`});
const F=mFin.uniforms;
export function size(){const w=innerWidth,h=innerHeight;SZ.max=PHONE?Math.min(devicePixelRatio||1,1.6):Math.min(devicePixelRatio||1,1.5);SZ.pr=Math.min(SZ.pr||SZ.max,SZ.max);R.setPixelRatio(1);SZ.w=Math.round(w*SZ.pr);SZ.h=Math.round(h*SZ.pr);R.setSize(SZ.w,SZ.h,false);for(const t of[rA,rB,frozen])t.setSize(SZ.w,SZ.h);g0.setSize(SZ.w>>1,SZ.h>>1);for(const t of g1)t.setSize(SZ.w>>2,SZ.h>>2);for(const t of g2)t.setSize(SZ.w>>4,SZ.h>>4);for(const t of b1)t.setSize(SZ.w>>2,SZ.h>>2);for(const t of b2)t.setSize(SZ.w>>4,SZ.h>>4);F.px.value.set(SZ.w,SZ.h);F.cell.value=Math.max(9,Math.round(Math.max(SZ.h/54,SZ.w/96*(w<h?1.9:1))));res.value=SZ.h}
SZ.pr=0;size();SZ.pr=SZ.max;size();
export const drawWorld=(w,to)=>{w.cam.aspect=innerWidth/innerHeight;w.cam.updateProjectionMatrix();w.before&&w.before();R.setRenderTarget(to);R.clear();R.render(w.scene,w.cam)};
// keep the last frame exactly as it was on screen, so the break-up starts from what you were seeing
export const freeze=(w,st)=>picture(w,st,frozen);
// what the letters say: each thing spells its own words, line by line
export const WORDS={text:'',boxes:null};let tw=null,twT=-1;
function spell(w){const gx=Math.ceil(SZ.w/F.cell.value),gy=Math.ceil(SZ.h/F.cell.value);if(!tw||tw.image.width!==gx||tw.image.height!==gy){tw=new T.DataTexture(new Uint8Array(gx*gy),gx,gy,T.RedFormat);tw.unpackAlignment=1;tw.minFilter=tw.magFilter=T.NearestFilter;twT=-1}F.tW.value=tw;F.grid.value.set(gx,gy);if(Math.abs(uT.value-twT)<.12&&twT>=0)return;twT=uT.value;const d=tw.image.data,ix=c=>{const i=GL.indexOf(c);return i<0||c===' '?63:i},put=(t,x0,y0,x1,y1)=>{let i=0;const W=x1-x0;for(let y=y0;y<y1;y++){let x=x0;while(t[i%t.length]===' ')i++;while(x<x1){let e=t.indexOf(' ',i%t.length);if(e<0)e=t.length;const k=i%t.length,len=e-k;if(x>x0&&x+len>x1&&len<=W)break;for(let q=0;q<len&&x<x1;q++,x++)d[(gy-1-y)*gx+x]=ix(t[k+q]);i+=len+1;x++}}};d.fill(63);put(WORDS.text,0,0,gx,gy);const B=WORDS.boxes?WORDS.boxes(w):[];for(const[X,Y,a,b,t]of B){const k=SZ.w/innerWidth/F.cell.value,x0=Math.max(0,Math.round(X*k)),y0=Math.max(0,Math.round(Y*k)),x1=Math.min(gx,Math.round((X+a)*k)),y1=Math.min(gy,Math.round((Y+b)*k));if(x1-x0<9||y1-y0<2)continue;for(let y=y0;y<y1;y++)d.fill(63,(gy-1-y)*gx+x0,(gy-1-y)*gx+x1);put(t,x0,y0,x1,y1)}tw.needsUpdate=true}
// easter egg: walk under web 1 or web 3, then out through the glowing door, and that era comes with you
export const ERA={carry:0};
// one frame. st: {world, moving (0..1 or null), front, dir}
export function picture(w,st,to=null){if(st.moving!=null||st.front>-.24)spell(w);R.info.reset();let src;const X=st.moving!=null;F.expo.value=w.expo||1;{const e=w.eras?w.era:ERA.carry;F.era.value=w.flat?-2-e:e}F.bloom.value=w.bloom??.2;F.vig.value=w.vig??.2;F.dir.value=st.dir||1;
 if(X){drawWorld(w,rB);F.tA.value=frozen.texture;F.eraA.value=-1;F.tB.value=rB.texture;F.kind.value=0;F.front.value=lerp(-.25,1.75,st.moving);src=rB}
 else{const m=st.front>-.24;const deep=m&&w.matter;F.expoA.value=w.expo||1;F.eraA.value=F.era.value;if(!(deep&&st.front>1.5))drawWorld(w,rA);if(deep){const b=w.before;R.setRenderTarget(rB);R.clear();if(!b){}w.matterFrame&&w.matterFrame();R.render(w.matter,w.cam);F.expo.value=w.matterExpo||1}F.tA.value=rA.texture;F.tB.value=rB.texture;F.kind.value=deep?1:2;F.front.value=m?st.front:-1;src=deep&&st.front>.75?rB:rA}
 F.inv.value=X?0:(w.field?.inv||0);if(F.inv.value){F.cross.value=w.field.cross;F.iVP.value.copy(w.field.iVP);F.cp.value.copy(w.field.cp)} F.glow.value=w.glow||0;if(w.glow){const c=w.cam,bg=w.scene.background;w.scene.background=null;c.layers.set(1);R.setClearColor(0,0);R.setRenderTarget(g0);R.clear();R.render(w.scene,c);R.setClearColor(0,1);mCopy.uniforms.t.value=g0.texture;blit(mCopy,g1[0]);c.layers.set(0);w.scene.background=bg}
 mBr.uniforms.t.value=src.texture;mBr.uniforms.k.value=w.bright??.8;blit(mBr,b1[0]);
 const bl=(a,b)=>{const d=mBl.uniforms.d.value;mBl.uniforms.t.value=a.texture;d.set(1/a.width,0);blit(mBl,b);mBl.uniforms.t.value=b.texture;d.set(0,1/a.height);blit(mBl,a)};bl(...b1);mCopy.uniforms.t.value=b1[0].texture;blit(mCopy,b2[0]);bl(...b2);bl(...b2);if(w.glow){bl(...g1);mCopy.uniforms.t.value=g1[0].texture;blit(mCopy,g2[0]);bl(...g1);bl(...g2);bl(...g2);bl(...g2);F.g0.value=g0.texture;F.g1.value=g1[0].texture;F.g2.value=g2[0].texture}F.b1.value=b1[0].texture;F.b2.value=b2[0].texture;blit(mFin,to)}

// ---- walking, shared by three worlds
export const inp={keys:new Set(),sx:0,sy:0,up:false};hooks.closed=()=>inp.keys.clear();
export class Walker{constructor(o){Object.assign(this,{pos:new T.Vector3(),yaw:0,pitch:0,vy:0,eye:1.65,speed:3,g:9.81,bob:0},o)}
 // float to a point on the floor at twice the walking speed. Any key or the stick takes over
 float(dt,solid){const g=this.goal,dx=g.x-this.pos.x,dz=g.z-this.pos.z,d=Math.hypot(dx,dz);if(d<.14){this.goal=null;return}if(d<g.best-.03){g.best=d;g.t=0}else if((g.t+=dt)>.6){this.goal=null;return}const v=Math.min(d,this.speed*2*Math.min(1,Math.max(.12,d/(this.brake||.8)))*dt),p0=this.pos.clone();this.pos.x+=dx/d*v;this.pos.z+=dz/d*v;this.moved=true;solid(this.pos,p0)}
 step(dt,solid){const k=inp.keys,on=(...a)=>a.some(q=>k.has(q));if(this.goal){if(inp.sx||inp.sy||on('w','a','s','d','arrowup','arrowdown'))this.goal=null;else return this.float(dt,solid)}let s=(on('d')?1:0)-(on('a')?1:0)+inp.sx,f=(on('w','arrowup')?1:0)-(on('s','arrowdown')?1:0)+inp.sy;this.yaw-=((on('e','arrowright')?1:0)-(on('q','arrowleft')?1:0))*1.65*dt;const l=Math.hypot(s,f);if(l>1){s/=l;f/=l}const v=this.speed*(on('shift')?1.6:1)*dt,sy=Math.sin(this.yaw),cy=Math.cos(this.yaw);const x=this.pos.x+(f*sy-s*cy)*v,z=this.pos.z+(f*cy+s*sy)*v;const p0=this.pos.clone();this.pos.x=x;this.pos.z=z;this.moved=l>.02;solid(this.pos,p0);if(l>.05&&!this.vy)this.bob+=dt*this.speed*2.1}
 cam(c){c.position.copy(this.pos);c.position.y+=CALM?0:Math.sin(this.bob)*.012*this.eye;const cp=Math.cos(this.pitch);c.up.set(0,1,0);c.lookAt(c.position.x+Math.sin(this.yaw)*cp,c.position.y+Math.sin(this.pitch),c.position.z+Math.cos(this.yaw)*cp)}
 look(dx,dy){this.yaw-=dx*.0038;this.pitch=clamp(this.pitch-dy*.0038,-1.35,1.35)}}
export const fovFor=f=>innerWidth<innerHeight?clamp(2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.5,innerHeight/innerWidth*.78))*180/Math.PI,f,92):f;
const rc=new T.Raycaster(),nd=new T.Vector2();export const castFrom=(cam,x,y)=>{nd.set(x/innerWidth*2-1,1-y/innerHeight*2);cam.updateMatrixWorld();rc.setFromCamera(nd,cam);return rc};
