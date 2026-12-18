# Shadow length of every Even Yehuda building on the GovMap 2026 mosaic (reference only).
# For each footprint edge facing the shadow direction, march away from the wall and find where the
# dark shadow ends (adaptive threshold between shadow and lit ground). Output: px length per building.
import sys,math,json,numpy as np
sys.path.insert(0,sys.argv[1])
from geogm import *
A=load().astype(np.float32);H,W=A.shape[:2];V=A.mean(-1)
from scipy import ndimage as nd
Vs=nd.uniform_filter(V,3)
def edge_runs(b,ang,maxpx=120):
  P=[g2p(x,zz) for x,zz in b['P']];n=len(P);dx,dy=math.cos(ang),math.sin(ang);out=[]
  ar=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n))
  for i in range(n):
    a,c=P[i],P[(i+1)%n];ex,ey=c[0]-a[0],c[1]-a[1];L=math.hypot(ex,ey)
    if L<4:continue
    nx,ny=(ey/L,-ex/L) if ar>0 else (-ey/L,ex/L)
    if nx*dx+ny*dy<.6:continue
    for t in np.linspace(.25,.75,max(2,int(L/4))):
      x,y=a[0]+ex*t,a[1]+ey*t
      prof=[]
      for s in range(maxpx):
        xi,yi=int(x+dx*s),int(y+dy*s)
        if xi<0 or yi<0 or xi>=W or yi>=H:break
        prof.append(Vs[yi,xi])
      if len(prof)<20:continue
      p=np.array(prof);d0=np.percentile(p[:max(6,len(p)//6)],20)   # shadow level near the wall
      lit=np.percentile(p,80)
      if lit-d0<25:continue
      th=d0+.5*(lit-d0);dk=p<th
      # first index (after 1 px) where it stays lit for 3 px
      s0=next((k for k in range(1,len(p)) if dk[k]),None)
      if s0 is None or s0>6:continue
      e=s0
      while e<len(p)-3 and not (not dk[e] and not dk[e+1] and not dk[e+2]):e+=1
      out.append(e)
  return out
if __name__=='__main__':
  mode=sys.argv[2]
  if mode=='sweep':
    apts=[b for b in BL if b['k']==1][:150]
    for deg in range(-30,35,5):
      a=math.radians(deg);m=[np.median(r) for b in apts if (r:=edge_runs(b,a))]
      print(deg,len(m),round(float(np.median(m)),2))
  else:
    ang=math.radians(float(mode));res=[]
    for i,b in enumerate(BL):
      r=edge_runs(b,ang);res.append([round(float(np.median(r)),1),len(r),round(float(np.percentile(r,75)),1)] if len(r)>=2 else None)
      if i%500==0:print(i,file=sys.stderr)
    json.dump(res,open(sys.argv[3],'w'))
