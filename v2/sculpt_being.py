# The being: a robed figure, hands together, hem open to the floor
import numpy as np,json,base64,gzip
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
import fast_simplification as fs
H=.0125;lo=np.array([-.62,-.06,-.36]);hi=np.array([.62,2.02,.40]);n=np.ceil((hi-lo)/H).astype(int)
X,Y,Z=[a.astype('f4') for a in np.meshgrid(*[lo[i]+np.arange(n[i])*H for i in range(3)],indexing='ij')]
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def ell(c,r):
  k0=np.sqrt(sum(((A-q)/s)**2 for A,q,s in zip((X,Y,Z),c,r)));k1=np.sqrt(sum(((A-q)/s**2)**2 for A,q,s in zip((X,Y,Z),c,r)))+1e-6;return k0*(k0-1)/k1
def cone(a,b,ra,rb):
  a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)

from scipy.interpolate import PchipInterpolator as PI
far=np.full_like(X,9);A=far.copy();L=far.copy();th=np.arctan2(Z,X)
def column(ys,a,b,fold=0,n=9,sx=None,sz=None):
  y=np.clip(Y,ys[0],ys[-1]);R=PI(ys,a)(y).astype('f4');Q=PI(ys,b)(y).astype('f4');cx=0 if sx is None else PI(ys,sx)(y);cz=0 if sz is None else PI(ys,sz)(y);x=X-cx;z=Z-cz
  t=np.arctan2(z/Q,x/R);w=1+fold*np.clip((1.25-Y)/1.0,0,1)*np.cos(t*n+Y*1.6);k=np.sqrt((x/(R*w))**2+(z/(Q*w))**2);d=(k-1)*np.minimum(R,Q)*.9
  return np.maximum(d,np.maximum(ys[0]-Y,Y-ys[-1]))
def headn(r=1,y=0,neck=.046):
  h=smin(ell((0,1.815+y,.012),(.084*r,.112*r,.100*r)),ell((0,1.745+y,.030),(.060*r,.075*r,.070*r)),.05);return h,cone((0,1.50,-.01),(0,1.70+y,.004),neck+.012,neck)
ys=[-.05,.25,.65,1.0,1.28,1.45,1.53,1.60,1.68]
T=column(ys,[.250,.232,.205,.192,.205,.222,.182,.092,.020],[.190,.175,.150,.132,.128,.120,.100,.068,.020],.045,8)
for s in(-1,1):T=smin(T,smin(cone((s*.165,1.43,.0),(s*.196,1.16,.045),.062,.062),cone((s*.196,1.16,.045),(s*.040,1.075,.150),.060,.034),.09),.09)
h,nk=headn();D=T=smin(smin(T,nk,.115),h,.045)
v,f,_,_=marching_cubes(D,0,spacing=(H,)*3);v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=17000,agg=3);co=(v/H).T
s=lambda F,c:map_coordinates(F,c,order=1,mode='nearest');e=.8
N=np.stack([s(D,co+np.eye(3)[i][:,None]*e)-s(D,co-np.eye(3)[i][:,None]*e) for i in range(3)]);N/=np.linalg.norm(N,axis=0)+1e-9
fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
if (fn*N.T[f[:,0]]).sum(1).mean()<0:f=f[:,::-1]
w=v+lo;k=np.argmin(np.stack([s(T,co),s(A,co),s(L,co)]),0);limb=np.where(k==0,0,np.where(k==1,1,2)*np.sign(w[:,0]))
p=np.round((w-lo)/(hi-lo)*65535).astype('<u2');b=b''.join([p.tobytes(),np.round(N.T*127).astype('i1').tobytes(),limb.astype('i1').tobytes()]);b+=b'\0'*(-len(b)%2);o=len(b);b+=f.reshape(-1).astype('<u2').tobytes()
g=gzip.compress(b,9);print(len(v),len(f),len(g)//1024,'KB');open('src/being.js','w').write(f'export const N={len(v)},I={f.size},O={o},LO={lo.tolist()},SZ={(hi-lo).tolist()},D="{base64.b64encode(g).decode()}";')
