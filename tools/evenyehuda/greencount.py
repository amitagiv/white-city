#!/usr/bin/env python3
"""v158: trees per street, canopy and lawn in Even Yehuda, before | after, plus a cross-check of the ground classes against ESA WorldCover 2021 (10 m, CC BY 4.0).
python3 tools/evenyehuda/greencount.py <old eytrees.js> [new eytrees.js]"""
import sys, json, re, math, collections, numpy as np
exec(open('tools/evenyehuda/gm_fp.py').read().split("src = open(FN")[0])
import shapely
from shapely.strtree import STRtree
src = open('src/ext/eydata.js', encoding='utf-8').read(); D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); BX = D['box']
def dec(r):
    o = []; a = b = 0
    for i in range(0, len(r), 2): a += r[i]; b += r[i + 1]; o.append((BX[0] + a / 10, BX[2] + b / 10))
    return o
def trees(f): return np.array(json.loads(re.search(r't:(\[[\d,\-]+\])', open(f).read()).group(1))).reshape(-1, 3) / 10.
A = trees(sys.argv[1]); B = trees(sys.argv[2] if len(sys.argv) > 2 else 'src/ext/eytrees.js')
NM = D['N']
LN = collections.defaultdict(list)
for r in D['R']:
    n = NM[r[1]] if r[1] >= 0 else ''; g = r[2]
    if n and g: LN[n].append(shapely.LineString(dec(g)))
rows = []
for n, ls in LN.items():
    g = shapely.union_all([l.buffer(11) for l in ls]); shapely.prepare(g); L = sum(l.length for l in ls); c = lambda T: int(shapely.contains_xy(g, BX[0] + T[:, 0], BX[2] + T[:, 1]).sum())
    rows.append((c(B) - c(A), n, L, c(A), c(B)))
rows.sort(reverse=True); print('trees %d -> %d, canopy %.1f -> %.1f ha' % (len(A), len(B), (A[:, 2] ** 2).sum() * math.pi / 1e4, (B[:, 2] ** 2).sum() * math.pi / 1e4))
print('streets with a name: %d, trees within 11 m of their axis %d -> %d (per 100 m: %.1f -> %.1f)' % (len(rows), sum(r[3] for r in rows), sum(r[4] for r in rows), 100 * sum(r[3] for r in rows) / sum(r[2] for r in rows), 100 * sum(r[4] for r in rows) / sum(r[2] for r in rows)))
for r in rows[:25]: print('  %-28s %5.0f m  %3d -> %3d' % (r[1], r[2], r[3], r[4]))
# land cover in the town outline: our 3 m classes and crowns against the satellite map (10 m, needs data/raw/canopy/wc.npy = lon 34.86..34.905, lat 32.25..32.295)
wc = np.load('data/raw/canopy/wc.npy'); g = re.search(r'EYGND=\{w:(\d+),h:(\d+),r:"([^"]*)"', open('src/ext/eyground.js').read()); W, H_ = int(g[1]), int(g[2])
G = np.zeros((H_, W), np.uint8)
for j, row in enumerate(g[3].split('|')):
    i = 0
    for c, n in re.findall(r'([A-Z])([0-9a-z]*)', row): n = int(n, 36) if n else 1; G[j, i:i + n] = ord(c) - 65; i += n
ys, xs = np.mgrid[0:H_, 0:W]; X = BX[0] + (xs + .5) * 3; Z = BX[2] + (ys + .5) * 3
town = shapely.union_all([shapely.Polygon(dec(b[8])).buffer(25) for b in D['B'][:D['NIN']] if len(b[8]) >= 6]).buffer(0); shapely.prepare(town); IN = shapely.contains_xy(town, X, Z)
lon = LON0 + (X - XC) / KX; lat = LAT0 - (Z - ZC) / KZ; ci = ((lon - 34.86) / (.045 / wc.shape[1])).astype(int); cj = ((32.295 - lat) / (.045 / wc.shape[0])).astype(int); ok = IN & (ci >= 0) & (cj >= 0) & (ci < wc.shape[1]) & (cj < wc.shape[0])
C = wc[np.clip(cj, 0, wc.shape[0] - 1), np.clip(ci, 0, wc.shape[1] - 1)]
u = G[ok & (G > 0)]; print('ground of the town (unbuilt cells): lawn %.0f %%, dry grass %.0f %%, soil and sand %.0f %%, paving %.0f %%' % tuple(100 * np.isin(u, k).mean() for k in ([1], [2], [3, 4, 7], [5])))
import cv2
def cover(T):
    M = np.zeros((H_ * 2, W * 2), np.uint8)
    for x, z, r in T: cv2.circle(M, (int(x / 1.5), int(z / 1.5)), max(1, int(round(r / 1.5))), 1, -1)
    return cv2.resize(M.astype(np.float32), (W, H_), interpolation=cv2.INTER_AREA)
for n, T in (('before', A), ('after', B)):
    c = cv2.blur(cover(T), (4, 4)); print('  %s: our crown cover where the satellite says trees %.0f %%, grass %.0f %%, built %.0f %%, bare %.0f %%' % (n, *(100 * c[ok & (C == k)].mean() for k in (10, 30, 50, 60))))
print('  satellite classes in the town: ' + ', '.join('%s %.0f %%' % (n, 100 * (C[ok] == k).mean()) for n, k in (('trees', 10), ('grass', 30), ('crops', 40), ('built', 50), ('bare', 60))))
for n, k in (('trees', 10), ('grass', 30), ('built', 50), ('bare', 60)): q = G[ok & (C == k) & (G > 0)]; print('  satellite %-5s -> ours: lawn %.0f %%, dry grass %.0f %%, soil %.0f %%, paving %.0f %%' % (n, *(100 * np.isin(q, v).mean() for v in ([1], [2], [3, 4, 7], [5]))))
