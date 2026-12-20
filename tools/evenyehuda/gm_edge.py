#!/usr/bin/env python3
"""(header shared with gm_fp.py) v119: snap every Even Yehuda building footprint to its roof in the GovMap 2026 orthophoto (reference only, never shipped).

For each building of src/ext/eydata.js (D.B, original EY frame):
  1. shift the footprint onto its leaning roof (smoothed lean field from shifts.json, as roofs.py EYSMOOTH),
  2. learn the roof colour from the pixels well inside the footprint, grow the roof region inside a 3 m band
     around it (colour distance, not vegetation, not shadow), close/open, fill holes, keep the part on the footprint,
  3. trace it in the building's own frame (min-rect angle) on a 0.25 px grid so walls stay square: contours of the
     rotated mask, cleaned with a 2 px open/close (0.5 m) and simplified, axis-snapped edges,
  4. accept when IoU with the old footprint >= .5, area ratio .7 .. 1.6 and <= 28 vertices, else keep the old one,
  5. shift back by the lean (walls stand on the ground, not where the roof leans) and write the new ring, a new min
     rect (b[7]) and the door (b[5],b[6]) projected onto the new outline.
Only derived geometry is written. Run from the repo root:
  python3 tools/evenyehuda/gm_edge.py [--dry] [--sheet out.png]  (edge snapping: each existing wall edge slides along its normal onto the strongest colour edge of the roof, ±3.5 m)
"""
import sys, os, json, math
import numpy as np, cv2
from PIL import Image
from shapely.geometry import Polygon, Point
from shapely import affinity
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS = None
SP = '/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/'
IMG = os.environ.get('EYIMG', 'data/raw/govmap/gm_full.png')
FN = 'src/ext/eydata.js'
LON0, LAT0, XC, ZC = 34.88128, 32.2678, 3400.0, -750.0
PHI = math.radians(LAT0)
KX = 111412.84 * math.cos(PHI) - 93.5 * math.cos(3 * PHI); KZ = 111132.954 - 559.822 * math.cos(2 * PHI) + 1.175 * math.cos(4 * PHI)
z, X0, Y0 = map(int, open(SP + 'ey_full.txt').read().split()); n = 2 ** z
def g2p(x, zz):
    lon = LON0 + (x - XC) / KX; lat = LAT0 - (zz - ZC) / KZ
    return ((lon + 180) / 360 * n - X0) * 256, ((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - Y0) * 256
def p2g(px, py):
    lon = (px / 256 + X0) / n * 360 - 180; lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (py / 256 + Y0) / n))))
    return XC + (lon - LON0) * KX, ZC - (lat - LAT0) * KZ

src = open(FN, encoding='utf-8').read()
i0 = src.index('const EYD=') + len('const EYD='); j0 = src.rindex('}') + 1
D = json.loads(src[i0:j0]); BX = D['box']; Q = 10
def dec(r):
    o = []; x = zz = 0
    for k in range(0, len(r), 2): x += r[k]; zz += r[k + 1]; o.append((BX[0] + x / Q, BX[2] + zz / Q))
    return o
def ring(cs):
    o = []; px = py = 0
    if len(cs) > 1 and cs[0] == cs[-1]: cs = cs[:-1]
    for x, y in cs:
        X = int(round((x - BX[0]) * Q)); Y = int(round((y - BX[2]) * Q)); o += [X - px, Y - py]; px, py = X, Y
    return o

SKIP = {1115, 1267, 1104, 1114, 1103}
DRY = '--dry' in sys.argv
print('loading image'); A = np.asarray(Image.open(IMG).convert('RGB')); H, W = A.shape[:2]; print(W, H)
NB = len(D['B']); PS = [dec(b[8]) for b in D['B']]
RAW = np.array(json.load(open(SP + 'shifts.json')), float)
C = np.array([[np.mean([q[0] for q in P]), np.mean([q[1] for q in P])] for P in PS])
if len(RAW) < NB: RAW = np.vstack([RAW, np.zeros((NB - len(RAW), 2))])
_, nb = cKDTree(C).query(C, 15); SM = [np.median(RAW[k], 0) for k in nb]


G = cv2.GaussianBlur(A.astype(np.float32), (0, 0), 0.8)
def bil(pts):
    x = np.clip(pts[:, 0], 0, W - 2); y = np.clip(pts[:, 1], 0, H - 2); x0 = x.astype(int); y0 = y.astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return G[y0, x0] * (1 - fx) * (1 - fy) + G[y0, x0 + 1] * fx * (1 - fy) + G[y0 + 1, x0] * (1 - fx) * fy + G[y0 + 1, x0 + 1] * fx * fy
OFF = np.arange(-7, 7.01, .5)
def snap(i):
    P = PS[i]; sx, sy = SM[i]
    pp = np.array([g2p(x, zz) for x, zz in P]) + [sx, sy]; n = len(pp)
    if n < 3: return None, 'n'
    if pp[:, 0].min() < 12 or pp[:, 1].min() < 12 or pp[:, 0].max() > W - 12 or pp[:, 1].max() > H - 12: return None, 'edge'
    ar0 = 0.5 * np.sum(pp[:, 0] * np.roll(pp[:, 1], -1) - np.roll(pp[:, 0], -1) * pp[:, 1])
    if abs(ar0) < 30: return None, 'size'
    sg = 1 if ar0 > 0 else -1
    shifts = np.zeros(n); good = 0
    for k in range(n):
        a = pp[k]; b = pp[(k + 1) % n]; d = b - a; L = np.hypot(*d)
        if L < 4: continue
        t = d / L; nn = np.array([t[1], -t[0]]) * sg   # outward in image coords (y down)
        m = max(4, int(L * .9)); ts = np.linspace(.12, .88, m)
        base = a[None] + ts[:, None] * d[None]
        sc = []
        for o in OFF:
            pi = base + (o - 1.3) * nn; po = base + (o + 1.3) * nn
            df = np.linalg.norm(bil(pi) - bil(po), axis=1)
            sc.append((np.median(df), np.mean(df > 16)))
        sc = np.array(sc); val = sc[:, 0] * (sc[:, 1] > .5) - 1.1 * np.abs(OFF)
        j = int(np.argmax(val)); z = int(np.where(OFF == 0)[0][0])
        if sc[j, 0] > 22 and val[j] > max(val[z], 0) + 4: shifts[k] = OFF[j]; good += 1
    if not good: return None, 'none'
    lines = []
    for k in range(n):
        a = pp[k]; b = pp[(k + 1) % n]; d = b - a; L = max(np.hypot(*d), 1e-6); t = d / L; nn = np.array([t[1], -t[0]]) * sg
        lines.append((a + shifts[k] * nn, t, nn))
    new = []
    for k in range(n):
        p1, t1, n1 = lines[k - 1]; p2, t2, n2 = lines[k]
        cr = t1[0] * t2[1] - t1[1] * t2[0]
        if abs(cr) < .17: new.append(pp[k] + (shifts[k - 1] * n1 + shifts[k] * n2) / 2)
        else:
            s_ = ((p2 - p1)[0] * t2[1] - (p2 - p1)[1] * t2[0]) / cr; new.append(p1 + s_ * t1)
    new = np.array(new)
    if np.max(np.linalg.norm(new - pp, axis=1)) > 8: return None, 'far'
    po = Polygon(pp); pn = Polygon(new)
    if not pn.is_valid or not po.is_valid: return None, 'inv'
    ar = pn.area / po.area
    if not (.72 <= ar <= 1.5): return None, 'ar'
    pts = [p2g(x - sx, y - sy) for x, y in new]
    return (pts, ar, pp, new), 'ok'

def minrect(P):
    g = Polygon(P).minimum_rotated_rectangle; cs = list(g.exterior.coords)[:4]
    e0 = math.hypot(cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]); e1 = math.hypot(cs[2][0] - cs[1][0], cs[2][1] - cs[1][1])
    a = math.atan2(cs[1][1] - cs[0][1], cs[1][0] - cs[0][0]); c = g.centroid
    return [int(round((c.x - BX[0]) * 10)), int(round((c.y - BX[2]) * 10)), int(round(e0 * 10)), int(round(e1 * 10)), int(round(a * 1000))]

if D.get('edge119') and not DRY: print('already applied'); sys.exit()
stat = {}; done = 0; SAMP = []; ars = []
for i, b in enumerate(D['B']):
    if i in SKIP or b[0] == 8: stat['skip'] = stat.get('skip', 0) + 1; continue
    r, why = snap(i); stat[why] = stat.get(why, 0) + 1
    if r is None: continue
    pts, ar, pp, new = r; ars.append(ar)
    if len(SAMP) < 600 and i % 5 == 0: SAMP.append((i, pp, new))
    if DRY: continue
    b[8] = ring(pts)
    if b[7]: b[7] = minrect(pts)
    P = Polygon(pts); dp = Point(BX[0] + b[5] / 10, BX[2] + b[6] / 10); e = P.exterior; q = e.interpolate(e.project(dp))
    b[5] = int(round((q.x - BX[0]) * 10)); b[6] = int(round((q.y - BX[2]) * 10)); done += 1
print(stat, 'written', done, 'area ratio median %.3f' % (np.median(ars) if ars else 0))
if '--sheet' in sys.argv:
    out = sys.argv[sys.argv.index('--sheet') + 1]; tiles = []
    for i, pp, new in SAMP[:64]:
        x0, y0 = int(min(pp[:, 0].min(), new[:, 0].min())) - 8, int(min(pp[:, 1].min(), new[:, 1].min())) - 8
        x1, y1 = int(max(pp[:, 0].max(), new[:, 0].max())) + 9, int(max(pp[:, 1].max(), new[:, 1].max())) + 9
        t = np.ascontiguousarray(A[y0:y1, x0:x1].copy()); s = 160 / max(t.shape[:2]); t = cv2.resize(t, None, fx=s, fy=s)
        cv2.polylines(t, [np.round((pp - [x0, y0]) * s).astype(np.int32)], True, (255, 40, 40), 1)
        cv2.polylines(t, [np.round((new - [x0, y0]) * s).astype(np.int32)], True, (40, 255, 255), 1)
        T = np.zeros((170, 170, 3), np.uint8); T[:t.shape[0], :t.shape[1]] = t; tiles.append(T)
    rows = [np.hstack(tiles[r * 8:(r + 1) * 8]) for r in range(len(tiles) // 8)]
    Image.fromarray(np.vstack(rows)).save(out); print('sheet', out)
if not DRY:
    D['edge119'] = 1
    open(FN, 'w', encoding='utf-8').write(src[:i0] + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + src[j0:])
    print('eydata written')
