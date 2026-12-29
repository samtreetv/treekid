// The project's look: airbrush on ink-black. Forms are made of light; hot pink burns past its own edge; everything carries print grain.
import {T} from './core.js';
const C=c=>({value:new T.Color(c)});
export const LOOK={mode:{value:1},xr:{value:0},cInk:C('#060607'),cBlue:C('#2f74ad'),cDeep:C('#123a78'),cTeal:C('#5fb0ac'),cLime:C('#c3dc86'),cPink:C('#f4467c'),cRose:C('#ff9db4'),cPlum:C('#7a1c4a'),cLilac:C('#929bdc'),cPaper:C('#e4e9e6'),px:{value:1},sun:{value:new T.Vector3(.46,.78,-.42).normalize()},side:{value:new T.Vector3(.80,.38,-.46).normalize()}};
for(const k in LOOK)if(LOOK[k].value.isColor)LOOK[k].value.convertLinearToSRGB(); // painted in screen colour, like ink
export const AIR=`uniform vec3 cInk,cBlue,cDeep,cTeal,cLime,cPink,cRose,cPlum,cLilac,cPaper,sun,side;uniform float px,mode,xr;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 gq(){return floor(gl_FragCoord.xy/px);}
float gr(){vec2 q=gq();return h2(q)+h2(q+17.3)+h2(q*1.7+5.1)-1.5;}
float gr2(){return h2(gq()+91.)-.5;}
vec3 fin(vec3 c){c+=gr2()*.055*(.35+c);return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 body(float hue,float lit,float edge){float g=gr();float l=lit+g*.13;vec3 c=mix(cBlue,cTeal,smoothstep(.45,.95,hue+g*.10));c=mix(c,cLime,smoothstep(.88,1.25,hue+g*.10)*.8);c=mix(c,mix(cTeal,vec3(.86,.95,.9),.35),smoothstep(.62,1.,edge+g*.1)*.55);c=mix(cDeep,c,smoothstep(.22,.62,l));return mix(cInk,c,smoothstep(.02,.40,l));}
vec3 ghost(float f,float ao,float warm){float g=gr();float e=pow(f,2.1)+ (1.-ao)*.42;vec3 c=mix(cInk,cDeep*.8,smoothstep(.12,.40,e+g*.10));c=mix(c,vec3(.24,.60,.82),smoothstep(.34,.80,e+g*.12));c=mix(c,vec3(.62,.86,.93),smoothstep(.86,.99,f));return mix(c,cPink*1.02,warm*smoothstep(.18,.6,e+.25+g*.14));}
float box2(vec2 p,vec2 h){vec2 d=abs(p)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float arch(vec2 p,float w,float h){return min(box2(p-vec2(0.,h*.5),vec2(w,h*.5)),length(p-vec2(0.,h))-w);}
// a window: hot pink, plum heart, pale foot, one cut line of light
vec3 lamp(vec2 p,float w,float h,float e){float g=gr();float t=p.y/(h+w);vec3 c=mix(cPink,cPlum,smoothstep(.62,.0,length((p-vec2(0.,(h+w)*.52))/vec2(w*1.15,(h+w)*.42))+g*.14)*.75);c=mix(c,cRose,smoothstep(.30,.02,t+g*.12)*.85);c=mix(c,cRose,smoothstep(w*.62,w*.40,length(p-vec2(0.,h+w*.12))+g*.02)*.45);float ln=smoothstep(.022,.006,abs(e+.018))+smoothstep(.016,.004,abs(p.x-w*.62+.03*t))*step(e,0.)*.8;return mix(c,vec3(1.,.86,.88),clamp(ln,0.,1.)*.8);}`;
