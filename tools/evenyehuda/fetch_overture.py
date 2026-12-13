import sys, io, re, json, requests, threading, concurrent.futures as cf
import pyarrow.parquet as pq, pyarrow as pa
B='https://overturemaps-us-west-2.s3.amazonaws.com/'
REL='release/2026-11-18.0/'
BB=(34.858,32.238,34.904,32.297)
S=requests.Session()
def keys(pref):
    out=[];tok=None
    while True:
        u=B+'?list-type=2&prefix='+pref+('&continuation-token='+requests.utils.quote(tok) if tok else '')
        t=S.get(u,timeout=60).text
        out+=re.findall(r'<Key>([^<]*)</Key>',t)
        m=re.search(r'<NextContinuationToken>([^<]*)',t)
        if not m: return [k for k in out if k.endswith('.parquet')]
        tok=m.group(1)
class RF(io.RawIOBase):
    def __init__(s,key):
        s.u=B+key; s.p=0; s.c={}
        import time
        for i in range(8):
            try: s.n=int(requests.head(s.u,timeout=60).headers['Content-Length']); break
            except Exception as e: time.sleep(2+i*3)
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s,o,w=0):
        s.p = o if w==0 else (s.p+o if w==1 else s.n+o); return s.p
    def size(s): return s.n
    def read(s,k=-1):
        if k<0: k=s.n-s.p
        if k==0: return b''
        for i in range(5):
            try:
                r=requests.get(s.u,headers={'Range':'bytes=%d-%d'%(s.p,s.p+k-1)},timeout=120); d=r.content; break
            except Exception as e:
                err=e; import time; time.sleep(2+i*3)
        else: raise err
        s.p+=len(d); return d
    def readinto(s,b):
        d=s.read(len(b)); b[:len(d)]=d; return len(d)
def stats(md,rg,name):
    g=md.row_group(rg)
    for i in range(g.num_columns):
        c=g.column(i)
        if c.path_in_schema==name and c.statistics is not None and c.statistics.has_min_max: return c.statistics.min,c.statistics.max
def scan(key,cols):
    f=RF(key); pf=pq.ParquetFile(f); md=pf.metadata; hit=[]
    for rg in range(md.num_row_groups):
        a=stats(md,rg,'bbox.xmin'); b=stats(md,rg,'bbox.xmax'); c=stats(md,rg,'bbox.ymin'); d=stats(md,rg,'bbox.ymax')
        if not a: hit.append(rg); continue
        if a[0]>BB[2] or b[1]<BB[0] or c[0]>BB[3] or d[1]<BB[1]: continue
        hit.append(rg)
    tabs=[]
    for rg in hit:
        t=pf.read_row_group(rg,columns=cols)
        bb=t.column('bbox').to_pylist()
        m=[x['xmax']>=BB[0] and x['xmin']<=BB[2] and x['ymax']>=BB[1] and x['ymin']<=BB[3] for x in bb]
        t=t.filter(pa.array(m))
        if t.num_rows: tabs.append(t)
    return key,len(hit),tabs
if __name__=='__main__':
    typ=sys.argv[1]; cols=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
    ks=keys(REL+typ+'/'); print(typ,len(ks),'files',flush=True)
    T=[]
    with cf.ThreadPoolExecutor(4) as ex:
        for key,n,tabs in ex.map(lambda k:scan(k,cols),ks):
            if tabs: print(key[-60:],n,sum(t.num_rows for t in tabs),flush=True)
            T+=tabs
    out=sys.argv[3]
    if T:
        t=pa.concat_tables(T,promote=True) if len(T)>1 else T[0]
        pq.write_table(t,out); print('rows',t.num_rows)
    else: print('none')
