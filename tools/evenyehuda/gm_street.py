#!/usr/bin/env python3
"""v146: what every street of Even Yehuda is paved with, measured on the GovMap 2026 orthophoto (Survey of Israel; reference only, never shipped).

Per road of eydata D.R: the median colour of its sidewalks (centre line of the sidewalk polygons, both sides, shade / green / cars rejected) and
of its asphalt (between axis and kerb). Red pavers have R/B > 1.2, cream-grey ones are neutral; asphalt brightness = age (new dark, old grey).
Output src/ext/eystreet.js: EYSTR = [[paver class, asphalt level 0..100] per road]   paver class: 0 unknown, 1 red, 2 cream/grey, 3 half red (mixed bricks)
Run from the repo root: python3 tools/evenyehuda/gm_street.py [--write]
"""
import sys, math, json
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
exec(open('tools/evenyehuda/gm_fp.py').read().split("src = open(FN")[0])
src = open('src/ext/eydata.js', encoding='utf-8').read(); D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); BX = D['box']
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k + 1]; o.append((BX[0] + x / 10, BX[2] + z / 10))
    return o
A = np.asarray(Image.open(IMG).convert('RGB')); H, W = A.shape[:2]
K = 3  # raster at 1/3 px
def mask(polys):
    m = np.zeros((H, W), np.uint8)
    for p in polys:
        t = np.zeros((1, 1), np.uint8); rs = [np.array([g2p(*q) for q in dec(r)]) for r in p]
        a = np.floor(np.min([r.min(0) for r in rs], 0)).astype(int) - 2; b = np.ceil(np.max([r.max(0) for r in rs], 0)).astype(int) + 3
        a = np.maximum(a, 0); b = np.minimum(b, [W, H]); 
        if (b <= a).any(): continue
        t = np.zeros((b[1] - a[1], b[0] - a[0]), np.uint8); cv2.fillPoly(t, [np.round((r - a) * 16).astype(np.int32) for r in rs], 1, shift=4)
        m[a[1]:b[1], a[0]:b[0]] |= t
    return m
MS = mask(D['SW']); MR = mask(D['RA']); p0 = g2p(3400, -750); p1 = g2p(3500, -750); MPP = 100 / (p1[0] - p0[0])
MR[MS > 0] = 0
B3 = cv2.GaussianBlur(A, (3, 3), 0).astype(np.float32)
DR = {0, 1, 2, 3, 4, 5, 6, 7, 14, 15}; out = []; det = []
for ri, r in enumerate(D['R']):
    P = dec(r[2]); w = D['RW'][r[0]] ; sw = []; as_ = []
    if r[0] in DR:
        for (ax, az), (bx, bz) in zip(P, P[1:]):
            L = math.hypot(bx - ax, bz - az)
            if L < .5: continue
            ux, uz = (bx - ax) / L, (bz - az) / L
            for s in np.arange(0, L, 1.5):
                x, z = ax + ux * s, az + uz * s
                for sg in (-1, 1):
                    run = []
                    for o in np.arange(1.2, 14, .4):
                        px, py = g2p(x - uz * o * sg, z + ux * o * sg); i, j = int(px), int(py)
                        if not (0 <= i < W and 0 <= j < H): break
                        if MS[j, i]: run.append((i, j))
                        elif run: break
                        elif MR[j, i] and o < w / 2 - .8: as_.append(B3[j, i])
                    if len(run) >= 2: i, j = run[len(run) // 2]; sw.append(B3[j, i])
    def med(v):
        if len(v) < 8: return None
        v = np.array(v); l = v.mean(1); ok = (l > 95) & (v[:, 1] < v[:, 0] * 1.06); v = v[ok]
        return np.median(v, 0) if len(v) >= 6 else None
    a, b = med(sw), None
    if len(as_) >= 8:
        v = np.array(as_); l = v.mean(1); sat = v.max(1) - v.min(1); v = v[(l > 60) & (l < 190) & (sat < 45)]
        if len(v) >= 6: b = np.median(v, 0)
    rb = float(a[0] / a[2]) if a is not None else 0
    # cream / grey pavers are bright and hardly redder than green (הנוטר, photographed: 1.07 at 146); red bricks are darker or clearly redder
    cream = a is not None and a.mean() > 138 and a[0] / a[1] < 1.075
    out.append([0 if a is None else 2 if cream else 1 if rb > 1.17 else 3, 0 if b is None else int(round(float(b.mean())))])
    det.append((ri, rb, None if a is None else a.astype(int).tolist(), out[-1][1], len(sw)))
rbs = np.array([d[1] for d in det if d[1]]); asl = np.array([o[1] for o in out if o[1]])
print('roads', len(out), 'with sidewalk', len(rbs), 'R/B pct', np.round(np.percentile(rbs, [5, 15, 30, 50, 70, 85, 95]), 2), 'asph', np.percentile(asl, [5, 25, 50, 75, 95]))
import collections; print(collections.Counter(o[0] for o in out))
for ri in (2063, 2079, 2076, 1105, 1104, 2204, 2150, 2159, 2110, 2085, 1078, 1076, 1086, 1041, 1010, 1225, 1240, 1254): print(ri, D['N'][D['R'][ri][1]] if D['R'][ri][1] >= 0 else '-', det[ri][1:])
# v152: one paving style per street, from its measured hue (same-name roads together): 1 cream-grey 2 yellow sand 3 dusty red + cream 4 mixed bricks 5 red 6 salmon 7 deep red-brown
G = collections.defaultdict(list)
for ri, rb, c, _, n in det:
    if c and n >= 8: G[D['R'][ri][1] if D['R'][ri][1] >= 0 else 'r%d' % ri].append((n, c))
SC = {}
for k, v in G.items():
    n = sum(a for a, _ in v)
    if n < 14: continue
    c = sum(np.array(b, float) * a for a, b in v) / n; rg, gb, l = c[0] / c[1], c[1] / c[2], c.mean()
    SC[k] = (1 if rg < 1.075 and gb <= 1.13 else 2 if rg < 1.085 else 3 if rg < 1.112 else 4 if rg < 1.135 else 5 if rg < 1.165 else 6 if l > 138 else 7, round(rg, 3), round(gb, 3), round(l), n)
print('styles', collections.Counter(v[0] for v in SC.values()))
for ri, o in enumerate(out): q = SC.get(D['R'][ri][1] if D['R'][ri][1] >= 0 else 'r%d' % ri); o.append(q[0] if q else 0)
json.dump({(D['N'][k] if isinstance(k, int) else k): v for k, v in SC.items()}, open('data/raw/govmap/street_style.json', 'w'), ensure_ascii=False)
json.dump(det, open('data/raw/govmap/street_det.json', 'w'))
if '--write' in sys.argv:
    open('src/ext/eystreet.js', 'w').write('// generated by tools/evenyehuda/gm_street.py: [paver class, asphalt brightness, paving style 1..7] per road of EYD.R\nconst EYSTR=' + json.dumps(out, separators=(',', ':')) + ';\n')
