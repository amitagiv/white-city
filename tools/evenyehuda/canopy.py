#!/usr/bin/env python3
"""v158: how tall the trees of Even Yehuda really are. Meta / WRI "High Resolution Canopy Height Maps" (CC BY 4.0, ~1.2 m pixels, 2018-2020 satellite photos),
tile 122112223 of s3://dataforgood-fb-data/forests/v1/alsgedi_global_v6_float/chm/ in data/raw/canopy/t2.tif, read at every tree of src/ext/eytrees.js.
  python3 tools/evenyehuda/canopy.py          compare with the game's heights
  python3 tools/evenyehuda/canopy.py --write  -> src/ext/eytreeh.js (one letter per tree: A = no measurement, B.. = 2 m, 3 m, ...)"""
import sys, json, math, re
import numpy as np, rasterio
from rasterio.windows import from_bounds
from scipy import ndimage as nd
exec(open('tools/evenyehuda/gm_fp.py').read().split("src = open(FN")[0])
src = open('src/ext/eydata.js', encoding='utf-8').read(); BX = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1])['box']
T = np.array(json.loads(re.search(r't:(\[[\d,\-]+\])', open('src/ext/eytrees.js').read()).group(1))).reshape(-1, 3) / 10.
x, z, r = BX[0] + T[:, 0], BX[2] + T[:, 1], T[:, 2]
lon = LON0 + (x - XC) / KX; lat = LAT0 - (z - ZC) / KZ; R = 6378137.
mx = np.radians(lon) * R; my = R * np.arcsinh(np.tan(np.radians(lat)))
f = rasterio.open('data/raw/canopy/t2.tif'); w = from_bounds(mx.min() - 30, my.min() - 30, mx.max() + 30, my.max() + 30, f.transform)
A = f.read(1, window=w).astype(float); t = f.window_transform(w); px = t.a * math.cos(math.radians(LAT0)); A[A > 60] = 0
def at(M, dx=0, dy=0):
    c = ((mx - t.c) / t.a + dx).astype(int); q = ((my - t.f) / t.e + dy).astype(int); return M[np.clip(q, 0, M.shape[0] - 1), np.clip(c, 0, M.shape[1] - 1)]
big = r > 2.5
best = max(((at(A, dx, dy)[big].mean(), dx, dy) for dx in range(-6, 7) for dy in range(-6, 7)))   # the map may sit a few metres off the 2026 photo
print('pixel %.2f m, shift %d,%d px, mean %.2f (0,0: %.2f)' % (px, best[1], best[2], best[0], at(A)[big].mean()))
H = np.zeros(len(r))
for k in (1, 2, 3, 4):
    m = (np.clip(np.round(r * .7 / px), 1, 4) == k); H[m] = at(nd.maximum_filter(A, 2 * k + 1), best[1], best[2])[m]
G = 2.05 * r + 1.5
for a, b in ((0, 1.5), (1.5, 2.5), (2.5, 4), (4, 6), (6, 12)):
    m = (r >= a) & (r < b); q = H[m]; print('crown radius %.1f-%.1f: %5d trees, measured %.0f %%, height median %.1f (10-90 %%: %.1f-%.1f) m' % (a, b, m.sum(), (q >= 2).mean() * 100, np.median(q[q >= 2]) if (q >= 2).any() else 0, *(np.percentile(q[q >= 2], (10, 90)) if (q >= 2).any() else (0, 0))))
if '--write' in sys.argv:
    s = ''.join('A' if h < 2 else chr(65 + min(24, int(round(h)) - 1)) for h in H)
    open('src/ext/eytreeh.js', 'w').write('/* Height of every tree of EYTR in metres, A = not measured, B = 2 m, C = 3 m ... from the Meta / WRI canopy height map (CC BY 4.0), tools/evenyehuda/canopy.py */\nconst EYTRH="' + s + '";\n')
