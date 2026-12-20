#!/usr/bin/env python3
"""v119: absolute roof colours for every Even Yehuda building from the GovMap 2026 orthophoto (reference only, never shipped).

Until v118 the roofs carried colour RATIOS against the old procedural roof textures (roofs.py: measured / texture mean, clipped at 1),
so after the textures changed most light roofs rendered as the bare (orange) texture. This writes the measured colour itself:
  EYRC[i] = [flat sRGB int, tile sRGB int, dark %]   (0 = no such part / unknown)
for D.B (eydata) followed by EYADD (gm_add), the same order the game uses. The game divides the roof materials by their own texture
mean, so the average rendered roof colour equals the photo's.
  flat = median of the non-tile, non-vegetation, non-shadow core pixels of the leaning roof (lean field from shifts.json),
  tile = median of the reddish/brown tile pixels (or of all core pixels when the roof is a whole tile roof),
  dark = share of dark pixels (solar panels, heaters) on a flat roof.
Run from the repo root: python3 tools/evenyehuda/gm_roofcol.py
"""
import os, json, math
import numpy as np, cv2
from PIL import Image
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS = None
SP = '/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/'
IMG = os.environ.get('EYIMG', 'data/raw/govmap/gm_full.png')
LON0, LAT0, XC, ZC = 34.88128, 32.2678, 3400.0, -750.0
PHI = math.radians(LAT0)
KX = 111412.84 * math.cos(PHI) - 93.5 * math.cos(3 * PHI); KZ = 111132.954 - 559.822 * math.cos(2 * PHI) + 1.175 * math.cos(4 * PHI)
z, X0, Y0 = map(int, open(SP + 'ey_full.txt').read().split()); NT = 2 ** z
def g2p(x, zz):
    lon = LON0 + (x - XC) / KX; lat = LAT0 - (zz - ZC) / KZ
    return ((lon + 180) / 360 * NT - X0) * 256, ((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * NT - Y0) * 256
src = open('src/ext/eydata.js', encoding='utf-8').read()
D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); BX = D['box']; Q = 10
a = open('src/ext/eyadd.js', encoding='utf-8').read(); i0 = a.index('const EYADD=') + 12
ADD = json.JSONDecoder().raw_decode(a[i0:])[0]
RECS = D['B'] + ADD
def dec(r):
    o = []; x = zz = 0
    for k in range(0, len(r), 2): x += r[k]; zz += r[k + 1]; o.append((BX[0] + x / Q, BX[2] + zz / Q))
    return o
rf = open('src/ext/eyroofs.js').read(); RF = json.loads(rf[rf.index('EYRF=') + 5:rf.index(';', rf.index('EYRF='))])
af = a[a.index('EYADDRF=') + 8:]; RF += json.JSONDecoder().raw_decode(af)[0]
print('loading image'); A = np.asarray(Image.open(IMG).convert('RGB')); H, W = A.shape[:2]
PS = [dec(b[8]) for b in RECS]; NB = len(PS)
RAW = np.array(json.load(open(SP + 'shifts.json')), float)
if len(RAW) < NB: RAW = np.vstack([RAW, np.zeros((NB - len(RAW), 2))])
C = np.array([[np.mean([q[0] for q in P]), np.mean([q[1] for q in P])] for P in PS])
known = np.arange(min(len(D['B']), NB)); tr = cKDTree(C[known]); _, nb = tr.query(C, 15)
SM = [np.median(RAW[known[k]], 0) for k in nb]
hexi = lambda c: (int(c[0]) << 16) | (int(c[1]) << 8) | int(c[2])
out = []; st = {'ok': 0, 'none': 0}
for i, P in enumerate(PS):
    sx, sy = SM[i]; pp = np.array([g2p(x, zz) for x, zz in P]) + [sx, sy]
    x0, y0 = int(pp[:, 0].min()) - 2, int(pp[:, 1].min()) - 2; x1, y1 = int(pp[:, 0].max()) + 3, int(pp[:, 1].max()) + 3
    if x0 < 0 or y0 < 0 or x1 >= W or y1 >= H: out.append(0); st['none'] += 1; continue
    sub = A[y0:y1, x0:x1].astype(np.float32)
    fm = np.zeros(sub.shape[:2], np.uint8); cv2.fillPoly(fm, [np.round(pp - [x0, y0]).astype(np.int32)], 1)
    core = cv2.erode(fm, np.ones((3, 3), np.uint8), iterations=1).astype(bool)
    if core.sum() < 10: core = fm.astype(bool)
    R, G, B = sub[..., 0], sub[..., 1], sub[..., 2]; V = sub.max(-1)
    veg = (G > R * 1.04) & (G > B * 1.08) & (V < 200); shad = V < 55
    ok = core & ~veg & ~shad
    if ok.sum() < 6: out.append(0); st['none'] += 1; continue
    tile = ok & (R > G * 1.1) & (R > B * 1.22) & (V > 70)
    t = RF[i][0] if RF[i] else -1
    if t == 1: tc = np.median(sub[ok], 0); fc = None
    else:
        tc = np.median(sub[tile], 0) if tile.sum() >= 8 and (t == 2 or tile.sum() > .5 * ok.sum()) else None
        rest = ok & ~tile if tc is not None else ok
        if rest.sum() < 6: rest = ok
        # flat colour = the roof membrane: median of the brighter 70 % (panels and heaters are handled as objects)
        fc = np.median(sub[rest], 0)   # whole roof as seen from above (membrane + panels + heaters)
    dark = int(round(100 * np.mean(V[ok] < 95)))
    out.append([hexi(fc) if fc is not None else 0, hexi(tc) if tc is not None else 0, dark]); st['ok'] += 1
print(st, NB)
open('src/ext/eyroofc.js', 'w').write('/* v119 absolute roof colours [flat sRGB, tile sRGB, dark %] per EY building (eydata D.B then EYADD), measured on the GovMap 2026 '
    'orthophoto (Survey of Israel; reference only) by tools/evenyehuda/gm_roofcol.py. */\nconst EYRC=' + json.dumps(out, separators=(',', ':')) + ';\n')
