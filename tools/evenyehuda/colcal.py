#!/usr/bin/env python3
"""v121 colour calibration: compare every surface type of Even Yehuda between the GovMap orthophoto (reference only) and top-down
game screenshots, so each material can be scaled until its rendered colour equals the photo's.

Shots: tests/shots.js with  __cam = [ (x, gy+300, z+.3) -> (x, gy, z), fov 40 ], 960x600  (game coords; EY original = game + (1500, 4800)).
Usage: python3 tools/evenyehuda/colcal.py shotname:x:z[:gy] ...
Prints, per category, the photo median sRGB, the game median sRGB and the linear ratio photo/game.
"""
import sys, os, json, math, re
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SP = '/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/'
IMG = 'data/raw/govmap/gm_full.png'
LON0, LAT0, XC, ZC = 34.88128, 32.2678, 3400.0, -750.0
PHI = math.radians(LAT0)
KX = 111412.84 * math.cos(PHI) - 93.5 * math.cos(3 * PHI); KZ = 111132.954 - 559.822 * math.cos(2 * PHI) + 1.175 * math.cos(4 * PHI)
z_, X0, Y0 = map(int, open(SP + 'ey_full.txt').read().split()); NT = 2 ** z_
def g2p(x, zz):
    lon = LON0 + (x - XC) / KX; lat = LAT0 - (zz - ZC) / KZ
    return ((lon + 180) / 360 * NT - X0) * 256, ((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * NT - Y0) * 256
src = open('src/ext/eydata.js', encoding='utf-8').read(); D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); BX = D['box']
def dec(r):
    o = []; x = zz = 0
    for k in range(0, len(r), 2): x += r[k]; zz += r[k + 1]; o.append((BX[0] + x / 10, BX[2] + zz / 10))
    return o
a = open('src/ext/eyadd.js', encoding='utf-8').read(); ADD = json.JSONDecoder().raw_decode(a[a.index('const EYADD=') + 12:])[0]
REC = D['B'] + ADD
rf = open('src/ext/eyroofs.js').read(); RF = json.loads(rf[rf.index('EYRF=') + 5:rf.index(';', rf.index('EYRF='))]); RF += json.JSONDecoder().raw_decode(a[a.index('EYADDRF=') + 8:])[0]
t = open('src/ext/eytrees.js').read(); TR = json.loads(t[t.index('[', t.index('EYTR')):t.index(']', t.index('EYTR')) + 1])
RA = [[dec(r) for r in p] for p in D['RA']]; SW = [[dec(r) for r in p] for p in D['SW']]
POOL = [[dec(r) for r in p] for w in D['W'] if w[0] == 1 for p in w[2]]
g = open('src/ext/eyground.js').read(); GR = re.search(r'r:"([^"]*)"', g).group(1).split('|'); GW = int(re.search(r'w:(\d+)', g).group(1))
GND = np.zeros((len(GR), GW), np.uint8)
for y, row in enumerate(GR):
    x = 0; i = 0
    while i < len(row):
        c = ord(row[i]) - 65; j = i + 1
        while j < len(row) and not (65 <= ord(row[j]) <= 72): j += 1
        L = int(row[i + 1:j], 36); GND[y, x:x + L] = c; x += L; i = j
sh = json.load(open(SP + 'shifts.json'))
print('loading image', file=sys.stderr); A = np.asarray(Image.open(IMG).convert('RGB'))
lin = lambda v: np.where(v / 255 <= .04045, v / 255 / 12.92, ((v / 255 + .055) / 1.055) ** 2.4)
F = 300 / math.tan(math.radians(20)); W, H = 960, 600
CATS = ['asphalt', 'sidewalk', 'roof_flat', 'roof_tile', 'roof_pv', 'tree', 'pool'] + ['gnd%d' % c for c in range(1, 8)]
acc = {c: ([], []) for c in CATS}
tex = {c: ([], []) for c in CATS}; shifts = []; canopy = []; trad = []
for arg in sys.argv[1:]:
    nm, gx, gz = arg.split(':')[:3]; gx = float(gx); gz = float(gz)
    ox, oz = gx + 1500, gz + 4800
    hw = 300 * math.tan(math.radians(20)) * 960 / 600; hh = 300 * math.tan(math.radians(20))
    pa = g2p(ox - hw, oz - hh); pb = g2p(ox + hw, oz + hh)
    PH = cv2.resize(np.ascontiguousarray(A[int(pa[1]):int(pb[1]), int(pa[0]):int(pb[0])]), (W, H), interpolation=cv2.INTER_AREA)
    GM = np.asarray(Image.open('shots/%s.png' % nm).convert('RGB'))
    sx_ = W / (pb[0] - pa[0]); sy_ = H / (pb[1] - pa[1])
    def ph(x, zz, dx=0, dy=0):   # orig coords -> photo crop px
        p = g2p(x, zz); return ((p[0] + dx - pa[0]) * sx_, (p[1] + dy - pa[1]) * sy_)
    def gm(x, zz, hgt=0):        # orig coords -> game screen px (pinhole, camera 300 m over the ground)
        d = 300 - hgt; return (W / 2 + (x - ox) * F / d, H / 2 + (zz - oz) * F / d)
    def mk(polys, f):
        m = np.zeros((H, W), np.uint8)
        for P in polys:
            cs = [np.round(np.array([f(*q) for q in R])).astype(np.int32) for R in P]
            cv2.fillPoly(m, cs, 1)
        return m
    near = lambda P: any(abs(q[0] - ox) < hw + 40 and abs(q[1] - oz) < hh + 40 for R in P for q in R[::4])
    ra = [P for P in RA if near(P)]; sw = [P for P in SW if near(P)]; pools = [P for P in POOL if near(P)]
    bset = {'roof_flat': [], 'roof_tile': [], 'roof_pv': []}; bph = {k: [] for k in bset}
    allb_g = []; allb_p = []
    for i, b in enumerate(REC):
        P = dec(b[8])
        if not near([P]): continue
        h = b[2] / 10; s = sh[i] if i < len(sh) else [0, 0]
        allb_g.append([P]); allb_p.append(([P], s, h))
        r = RF[i] if i < len(RF) else 0; k = None
        if r and r[0] == 0: k = 'roof_flat'
        elif r and r[0] == 1: k = 'roof_tile'
        elif r and r[0] == 3: k = 'roof_pv'
        if k: bset[k].append(([P], h)); bph[k].append(([P], s))
    trees = []
    for k in range(0, len(TR), 3):
        x = BX[0] + TR[k] / 10; zz = BX[2] + TR[k + 1] / 10; r = TR[k + 2] / 10
        if abs(x - ox) < hw and abs(zz - oz) < hh and r > 1.6: trees.append((x, zz, r))
    def circ(f, scale):
        m = np.zeros((H, W), np.uint8)
        for x, zz, r in trees:
            c = f(x, zz); cv2.circle(m, (int(c[0]), int(c[1])), max(1, int(r * .55 * scale)), 1, -1)
        return m
    ppm = sx_ * (1 / .506)   # px per metre approx in the photo crop (z18 at this latitude ~0.506 m/px)
    gpm = F / 300
    TP = circ(ph, ppm); TG = circ(gm, gpm)
    BPall = np.zeros((H, W), np.uint8); BGall = np.zeros((H, W), np.uint8)
    for P, s, h in allb_p: BPall |= mk([P], lambda x, zz: ph(x, zz, s[0], s[1]))
    for P, s, h in allb_p: BGall |= mk([P], lambda x, zz: gm(x, zz, h))
    er = lambda m, k=2: cv2.erode(m, np.ones((3, 3), np.uint8), iterations=k)
    keep = np.zeros((H, W), bool); keep[20:H - 20, 20:W - 20] = True; keep[0:60, 0:220] = False; keep[H - 210:, W - 230:] = False; keep[:70, W - 360:] = False   # HUD
    masks = {}
    Lp = PH.astype(np.float32) @ np.array([.3, .59, .11], np.float32); Lg = GM.astype(np.float32) @ np.array([.3, .59, .11], np.float32)
    HPp = Lp - cv2.GaussianBlur(Lp, (0, 0), 5.5); HPg = Lg - cv2.GaussianBlur(Lg, (0, 0), 5.5)   # detail finer than ~2 m
    # alignment: phase correlation of gradient images per 160 px tile
    gp = cv2.magnitude(cv2.Sobel(Lp, cv2.CV_32F, 1, 0), cv2.Sobel(Lp, cv2.CV_32F, 0, 1)); gg = cv2.magnitude(cv2.Sobel(Lg, cv2.CV_32F, 1, 0), cv2.Sobel(Lg, cv2.CV_32F, 0, 1))
    hn = np.hanning(256)[:, None] * np.hanning(256)[None, :]
    for ty in range(70, H - 256 - 60, 64):
        for tx in range(230, W - 256 - 230, 64):
            (dx, dy), resp = cv2.phaseCorrelate(gp[ty:ty + 256, tx:tx + 256].copy(), gg[ty:ty + 256, tx:tx + 256].copy(), hn.astype(np.float32))
            if resp > .03: shifts.append((dx * 300 / F, dy * 300 / F, resp))
    def green(I):
        I = I.astype(np.int16); r, g_, b = I[..., 0], I[..., 1], I[..., 2]; return (g_ > r + 2) & (g_ > b + 10) & ((r + g_ + b) < 330)
    canopy.append((green(PH)[keep].mean(), green(GM)[keep].mean()))
    GP_, GG_ = green(PH), green(GM)
    for k in range(0, len(TR), 3):
        x = BX[0] + TR[k] / 10; zz = BX[2] + TR[k + 1] / 10; r = TR[k + 2] / 10
        if r < 1.8 or abs(x - ox) > hw - 25 or abs(zz - oz) > hh - 25: continue
        def rad(G, c, ppm_):
            cx, cy = c; out = None
            for rr in np.arange(.5, 3.0, .1) * r:
                n = 24; a = np.linspace(0, 6.283, n, endpoint=False); xs_ = (cx + np.cos(a) * rr * ppm_).astype(int); ys_ = (cy + np.sin(a) * rr * ppm_).astype(int)
                ok_ = (xs_ >= 0) & (ys_ >= 0) & (xs_ < W) & (ys_ < H)
                if ok_.sum() < 12: return None
                if G[ys_[ok_], xs_[ok_]].mean() < .5: return rr
            return None
        a_ = rad(GP_, ph(x, zz), ppm); b_ = rad(GG_, gm(x, zz, 6), gpm * 300 / 294)
        if a_ and b_: trad.append((r, a_, b_))
    masks['asphalt'] = (er(mk(ra, ph), 3), er(mk(ra, gm), 3))
    masks['sidewalk'] = (er(mk(sw, ph), 1), er(mk(sw, gm), 1))
    for k in bset:
        mp = np.zeros((H, W), np.uint8); mg = np.zeros((H, W), np.uint8)
        for (P, s) in bph[k]: mp |= mk([P], lambda x, zz: ph(x, zz, s[0], s[1]))
        for (P, h) in bset[k]: mg |= mk([P], lambda x, zz: gm(x, zz, h))
        masks[k] = (er(mp, 3), er(mg, 3))
    masks['tree'] = (er(TP, 1), er(TG, 1))
    masks['pool'] = (er(mk(pools, ph), 1), er(mk(pools, gm), 1))
    # ground classes on the 3 m grid
    cp = np.zeros((H, W), np.uint8); cg = np.zeros((H, W), np.uint8)
    ys, xs = np.mgrid[0:H:3, 0:W:3]
    for (yy, xx) in zip(ys.ravel(), xs.ravel()):
        pass
    # sample: world point for each screen px (game, ground) -> class
    wx = ox + (xs - W / 2) * 300 / F; wz = oz + (ys - H / 2) * 300 / F
    gi = ((wx - BX[0]) / 3).astype(int); gj = ((wz - BX[2]) / 3).astype(int)
    ok = (gi >= 0) & (gj >= 0) & (gi < GW) & (gj < len(GR))
    cls = np.zeros_like(gi); cls[ok] = GND[gj[ok], gi[ok]]
    CL = cv2.resize(cls.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST)
    other = (mk(ra, gm) | mk(sw, gm) | cv2.dilate(BGall, np.ones((3, 3), np.uint8), iterations=4) | TG | mk(ra, ph) | mk(sw, ph) | cv2.dilate(BPall, np.ones((3, 3), np.uint8), iterations=4) | TP).astype(bool)
    for c in range(1, 8): m = (er((CL == c).astype(np.uint8), 2).astype(bool) & ~other).astype(np.uint8); masks['gnd%d' % c] = (m, m)
    for k, (mp, mg) in masks.items():
        mp = mp.astype(bool) & keep; mg = mg.astype(bool) & keep
        if mp.sum() > 30 and mg.sum() > 30:
            acc[k][0].append(PH[mp]); acc[k][1].append(GM[mg])
            tex[k][0].append(HPp[mp]); tex[k][1].append(HPg[mg])
    if nm == sys.argv[1].split(':')[0]:
        dbg = GM.copy(); dbg[masks['asphalt'][1].astype(bool)] = (255, 0, 0); dbg[masks['roof_flat'][1].astype(bool)] = (0, 255, 255); dbg[masks['tree'][1].astype(bool)] = (0, 255, 0); dbg[masks['sidewalk'][1].astype(bool)] = (255, 0, 255)
        dp = PH.copy(); dp[masks['asphalt'][0].astype(bool)] = (255, 0, 0); dp[masks['roof_flat'][0].astype(bool)] = (0, 255, 255); dp[masks['tree'][0].astype(bool)] = (0, 255, 0); dp[masks['sidewalk'][0].astype(bool)] = (255, 0, 255)
        Image.fromarray(np.vstack([dp, dbg])).save(SP + 'colcal_masks.jpg')
res = {}
print('%-10s %6s  %-15s %-15s %s' % ('cat', 'n', 'photo', 'game', 'lin ratio photo/game'))
for k in CATS:
    if not acc[k][0]: continue
    p = np.median(np.vstack(acc[k][0]), 0); q = np.median(np.vstack(acc[k][1]), 0); n = sum(len(v) for v in acc[k][0])
    r = lin(p) / np.maximum(lin(q), 1e-4); res[k] = [p.tolist(), q.tolist(), r.tolist()]
    print('%-10s %6d  %-15s %-15s %s' % (k, n, p.astype(int), q.astype(int), np.round(r, 2)))
print('\ntexture (std of detail < 2 m, luminance):')
for k in CATS:
    if not tex[k][0]: continue
    a = np.std(np.concatenate(tex[k][0])); b = np.std(np.concatenate(tex[k][1])); res.setdefault(k, []).append([float(a), float(b)])
    print('%-10s photo %5.1f  game %5.1f  ratio %.2f' % (k, a, b, a / max(b, 1e-3)))
S = np.array(shifts)
if len(S): print('\nalignment game->photo (m), %d tiles: median dx %.2f dz %.2f, |d| median %.2f, p90 %.2f' % (len(S), np.median(S[:, 0]), np.median(S[:, 1]), np.median(np.hypot(S[:, 0], S[:, 1])), np.percentile(np.hypot(S[:, 0], S[:, 1]), 90)))
T_ = np.array(trad)
if len(T_): print('tree crown radius: data r median %.2f, photo %.2f, game %.2f m, game/photo median %.2f (n=%d)' % (np.median(T_[:, 0]), np.median(T_[:, 1]), np.median(T_[:, 2]), np.median(T_[:, 2] / T_[:, 1]), len(T_)))
print('canopy cover photo/game per shot:', ' '.join('%.3f/%.3f' % c for c in canopy))
json.dump(res, open(SP + 'colcal.json', 'w'))
