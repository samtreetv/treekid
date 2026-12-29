// Beings: one solid glowing colour each. Inside, the same colour goes deeper and paler in grain. They glide; their feet never quite arrive.
import {T,uT,smooth} from './core.js';import {LOOK,AIR} from './airbrush.js';import {N,I,O,LO,SZ,D} from './being.js';
let geo;async function body(){if(geo)return geo;const b=await new Response(new Blob([Uint8Array.from(atob(D),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),p=new Uint16Array(b,0,N*3),n=new Int8Array(b,N*6,N*3),l=new Int8Array(b,N*9,N),P=new Float32Array(N*3);for(let i=0;i<N*3;i++)P[i]=p[i]/65535*SZ[i%3]+LO[i%3];geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(n,3,true));geo.setAttribute('limb',new T.BufferAttribute(Float32Array.from(l),1));geo.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(O,O+I*2)),1));return geo}
export const LIGHTS={blue:'#58b4ee',pink:'#ff6f9c',teal:'#7fd0c8'}; // the last version's own blue, pink and teal
let seedN=0;
export async function makeBeing(colour){const G=await body(),g=new T.Group(),go={value:0},up={value:1},col={value:new T.Color()},id={value:(seedN++)*2.4};g.rotation.order='YXZ';
 const m=new T.Mesh(G,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...LOOK,go,up,uT,col,id},vertexShader:`attribute float limb;uniform float go,up,uT,id;varying float hy;varying vec3 w,n,q;vec3 rx(vec3 p,float y,float a){float c=cos(a),s=sin(a);p.y-=y;return vec3(p.x,p.y*c-p.z*s+y,p.y*s+p.z*c);}
  void main(){vec3 p=position;q=position;float low=clamp(1.-p.y/1.15,0.,1.),ar=step(.5,abs(limb))*step(abs(limb),1.5)*smoothstep(.19,.29,abs(p.x));
   p=rx(p,1.50,(.03+.24*go+.03*sin(uT*.9+id))*ar);p.x*=1.-.05*low;                      // the robe hangs, a little closed at the hem
   // the sway: shoulders and hips turn against each other, and one slow wave runs down the whole body
   {float s=uT*1.15+id,top=smoothstep(.95,1.45,p.y),k=(.07+.10*go)*sin(s)*(top*1.-(1.-top)*.7*smoothstep(.2,.95,p.y)),c=cos(k),q=sin(k);p.xz=vec2(p.x*c+p.z*q,-p.x*q+p.z*c);
    float wv=sin(s-(1.6-p.y)*2.3);p.x+=wv*(.014+.030*low+.016*go)*smoothstep(1.95,1.2,p.y);p.y+=p.x*.045*sin(s)*top;p.z+=cos(s*.8-(1.6-p.y)*2.)*(.008+.026*low);}
   p.z-=go*(low*low*.62+low*.12);                                                       // the hem trails
   p.xz*=1.+.35*(1.-up)*low;p.y-=(1.-up)*2.05;hy=p.y+.12;                                 // up out of the floor
   w=(modelMatrix*vec4(p,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform vec3 col;uniform float uT,id,up;varying float hy;varying vec3 w,n,q;${AIR}void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float f=1.-abs(dot(N,V)),g=gr(),r=h2(gq()+31.);
   float feet=min(smoothstep(.02,.62,q.y),mix(smoothstep(.0,.75,hy),1.,step(.999,up)));if(r>feet*1.05)discard;            // feet dissolve into grain
   if(r>1.12-smoothstep(.80,1.,f)*.85)discard;                            // and so does the edge: no outline
   float breath=.5+.5*sin(uT*1.3+id);vec3 h=q-vec3(0.,1.36,0.);float core=exp(-dot(h,h)*7.);
   float t=.20+.42*pow(f,1.35)+.30*(dot(N,normalize(vec3(.35,.8,.45)))*.5+.5)+core*(.16+.08*breath)-.16*(1.-feet)+g*.125;   // one long quiet gradient
   vec3 deep=col*mix(.40,.54,dot(col,vec3(.33)))+vec3(-.02,-.01,.03);vec3 pale=mix(col,vec3(1.),.62);
   vec3 c=mix(deep,col,smoothstep(.22,.62,t));c=mix(c,pale,smoothstep(.66,1.12,t)*.85);gl_FragColor=vec4(fin(c),1.);}`}));m.layers.enable(1);m.frustumCulled=false;g.add(m);
 let u=1;const b={g,go,col,want:1,get up(){return u},set up(v){u=v;up.value=smooth(0,1,v);g.visible=v>0},
  // materialise: rise(dt) moves towards want, 1 standing, 0 gone
  rise(dt){if(u!==b.want)b.up=u<b.want?Math.min(1,u+dt/3.2):Math.max(0,u-dt/2.4);return u},h:.12,set(c){col.value.set(c).convertLinearToSRGB()},face:0,
  // glide: hover, lean into the drift, turn slowly
  glide(x,z,vx,vz,dt,s=1){const sp=Math.hypot(vx,vz);go.value+=(Math.min(1,sp/2)-go.value)*(1-Math.exp(-dt*3));if(sp>.12)b.turn(Math.atan2(vx,vz),dt,4.5);g.position.set(x,(b.h+.035*Math.sin(uT.value*1.1+id.value))*s,z);g.rotation.set(.10*go.value,b.face,.03*Math.sin(uT.value*1.15+id.value+.6));g.scale.setScalar(s)},
  turn(a,dt,k=2){const d=((a-b.face+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;b.face+=d*(1-Math.exp(-dt*k))}};b.set(colour);return b}
