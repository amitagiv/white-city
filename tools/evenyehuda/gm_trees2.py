#!/usr/bin/env python3
"""v158: trees the v96 pass missed (olive groves, grey-green street trees). A crown is added only where two sources agree: plant colour + leafy texture on the cached
GovMap 2026 orthophoto (reference only, never shipped) and a canopy of 2.5 m or more on the Meta / WRI height map v2 (CC BY 4.0), away from every known crown, roof
and road.  python3 tools/evenyehuda/gm_trees2.py [--sheet out.jpg] [--write]  -> src/ext/eytrees2.js  (run after canopy.py works)"""
import sys; ARG = sys.argv[1:]; sys.argv = ['x']
exec(open('tools/evenyehuda/canopy.py').read().split("H = np.zeros")[0])
import shapely; from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); S = .5
def dec(rr):
    o = []; a = b = 0
    for k in range(0, len(rr), 2): a += rr[k]; b += rr[k + 1]; o.append((BX[0] + a / 10, BX[2] + b / 10))
    return o
EY = shapely.Polygon(dec(D['EY'][0][0])); ex0, ez0, ex1, ez1 = EY.bounds; W = int((ex1 - ex0) / S); Hh = int((ez1 - ez0) / S)
def ras(polys):   # even-odd fill of [ring, ring..] lists
    M = np.zeros((Hh, W), bool)
    for rings in polys:
        im = Image.new('1', (W, Hh)); d = ImageDraw.Draw(im)
        xs = [((a - ex0) / S, (b - ez0) / S) for a, b in rings[0]]
        if len(xs) < 3: continue
        x0, x1 = min(p[0] for p in xs), max(p[0] for p in xs); y0, y1 = min(p[1] for p in xs), max(p[1] for p in xs)
        if x1 < 0 or y1 < 0 or x0 > W or y0 > Hh: continue
        a0, b0, a1, b1 = max(0, int(x0)), max(0, int(y0)), min(W, int(x1) + 2), min(Hh, int(y1) + 2); acc = np.zeros((b1 - b0, a1 - a0), bool)
        for r_ in rings:
            if len(r_) < 3: continue
            t_ = Image.new('1', (a1 - a0, b1 - b0)); ImageDraw.Draw(t_).polygon([((a - ex0) / S - a0, (b - ez0) / S - b0) for a, b in r_], fill=1); acc ^= np.array(t_)
        M[b0:b1, a0:a1] |= acc
    return M
gx = ex0 + (np.arange(W) + .5) * S; gz = ez0 + (np.arange(Hh) + .5) * S
lo = LON0 + (gx - XC) / KX; la = LAT0 - (gz - ZC) / KZ
cx = np.clip(((np.radians(lo) * R - t.c) / t.a + best[1]).astype(int), 0, A.shape[1] - 1); cy = np.clip(((R * np.arcsinh(np.tan(np.radians(la))) - t.f) / t.e + best[2]).astype(int), 0, A.shape[0] - 1)
CAN = nd.maximum_filter(A, 3)[np.ix_(cy, cx)]
im = Image.open(IMG).convert('RGB'); a, b = g2p(ex0, ez0), g2p(ex1, ez1); P = np.asarray(im.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))).resize((W, Hh), Image.BOX)).astype(np.float32)
Lm = P.mean(-1); m = nd.uniform_filter(Lm, 5); sd = np.sqrt(np.maximum(nd.uniform_filter(Lm * Lm, 5) - m * m, 0)); u = lambda q: nd.uniform_filter(q, 3)
veg = (u(2 * P[..., 1] - P[..., 0] - P[..., 2]) > 1) & (u(P[..., 1] - P[..., 2]) > 2) & (u(P[..., 0] - P[..., 1]) < 6) & (m < 118) & (m > 38) & (sd > 5)
cov = np.zeros((Hh, W), bool); im2 = Image.fromarray(cov); d2 = ImageDraw.Draw(im2)
for a_, b_, r_ in zip(x, z, r):
    q = (r_ + .6) / S; u_, v_ = (a_ - ex0) / S, (b_ - ez0) / S; d2.ellipse((u_ - q, v_ - q, u_ + q, v_ + q), fill=1)
cov = np.array(im2)
roads = nd.binary_erosion(ras([[dec(q) for q in p] for p in D['RA']]), iterations=3)
ins = ras([[list(EY.exterior.coords)]])
M = veg & (CAN >= 2.5) & ~cov & ~roads & ins
M = nd.binary_closing(nd.binary_opening(M, iterations=1), iterations=1); print('uncovered canopy %.0f m2 of %.0f' % (M.sum() * S * S, ((CAN >= 2.5) & ins).sum() * S * S))
DT = nd.distance_transform_edt(M) * S; lab, k = nd.label(M); out = []
for i, s in enumerate(nd.find_objects(lab)):
    d = DT[s] * (lab[s] == i + 1)
    while d.max() >= 1.1:
        j = d.argmax(); yy, xx = divmod(j, d.shape[1]); v = min(4.5, d.flat[j]); out.append((ex0 + (s[1].start + xx + .5) * S, ez0 + (s[0].start + yy + .5) * S, v * 1.15, CAN[s[0].start + yy, s[1].start + xx]))
        Y, X_ = np.ogrid[:d.shape[0], :d.shape[1]]; d[(Y - yy) ** 2 + (X_ - xx) ** 2 <= (v * 1.5 / S) ** 2] = 0
print('new trees', len(out))
json.dump([[round(float(v), 2) for v in q] for q in out], open('/tmp/t2.json', 'w'))
if '--sheet' in ARG:
    N = np.array(out); sel = np.random.RandomState(5).choice(len(N), 20, False); sh = Image.new('RGB', (1500, 1200))
    for k, j in enumerate(sel):
        X, Z = N[j, :2]; a = g2p(X - 15, Z - 15); b = g2p(X + 15, Z + 15); u = im.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))).resize((300, 300)); dr = ImageDraw.Draw(u)
        for q, col in [(np.c_[x, z, r], (255, 255, 255)), (N[:, :3], (255, 0, 0))]:
            for w in np.nonzero(np.hypot(q[:, 0] - X, q[:, 1] - Z) < 21)[0]: c_ = ((q[w, 0] - X + 15) * 10, (q[w, 1] - Z + 15) * 10); e = q[w, 2] * 10; dr.ellipse((c_[0] - e, c_[1] - e, c_[0] + e, c_[1] + e), outline=col)
        sh.paste(u, (300 * (k % 5), 300 * (k // 5)))
    sh.save(ARG[ARG.index('--sheet') + 1])
if '--write' in ARG:
    from shapely import STRtree
    BP = [shapely.Polygon(v).buffer(0) for v in (dec(b_[8]) for b_ in D['B']) if len(v) > 2]
    TR = STRtree(BP); N = np.array(out); d_, i_ = __import__('scipy.spatial', fromlist=['x']).cKDTree(np.c_[x, z]).query(N[:, :2], k=5); gap = (d_ - r[i_] - N[:, 2:3]).min(1)
    keep = (N[:, 2] >= 1.7) | ((N[:, 2] >= 1.3) & (gap > .8)); keep &= np.array([not len(TR.query(shapely.Point(p[:2]).buffer(.5), 'intersects')) for p in N]); N = N[keep]
    s_ = open('src/ext/eytrees.js', encoding='utf-8').read(); old = json.loads(re.search(r't:(\[[\d,\-]+\])', s_).group(1)); add = [int(round(v)) for p in N for v in ((p[0] - BX[0]) * 10, (p[1] - BX[2]) * 10, p[2] * 10)]
    open('src/ext/eytrees.js', 'w', encoding='utf-8').write(s_.replace(json.dumps(old, separators=(',', ':')), json.dumps(old + add, separators=(',', ':')), 1).replace('/* Even', '/* +%d v158 (gm_trees2.py) Even' % len(N), 1)); print('added', len(N), 'of', len(out))
