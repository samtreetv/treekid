# Sculpts the island as one smooth body (distance field → mesh), then bakes soft contact shade and soft sun into it.
import numpy as np,gzip,base64,json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
import fast_simplification as fs
H=.085;lo=np.array([-16.2,-7.6,-10.8]);hi=np.array([16.2,7.4,10.8]);n=np.ceil((hi-lo)/H).astype(int)
X,Y,Z=[a.astype('f4') for a in np.meshgrid(*[lo[i]+np.arange(n[i])*H for i in range(3)],indexing='ij')]
mn=np.minimum;mx=np.maximum
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def rbox(cx,cy,cz,w,h,d,r):
  qx=abs(X-cx)-w/2+r;qy=abs(Y-cy)-h/2+r;qz=abs(Z-cz)-d/2+r
  return np.sqrt(mx(qx,0)**2+mx(qy,0)**2+mx(qz,0)**2)+mn(mx(qx,mx(qy,qz)),0)-r
def ell(cx,cy,cz,a,b,c):
  k0=np.sqrt(((X-cx)/a)**2+((Y-cy)/b)**2+((Z-cz)/c)**2);k1=np.sqrt(((X-cx)/a**2)**2+((Y-cy)/b**2)**2+((Z-cz)/c**2)**2)+1e-6;return k0*(k0-1)/k1
def roof(cx,cz,w,d,y0,h,p=2.3):  # swollen mansard: footprint shrinks along a curve
  t=np.clip((Y-y0)/h,0,1);s=h*.62*(1-(1-t**p)**(1/p)) if True else 0
  qx=abs(X-cx)-(w/2-s)+.45;qz=abs(Z-cz)-(d/2-s)+.45
  side=np.sqrt(mx(qx,0)**2+mx(qz,0)**2)+mn(mx(qx,qz),0)-.45
  return mx(side*.8,mx(y0-Y,Y-(y0+h)))
# platform: a soft slab with a heavy, swollen belly
slab=rbox(0,-.55,0,31,1.3,20,.6)
belly=ell(-1.2,-1.0,0,12.5,5.6,8.2);belly=mx(belly,Y+.6)
base=smin(slab,belly,1.6)
# palace: one building in three parts
wings=[(-5.2,-7.4,13,3.3),(-5.2,7.4,13,3.3),(-13,0,3.4,11.2)];pav=[(1.1,-7.4),(1.1,7.4),(-13,0),(-13,-7.4),(-13,7.4)]
P=np.full_like(X,9)
for x,z,w,d in wings:
  P=mn(P,rbox(x,1.5,z,w,3.0,d,.10));P=mn(P,rbox(x,2.98,z,w+.3,.22,d+.3,.1));P=mn(P,rbox(x,1.52,z,w+.12,.12,d+.12,.055));P=smin(P,roof(x,z,w+.05,d+.05,3.05,1.35),.06)
for x,z in pav:
  w,d=(3.4,4.0);P=mn(P,rbox(x,1.95,z,w,3.9,d,.12));P=mn(P,rbox(x,2.98,z,w+.3,.2,d+.3,.09));P=mn(P,rbox(x,3.92,z,w+.34,.24,d+.34,.11));P=smin(P,roof(x,z,w+.05,d+.05,4.0,2.1,2.0),.08);P=smin(P,ell(x,6.02,z,.5,.34,.7),.35)
# garden
gx=8.4;G=np.full_like(X,9)
for sx in(-1,1):
  for sz in(-1,1):
    cx=gx+sx*3.5;cz=sz*4.8
    ring=np.abs(np.maximum(abs(X-cx)-2.2,abs(Z-cz)-2.95))-.13;q=np.sqrt(mx(ring,0)**2+mx(abs(Y-.3)-.18,0)**2)-.09;G=mn(G,q)
    r=np.sqrt((X-cx)**2+(Z-cz)**2)
    for k in range(3):G=mn(G,np.sqrt((r-(.42+k*.46))**2+(Y-.16)**2)-.125)
    for a,b in((-1.6,-2.3),(1.6,-2.3),(-1.6,2.3),(1.6,2.3)):
      x,z=cx+a,cz+b;t=ell(x,1.12,z,.52,.66,.52) if (a*b*sx*sz>0) else smin(ell(x,.85,z,.5,.5,.5),ell(x,1.45,z,.26,.85,.26),.35)
      G=mn(G,smin(t,np.sqrt((X-x)**2+(Z-z)**2+mx(abs(Y-.3)-.3,0)**2)-.07,.12))
r=np.sqrt((X-gx)**2+Z**2);rim=np.sqrt((r-1.72)**2+(Y-.16)**2)-.17;W=np.sqrt(mx(r-1.62,0)**2+mx(abs(Y-.14)-.03,0)**2)-.02
base2=smin(base,rim,.12)
D=mn(mn(base2,P),mn(G,W));print(D.shape)
v,f,_,_=marching_cubes(D,0,spacing=(H,H,H));print('raw',len(v),len(f))
v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=210000,agg=3);print('cut',len(v),len(f))
co=(v/H).T;s=lambda F,c:map_coordinates(F,c,order=1,mode='nearest')
def grad(c,e=.75):
  g=np.stack([s(D,c+np.eye(3)[i][:,None]*e)-s(D,c-np.eye(3)[i][:,None]*e) for i in range(3)]);return g/(np.linalg.norm(g,axis=0)+1e-9)
N=grad(co);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);flip=(fn*N.T[f[:,0]]).sum(1).mean()<0
if flip:f=f[:,::-1]
ao=np.ones(len(v))
for d,w in((.15,.9),(.35,.7),(.8,.5),(1.6,.34),(2.8,.22)):ao*=1-w*np.clip(1-s(D,co+N*(d/H))/d,0,1)*.8
L=np.array([.46,.78,-.42]);L/=np.linalg.norm(L);sh=np.ones(len(v));t=.12
for _ in range(60):
  h=s(D,co+(N*.06+L[:,None]*t)/H);pos=(v.T+lo[:,None]+L[:,None]*t);ins=np.all((pos.T>lo)&(pos.T<hi),1);sh=np.where(ins,np.minimum(sh,np.clip(.5+h*5/t,0,1)),sh);t+=.16
ids=np.argmin(np.stack([s(base2,co),s(P,co)-.004,s(G,co)-.004,s(W,co)-.01]),0)
p=np.round((v+lo-np.array([-17,-8,-12]))/np.array([34,16,24])*65535).astype('<u2');nn=np.round(N.T*127).astype('i1')
o=np.argsort(f.min(1));f=f[o];rm=np.full(len(v),-1);order=[];
uniq,first=np.unique(f.reshape(-1),return_index=True);order=uniq[np.argsort(first)];rm[order]=np.arange(len(order));f=rm[f];p=p[order];nn=nn[order];ao=ao[order];sh=sh[order];ids=ids[order]
parts=[np.diff(p.astype('i4'),axis=0,prepend=0).astype('<i2') if False else np.diff(p.astype('<u2'),axis=0,prepend=np.zeros((1,3),'<u2')).astype('<u2').T.copy(),nn.T.copy(),np.round(ao*255).astype('u1'),np.round(sh*255).astype('u1'),ids.astype('u1'),np.diff(f.reshape(-1).astype('<i4'),prepend=0).astype('<i4')]
b=b'';m=[]
for a in parts:
  while len(b)%4:b+=b'\0'
  m.append([len(b),a.size]);b+=a.tobytes()
g=gzip.compress(b,9);print('verts',len(p),'tris',len(f),'gz KB',len(g)//1024,'ids',np.bincount(ids))
open('src/body.js','w').write('export const M='+json.dumps(m)+';export const B="'+base64.b64encode(g).decode()+'";')
