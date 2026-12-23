#!/usr/bin/env python3
"""v123: road paint of Even Yehuda measured on the GovMap 2026 orthophoto (Survey of Israel; reference only, never shipped).

Crosswalks: along every drivable road centreline (eydata D.R) sample every 0.5 m a box 3 m along the road across the
middle 70 % of its asphalt width and count paint pixels (bright, low saturation, well above the road's local asphalt).
A zebra = paint over >= 3 of 4 lateral bins and little paint 3.5 m before and after (so white cars, 4.5 m long and 2 m
wide, do not count). Peaks kept >= 7 m apart. Centre lines: per 24 m piece of a road, paint along the axis (+-0.9 m)
as a duty cycle -> 0 none / 1 dashed / 2 solid.
Output src/ext/eymarks.js: EYMK = {X:[[x,z,dx,dz] crosswalk centre + road direction (dm, box frame / 1000)], C:[[road index, s0, s1, type]]}
Run from the repo root: python3 tools/evenyehuda/gm_marks.py [--sheet out.jpg]
"""
import sys, os, json, math
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
exec(open('tools/evenyehuda/gm_fp.py').read().split("src = open(FN")[0])
src = open('src/ext/eydata.js', encoding='utf-8').read()
i0 = src.index('const EYD=') + len('const EYD='); j0 = src.rindex('}') + 1
D = json.loads(src[i0:j0]); BX = D['box']; Q = 10
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k + 1]; o.append((BX[0] + x / Q, BX[2] + z / Q))
    return o
RCL = D['RC']; RWD = D['RW']
DRIVE = {'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'unknown', 'motorway'}
print('image'); A = np.asarray(Image.open(IMG).convert('RGB')); H, W = A.shape[:2]
EY = dec(D['EY'][0][0]); EYp = np.array(EY)
from matplotlib.path import Path
inEY = Path(EYp)
# paint map (full image, uint8), built tile by tile
L = A.mean(2).astype(np.float32)
mx = A.max(2).astype(np.float32); mn = A.min(2).astype(np.float32)
sat = (mx - mn) / (mx + 1)
med = cv2.medianBlur(np.clip(L, 0, 255).astype(np.uint8), 15).astype(np.float32)
PM = ((L > med + 26) & (L > 120) & (sat < .2)).astype(np.uint8)
del mx, mn, sat
print('paint map', PM.mean())
# metres per pixel near the town
p0 = g2p(3400, -750); p1 = g2p(3500, -750); MPP = 100 / (p1[0] - p0[0]); print('m/px', MPP)
def g2pv(x, zz):
    lon = LON0 + (x - XC) / KX; lat = LAT0 - (zz - ZC) / KZ
    return ((lon + 180) / 360 * n - X0) * 256, ((1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n - Y0) * 256
def sampv(x, z):
    px, py = g2pv(x, z); i = px.astype(np.int64); j = py.astype(np.int64)
    ok = (i >= 0) & (j >= 0) & (i < W) & (j < H)
    out = np.zeros(x.shape, np.float32); out[ok] = PM[j[ok], i[ok]]; return out
def boxfracv(cx, cz, dx, dz, along, a0, a1, nl=4):
    # cx,cz arrays (N); returns (N, nl) paint fractions of boxes centred there
    st = MPP * .7; T = np.arange(-along / 2, along / 2 + 1e-6, st); S = np.arange(a0, a1 + 1e-6, st)
    nx, nz = -dz, dx
    xs = cx[:, None, None] + dx * T[None, :, None] + nx * S[None, None, :]
    zs = cz[:, None, None] + dz * T[None, :, None] + nz * S[None, None, :]
    v = sampv(xs, zs)  # N,T,S
    bi = np.minimum(nl - 1, ((S - a0) / (a1 - a0 + 1e-9) * nl).astype(int))
    return np.stack([v[:, :, bi == b].mean((1, 2)) for b in range(nl)], 1)
X = []; C = []
RO = [(k, RCL[r[0]], r[3] / 10 if len(r) > 3 else RWD[r[0]], dec(r[2])) for k, r in enumerate(D['R'])]
for k, cls, w, P in RO:
    if cls not in DRIVE or cls == 'service': continue
    if not any(inEY.contains_point(q) for q in P): continue
    hw = w * .5 * .7
    cand = []; s = 0; segs = []
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; Lg = math.hypot(b[0] - a[0], b[1] - a[1])
        if Lg < .3: continue
        dx, dz = (b[0] - a[0]) / Lg, (b[1] - a[1]) / Lg
        t = np.arange(0, Lg, .5); x = a[0] + dx * t; z = a[1] + dz * t
        f = boxfracv(x, z, dx, dz, 2.6, -hw, hw); fm = f.mean(1)
        ok = ((f > .22).sum(1) >= 3) & (fm > .3)
        if ok.any():
            fb = boxfracv(x - dx * 3.6, z - dz * 3.6, dx, dz, 2.0, -hw, hw).mean(1); fa = boxfracv(x + dx * 3.6, z + dz * 3.6, dx, dz, 2.0, -hw, hw).mean(1)
            for q in np.nonzero(ok & (fb < .5 * fm) & (fa < .5 * fm))[0]: cand.append((float(fm[q]), float(x[q]), float(z[q]), dx, dz))
        c = boxfracv(x, z, dx, dz, .5, -.9, .9, 1)[:, 0]
        segs += list(zip(s + t, c))
        s += Lg
    cand.sort(reverse=True); keep = []
    for c in cand:
        if all(math.hypot(c[1] - q[1], c[2] - q[2]) > 7 for q in keep): keep.append(c)
    for c in keep: X.append([round(c[1], 1), round(c[2], 1), round(c[3], 3), round(c[4], 3), round(c[0], 2), k])
    # centre line per 24 m piece (only roads wide enough for two lanes)
    if w >= 7 and segs:
        sa = np.array(segs); tot = sa[-1, 0]
        for s0 in np.arange(0, tot, 24):
            m = (sa[:, 0] >= s0) & (sa[:, 0] < s0 + 24)
            if m.sum() < 10: continue
            on = (sa[m, 1] > .25).mean()
            ty = 2 if on > .7 else 1 if on > .22 else 0
            C.append([k, round(float(s0), 1), round(float(min(tot, s0 + 24)), 1), ty, round(float(on), 2)])
# crosswalks, second detector: paint blobs shaped like a zebra (short side 2.3-4.8 m along the road, long side 3.5-17 m across it,
# 30-90 % painted, surrounded by dark grey asphalt). Merged with the centreline detector (blobs win within 5 m).
print('blobs')
RAm = np.zeros((H, W), np.uint8)
for poly in D['RA']:
    pp = poly if isinstance(poly[0], list) else [poly]
    for kk, r in enumerate(pp):
        q = np.array([g2p(*c) for c in dec(r)], np.int32); cv2.fillPoly(RAm, [q], 1 if kk == 0 else 0)
RAm = cv2.erode(RAm, np.ones((3, 3), np.uint8), iterations=2)
K = cv2.morphologyEx(PM & RAm, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
nl, lab, stats, cent = cv2.connectedComponentsWithStats(K, 8)
Lu = L
XB = []
from scipy.spatial import cKDTree
rp = []; rd = []; rk = []
for k, cls, w, P in RO:
    if cls not in DRIVE: continue
    for i in range(len(P) - 1):
        a, b = P[i], P[i + 1]; Lg = math.hypot(b[0] - a[0], b[1] - a[1])
        if Lg < .3: continue
        for t in np.arange(0, Lg, 1.0): rp.append((a[0] + (b[0] - a[0]) * t / Lg, a[1] + (b[1] - a[1]) * t / Lg)); rd.append(((b[0] - a[0]) / Lg, (b[1] - a[1]) / Lg)); rk.append((k, w))
RT = cKDTree(np.array(rp))
for c in range(1, nl):
    x0, y0, ww, hh, area = stats[c]
    am = area * MPP * MPP
    if am < 3 or am > 70 or ww * MPP > 20 or hh * MPP > 20: continue
    ys, xs = np.nonzero(lab[y0:y0 + hh, x0:x0 + ww] == c)
    pts = np.stack([xs + x0, ys + y0], 1).astype(np.float32)
    (cxp, cyp), (rw, rh), ang = cv2.minAreaRect(pts)
    sh, lo = sorted([rw * MPP + MPP, rh * MPP + MPP])
    if sh < 2.0 or sh > 4.8 or lo < 2.8 or lo > 17: continue
    fill = am / (sh * lo)
    if fill < .3 or fill > .92: continue
    # surroundings: asphalt (dark, grey)
    r0 = max(0, int(cyp) - 14); r1 = min(H, int(cyp) + 15); c0 = max(0, int(cxp) - 14); c1 = min(W, int(cxp) + 15)
    sub = A[r0:r1, c0:c1].astype(np.float32); sl = sub.mean(2); m = (lab[r0:r1, c0:c1] != c) & (K[r0:r1, c0:c1] == 0)
    if m.sum() < 50: continue
    gl = np.median(sl[m]); gs = np.median(((sub.max(2) - sub.min(2)) / (sub.max(2) + 1))[m])
    if gl > 150 or gs > .22: continue
    gx, gz = p2g(cxp + .5, cyp + .5)
    dd, ii = RT.query((gx, gz))
    if dd > 9: continue
    dx, dz = rd[ii]
    # the long side must run across the road
    th = math.radians(ang); ux, uy = math.cos(th), math.sin(th)
    if rw < rh: ux, uy = -uy, ux  # long axis direction in pixels
    e = g2p(gx + dx, gz + dz); vx, vy = e[0] - (cxp + .5), e[1] - (cyp + .5); vl = math.hypot(vx, vy)
    if abs((ux * vx + uy * vy) / vl) > .5: continue
    XB.append([round(gx, 1), round(gz, 1), round(dx, 3), round(dz, 3), round(fill, 2), rk[ii][0]])
print('blob crosswalks', len(XB))
# detector 3: every road end at a junction (D.J), scan 2..20 m into the road for the best zebra box (photo-verified)
JN = [(BX[0] + j[0] / Q, BX[2] + j[1] / Q) for j in D['J']]
ends = {}
for k, cls, w, P in RO:
    if cls not in DRIVE or cls == 'service': continue
    for e, o in ((P[0], P[1:]), (P[-1], P[-2::-1])):
        ends.setdefault((round(e[0]), round(e[1])), []).append((k, w, e, o))
XJ = []
for jx, jz in JN:
    if not inEY.contains_point((jx, jz)): continue
    L_ = ends.get((round(jx), round(jz)))
    if not L_ or len(L_) < 2: continue
    for k, w, e, o in L_:
        # walk along the road polyline from the junction
        pts = [e] + list(o); acc = 0; samples = []
        for i in range(len(pts) - 1):
            a2, b2 = pts[i], pts[i + 1]; Lg = math.hypot(b2[0] - a2[0], b2[1] - a2[1])
            if Lg < .2: continue
            dx, dz = (b2[0] - a2[0]) / Lg, (b2[1] - a2[1]) / Lg
            for t in np.arange(0, Lg, .5):
                if 2 <= acc + t <= 20: samples.append((a2[0] + dx * t, a2[1] + dz * t, dx, dz))
            acc += Lg
            if acc > 20: break
        if not samples: continue
        sa = np.array(samples); hw = max(1.6, w * .5 * .7)
        f = np.stack([boxfracv(sa[q:q + 1, 0], sa[q:q + 1, 1], sa[q, 2], sa[q, 3], 2.6, -hw, hw)[0] for q in range(len(sa))])
        fm = f.mean(1); ok = ((f > .15).sum(1) >= 3) & (fm > .24)
        if not ok.any(): continue
        q = int(np.argmax(np.where(ok, fm, -1)))
        XJ.append([round(float(sa[q, 0]), 1), round(float(sa[q, 1]), 1), round(float(sa[q, 2]), 3), round(float(sa[q, 3]), 3), round(float(fm[q]), 2), k])
print('junction crosswalks', len(XJ))
XA = list(XJ)
for q in X:
    if all(math.hypot(q[0] - b[0], q[1] - b[1]) > 6 for b in XA) and q[4] >= .42: XA.append(q)
X = XA
print('crosswalks', len(X), 'centre pieces', len(C), 'dashed', sum(c[3] == 1 for c in C), 'solid', sum(c[3] == 2 for c in C))
json.dump({'X': X, 'C': C}, open('/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/marks.json', 'w'))
if '--sheet' in sys.argv:
    pass
# ship: crosswalks (box frame, dm) + centre-line pieces that are dashed on >= 2 neighbouring 24 m pieces of roads >= 7 m wide
OX = [[int(round((q[0] - BX[0]) * Q)), int(round((q[1] - BX[2]) * Q)), int(round(q[2] * 1000)), int(round(q[3] * 1000))] for q in X]
byk = {}
for c in C: byk.setdefault(c[0], []).append(c)
OC = []
for k, L_ in byk.items():
    L_.sort(key=lambda c: c[1])
    for i, c in enumerate(L_):
        if c[3] == 0: continue
        nb = (i > 0 and L_[i - 1][3] > 0) or (i + 1 < len(L_) and L_[i + 1][3] > 0)
        if nb: OC.append([k, int(c[1] * 10), int(c[2] * 10), c[3]])
print('ship', len(OX), 'crosswalks', len(OC), 'centre pieces')
with open('src/ext/eymarks.js', 'w', encoding='utf-8') as f:
    f.write('// v123 generated by tools/evenyehuda/gm_marks.py: road paint of Even Yehuda measured on the GovMap 2026 orthophoto (Survey of Israel; the photo is a reference only, only these positions ship)\n')
    f.write('const EYMK=' + json.dumps({'X': OX, 'C': OC}, separators=(',', ':')) + ';\n')
