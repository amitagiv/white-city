#!/usr/bin/env python3
"""v119: snap every Even Yehuda building footprint to its roof in the GovMap 2026 orthophoto (reference only, never shipped).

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
  python3 tools/evenyehuda/gm_fp.py [--dry] [--sheet out.png]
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

def fit(i):
    P = PS[i]; sx, sy = SM[i]
    pp = np.array([g2p(x, zz) for x, zz in P]) + [sx, sy]
    old = Polygon(pp)
    if not old.is_valid: old = old.buffer(0)
    if old.area < 40 or old.area > 40000: return None, 'size'
    M = 8
    x0, y0 = int(pp[:, 0].min()) - M, int(pp[:, 1].min()) - M; x1, y1 = int(pp[:, 0].max()) + M + 1, int(pp[:, 1].max()) + M + 1
    if x0 < 0 or y0 < 0 or x1 >= W or y1 >= H: return None, 'edge'
    sub = A[y0:y1, x0:x1].astype(np.float32); h, w = sub.shape[:2]
    fm = np.zeros((h, w), np.uint8); cv2.fillPoly(fm, [np.round(pp - [x0, y0]).astype(np.int32)], 1)
    k = max(1, min(3, int(math.sqrt(old.area) / 8)))
    core = cv2.erode(fm, np.ones((3, 3), np.uint8), iterations=k).astype(bool)
    if core.sum() < 15: core = fm.astype(bool)
    R, G, B = sub[..., 0], sub[..., 1], sub[..., 2]; V = sub.max(-1)
    veg = (G > R * 1.04) & (G > B * 1.08) & (V < 200)
    shad = V < 62
    ok = core & ~veg & ~shad
    if ok.sum() < 12: return None, 'nocol'
    mu = np.median(sub[ok], 0); sd = np.percentile(np.linalg.norm(sub[ok] - mu, axis=1), 80) + 14
    dist = np.linalg.norm(sub - mu, axis=2)
    band = cv2.dilate(fm, np.ones((3, 3), np.uint8), iterations=6).astype(bool)
    cand = band & (dist < sd * 1.35) & ~veg & ~shad
    cand |= cv2.erode(fm, np.ones((3, 3), np.uint8), iterations=2).astype(bool)   # roof objects (heaters, tanks) stay inside
    m = cand.astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8), iterations=2)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8), iterations=1)
    cnt, lab = cv2.connectedComponents(m)
    if cnt < 2: return None, 'empty'
    ov = [(np.sum((lab == c) & fm.astype(bool)), c) for c in range(1, cnt)]; best = max(ov)[1]
    m = (lab == best).astype(np.uint8)
    ff = m.copy(); msk = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, msk, (0, 0), 1); m = m | (1 - ff)
    # building frame
    mr = old.minimum_rotated_rectangle; cs = list(mr.exterior.coords)
    ang = math.degrees(math.atan2(cs[1][1] - cs[0][1], cs[1][0] - cs[0][0]))
    S = 4  # supersample
    big = cv2.resize(m * 255, (w * S, h * S), interpolation=cv2.INTER_LINEAR)
    cxy = (w * S / 2, h * S / 2); RM = cv2.getRotationMatrix2D(cxy, ang, 1.0)
    dg = int(math.hypot(w, h) * S) + 8; RM[0, 2] += dg / 2 - cxy[0]; RM[1, 2] += dg / 2 - cxy[1]
    rot = cv2.warpAffine(big, RM, (dg, dg), flags=cv2.INTER_LINEAR) > 127
    rot = rot.astype(np.uint8)
    ker = np.ones((2 * S + 1, 2 * S + 1), np.uint8)   # 0.5 m details
    rot = cv2.morphologyEx(rot, cv2.MORPH_OPEN, ker); rot = cv2.morphologyEx(rot, cv2.MORPH_CLOSE, ker)
    # axis-aligned staircase outline: project to rows/cols at 1 px (0.5 m) steps
    cs_, _ = cv2.findContours(rot, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cs_: return None, 'nocnt'
    c = max(cs_, key=cv2.contourArea).reshape(-1, 2).astype(float)
    c = cv2.approxPolyDP(c.astype(np.float32), S * .9, True).reshape(-1, 2).astype(float)
    # snap near-axis edges in the rotated frame
    for it in range(2):
        for a in range(len(c)):
            b_ = (a + 1) % len(c); d = c[b_] - c[a]
            if abs(d[0]) > 0 and abs(d[1]) / max(abs(d[0]), 1e-6) < math.tan(math.radians(14)): y = (c[a, 1] + c[b_, 1]) / 2; c[a, 1] = c[b_, 1] = y
            elif abs(d[1]) > 0 and abs(d[0]) / max(abs(d[1]), 1e-6) < math.tan(math.radians(14)): x = (c[a, 0] + c[b_, 0]) / 2; c[a, 0] = c[b_, 0] = x
    IR = cv2.invertAffineTransform(RM)
    back = (np.hstack([c, np.ones((len(c), 1))]) @ IR.T) / S + [x0, y0]
    new = Polygon(back)
    if not new.is_valid: new = new.buffer(0)
    if new.geom_type != 'Polygon': return None, 'multi'
    new = new.simplify(.35)
    if len(new.exterior.coords) - 1 > 28: return None, 'verts'
    iou = new.intersection(old).area / max(new.union(old).area, 1e-6); ar = new.area / old.area
    if iou < .5 or not (.7 <= ar <= 1.6): return None, 'iou %.2f ar %.2f' % (iou, ar)
    pts = [p2g(x - sx, y - sy) for x, y in list(new.exterior.coords)[:-1]]
    return (pts, iou, ar, (x0, y0, x1, y1), pp, back), 'ok'

def minrect(P):
    g = Polygon(P).minimum_rotated_rectangle; cs = list(g.exterior.coords)[:4]
    e0 = math.hypot(cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]); e1 = math.hypot(cs[2][0] - cs[1][0], cs[2][1] - cs[1][1])
    a = math.atan2(cs[1][1] - cs[0][1], cs[1][0] - cs[0][0]); c = g.centroid
    return [int(round((c.x - BX[0]) * 10)), int(round((c.y - BX[2]) * 10)), int(round(e0 * 10)), int(round(e1 * 10)), int(round(a * 1000))]

stat = {}; done = 0; SAMP = []
for i, b in enumerate(D['B']):
    if i in SKIP or b[0] == 8: stat['skip'] = stat.get('skip', 0) + 1; continue
    r, why = fit(i)
    k = why.split()[0]; stat[k] = stat.get(k, 0) + 1
    if r is None: continue
    pts, iou, ar, bb, pp, back = r
    if len(SAMP) < 400 and i % 7 == 0: SAMP.append((i, bb, pp, back))
    if DRY: continue
    P = Polygon(pts)
    if not P.exterior.is_ccw == Polygon(PS[i]).exterior.is_ccw: pts = pts[::-1]
    b[8] = ring(pts)
    if b[7]: b[7] = minrect(pts)
    dp = Point(BX[0] + b[5] / 10, BX[2] + b[6] / 10); e = P.exterior; q = e.interpolate(e.project(dp))
    b[5] = int(round((q.x - BX[0]) * 10)); b[6] = int(round((q.y - BX[2]) * 10)); done += 1
print(stat, 'written', done)
if '--sheet' in sys.argv:
    out = sys.argv[sys.argv.index('--sheet') + 1]; tiles = []
    for i, (x0, y0, x1, y1), pp, back in SAMP[:48]:
        t = np.ascontiguousarray(A[y0:y1, x0:x1].copy()); s = 160 / max(t.shape[:2]); t = cv2.resize(t, None, fx=s, fy=s)
        cv2.polylines(t, [np.round((pp - [x0, y0]) * s).astype(np.int32)], True, (255, 40, 40), 1)
        cv2.polylines(t, [np.round((back - [x0, y0]) * s).astype(np.int32)], True, (40, 255, 255), 1)
        T = np.zeros((170, 170, 3), np.uint8); T[:t.shape[0], :t.shape[1]] = t; tiles.append(T)
    rows = [np.hstack(tiles[r * 8:(r + 1) * 8]) for r in range(len(tiles) // 8)]
    Image.fromarray(np.vstack(rows)).save(out); print('sheet', out)
if not DRY:
    D['fp119'] = 1
    open(FN, 'w', encoding='utf-8').write(src[:i0] + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + src[j0:])
    print('eydata written')
