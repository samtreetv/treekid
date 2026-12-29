# The being: one smooth standing body, with the limb each point belongs to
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
# contrapposto: hips slide over the standing leg, shoulders tip the other way, the spine makes one long S
X0,Y0,Z0=X,Y,Z
bell=lambda y,c,w:np.exp(-((y-c)/w)**2)
X=X0-.034*bell(Y0,.98,.24)+.016*bell(Y0,1.45,.20)-.010*bell(Y0,1.85,.14)
Y=Y0+X0*(.13*bell(Y0,.98,.17)-.10*bell(Y0,1.48,.15))
Z=Z0-.022*bell(Y0,1.38,.20)+.020*bell(Y0,1.12,.14)
T=smin(ell((0,1.405,0),(.186,.185,.110)),ell((0,1.10,0),(.126,.21,.088)),.14)              # chest into a narrow waist
T=smin(T,ell((0,.985,-.004),(.134,.095,.098)),.07)                                         # hips
T=smin(T,cone((-.185,1.520,-.006),(.185,1.520,-.006),.050,.050),.075)                      # the yoke: broad, level shoulders
for s in(-1,1):T=smin(T,cone((s*.05,1.625,-.012),(s*.175,1.545,-.010),.030,.040),.05)      # slope from the neck
T=smin(T,cone((0,1.53,-.012),(0,1.70,.004),.050,.044),.045)
hd=smin(ell((0,1.822,.010),(.080,.108,.098)),ell((0,1.755,.030),(.054,.068,.064)),.05);T=smin(T,hd,.03)
A=np.full_like(X,9);L=np.full_like(X,9)
for s in(-1,1):
  eb,wr=((s*.292,1.225,-.045),(s*.268,.972,.040)) if s>0 else ((s*.298,1.228,-.034),(s*.290,.965,.022))
  a=smin(ell((s*.228,1.500,-.004),(.064,.080,.064)),cone((s*.232,1.48,-.004),eb,.056,.042),.05);a=smin(a,cone(eb,wr,.043,.028),.03);a=smin(a,ell((wr[0]-s*.006,wr[1]-.075,wr[2]+.018),(.022,.072,.036)),.035);A=np.minimum(A,a)
hip=lambda s:(s*.078,.98,0)
def leg(s,kn,an,toe):
  l=smin(cone(hip(s),kn,.090,.054),cone(kn,an,.055,.030),.045);l=smin(l,ell((kn[0]*.6+an[0]*.4,kn[1]*.62+an[1]*.38,kn[2]*.6+an[2]*.4-.022),(.044,.115,.048)),.05);return smin(l,cone(an,toe,.032,.018),.04)
L=np.minimum(leg(1,(.072,.535,.012),(.060,.125,-.030),(.062,.005,.050)),leg(-1,(-.108,.545,.062),(-.112,.150,-.020),(-.122,.030,.055)))   # one leg carries, one is easy; toes point down
D=smin(smin(T,L,.055),A,.04);X,Y,Z=X0,Y0,Z0
v,f,_,_=marching_cubes(D,0,spacing=(H,)*3);v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=17000,agg=3);co=(v/H).T
s=lambda F,c:map_coordinates(F,c,order=1,mode='nearest');e=.8
N=np.stack([s(D,co+np.eye(3)[i][:,None]*e)-s(D,co-np.eye(3)[i][:,None]*e) for i in range(3)]);N/=np.linalg.norm(N,axis=0)+1e-9
fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
if (fn*N.T[f[:,0]]).sum(1).mean()<0:f=f[:,::-1]
w=v+lo;k=np.argmin(np.stack([s(T,co),s(A,co),s(L,co)]),0);limb=np.where(k==0,0,np.where(k==1,1,2)*np.sign(w[:,0]))
p=np.round((w-lo)/(hi-lo)*65535).astype('<u2');b=b''.join([p.tobytes(),np.round(N.T*127).astype('i1').tobytes(),limb.astype('i1').tobytes()]);b+=b'\0'*(-len(b)%2);o=len(b);b+=f.reshape(-1).astype('<u2').tobytes()
g=gzip.compress(b,9);print(len(v),len(f),len(g)//1024,'KB');open('src/being.js','w').write(f'export const N={len(v)},I={f.size},O={o},LO={lo.tolist()},SZ={(hi-lo).tolist()},D="{base64.b64encode(g).decode()}";')
