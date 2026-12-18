# Tree mask for the GovMap 2026 mosaic: a small classifier on GovMap colour/texture features, trained with the
# Esri-based trees.mask() as (noisy) labels on the same pixel grid. Reference only.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/home/user/white-city/tools/evenyehuda');import trees
Image.MAX_IMAGE_PIXELS=None
def feats(a):
  a=a.astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2];V=a.max(-1);mn=a.min(-1);S=(V-mn)/np.maximum(V,1)
  L=a.mean(-1);m=nd.uniform_filter(L,5);sd=np.sqrt(np.maximum(nd.uniform_filter(L*L,5)-m*m,0))
  exg=2*G-R-B;gb=G-B;rg=R-G
  F=[R,G,B,V,S,exg,gb,rg,sd,nd.uniform_filter(exg,7),nd.uniform_filter(V,7),nd.uniform_filter(sd,9)]
  return np.stack(F,-1)
def train(gm,es,n=400000,seed=0):
  from sklearn.ensemble import HistGradientBoostingClassifier
  t,_=trees.mask(es);F=feats(gm);H,W=t.shape;r=np.random.default_rng(seed);iy=r.integers(0,H,n);ix=r.integers(0,W,n)
  X=F[iy,ix];y=t[iy,ix];c=HistGradientBoostingClassifier(max_iter=120).fit(X,y);return c
def predict(c,gm,step=1024):
  H,W=gm.shape[:2];out=np.zeros((H,W),np.float32)
  for y in range(0,H,step):
    y0=max(0,y-16);y1=min(H,y+step+16);F=feats(gm[y0:y1]);p=c.predict_proba(F.reshape(-1,F.shape[-1]))[:,1].reshape(y1-y0,W)
    out[y:min(H,y+step)]=p[y-y0:y-y0+min(step,H-y)]
  return out
if __name__=='__main__':
  gm=np.asarray(Image.open(sys.argv[1]).convert('RGB'));es=np.asarray(Image.open(sys.argv[2]).convert('RGB'))
  c=train(gm,es);p=predict(c,gm);np.save(sys.argv[3],(p*255).astype(np.uint8));print('tree frac',(p>.5).mean())
