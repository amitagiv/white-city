"""v190: ICT-FaceKit (github.com/ICT-VGL/ICT-FaceKit, MIT) -> ict.npz. In an empty folder: git clone it as r/, then python3 <repo>/tools/chars/ictload.py; then scanfit.py in the same folder writes scanhead.npz (copy it next to scan.py)"""
import numpy as np,sys
def obj(p,uv=False):
    V=[];F=[];T=[];FT=[];g=None;G=[]
    for l in open(p):
        if l[:2]=='v ':V.append(l.split()[1:4])
        elif uv and l[:3]=='vt ':T.append(l.split()[1:3])
        elif uv and l[:2]=='f ':
            q=[x.split('/') for x in l.split()[1:]];F.append([int(x[0])-1 for x in q]);FT.append([int(x[1])-1 for x in q]);G.append(g)
        elif uv and l[:6]=='usemtl':g=l.split()[1]
    return np.array(V,float),F,np.array(T,float),FT,G
if __name__=='__main__':
    import glob
    from concurrent.futures import ProcessPoolExecutor
    V,F,T,FT,G=obj('r/FaceXModel/generic_neutral_mesh.obj',True);fs=sorted(glob.glob('r/FaceXModel/identity*.obj'))
    with ProcessPoolExecutor(4) as e:I=[r[0] for r in e.map(obj,fs)]
    import collections;print(V.shape,len(F),collections.Counter(G),len(fs),V.min(0),V.max(0))
    np.savez_compressed('ict.npz',V=V,I=np.array(I,np.float32)-V[None].astype(np.float32),F=np.array([f if len(f)==4 else f+[-1] for f in F]),FT=np.array([f if len(f)==4 else f+[-1] for f in FT]),T=T,G=np.array(G))
