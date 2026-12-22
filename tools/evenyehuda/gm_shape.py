#!/usr/bin/env python3
"""v138: the real shape of every Even Yehuda house, measured on the GovMap 2026 orthophoto (Survey of Israel; reference only, never shipped).

For each building (eydata D.B then EYADD), in its own axis frame on a 0.5 m grid, roof lean removed as in gm_edge.py:
  T  tiled wings: best-fitting rectangles of red-tile pixels (up to 5; a wing may run over an earlier one, so equal-pitch hip roofs
     drawn over each other give the real ridges and valleys), each hip or gable per end from the brightness of the roof faces
  F  flat pit / roof box in the middle of a tiled roof
  written data (src/ext/eyshape.js): S roofs, P corrected outlines (tree-covered strips beside a visible roof cut off, roof seen past the wall added),
     X extra volumes: the flat part beside the tiled core of a house of 2+ floors = one storey lower; tiled side wings missing from the map data
  (V solar panels, H water heaters: measured but only ~half right, NOT written)
Run from the repo root:  python3 tools/evenyehuda/gm_shape.py [--ids 1,2,3 | --at x,z,r] [--sheet out.png] [--write]
"""
import sys, os, json, math
import numpy as np, cv2
_a = sys.argv; sys.argv = ['x', '--dry']; exec(open('tools/evenyehuda/gm_edge.py').read().split("if D.get('edge119')")[0].replace("cv2.GaussianBlur(A.astype(np.float32), (0, 0), 0.8)", "A").replace("print('loading image'); ", '').replace('; print(W, H)', '')); sys.argv = _a
_s = open('src/ext/eyadd.js', encoding='utf-8').read(); EA = json.JSONDecoder().raw_decode(_s, _s.index('EYADD=') + 6)[0]
BS = D['B'] + EA; PS = [dec(b[8]) for b in BS]; CC = np.array([np.mean(P, 0) for P in PS])
_, nb = cKDTree(C).query(CC, 15); SM = np.array([np.median(RAW[k], 0) for k in nb])
KINDS = ['house', 'apartments', 'school', 'public', 'commercial', 'industrial', 'shed', 'sports', 'greenhouse', 'kindergarten']
q = .5; M = 7.0   # cell, margin (m)
def bestrect(s, w0=0):
    """maximum-sum rectangle: (sum, r0, r1, c0, c1) half open"""
    H_, W_ = s.shape; best = (0, 0, 0, 0, 0)
    for r0 in range(H_):
        cs = np.cumsum(s[r0:], 0); n = len(cs); cur = np.zeros(n); st = np.zeros(n, int); bv = np.full(n, -1e9); b0 = np.zeros(n, int); b1 = np.zeros(n, int)
        for c in range(W_):
            neg = cur <= 0; cur = np.where(neg, 0, cur) + cs[:, c]; st = np.where(neg, c, st); m = cur > bv; bv = np.where(m, cur, bv); b0 = np.where(m, st, b0); b1 = np.where(m, c + 1, b1)
        k = int(np.argmax(bv))
        if bv[k] > best[0]: best = (float(bv[k]), r0, r0 + k + 1, int(b0[k]), int(b1[k]))
    return best
def frame(P):
    P = np.array(P); d = np.roll(P, -1, 0) - P; L = np.hypot(d[:, 0], d[:, 1]); a = np.arctan2(d[:, 1], d[:, 0])
    return math.atan2(np.sum(L * L * np.sin(4 * a)), np.sum(L * L * np.cos(4 * a))) / 4
def fill(pts, w, h):
    im = np.zeros((h, w), np.uint8); cv2.fillPoly(im, [np.round(pts * 16).astype(np.int32)], 1, shift=4); return im > 0
def measure(i):
    b = BS[i]; P = PS[i]; kind = KINDS[b[0]]
    if kind in ('greenhouse',) or i in SKIP or len(P) < 3: return None
    pg = Polygon(P); area = pg.area
    if area < 25: return None
    cx, cz = pg.centroid.x, pg.centroid.y; ang = frame(P); ca, sa = math.cos(ang), math.sin(ang)
    U = np.array([((x - cx) * ca + (zz - cz) * sa, -(x - cx) * sa + (zz - cz) * ca) for x, zz in P])
    u0, v0 = U.min(0) - M; u1, v1 = U.max(0) + M; w = int((u1 - u0) / q); h = int((v1 - v0) / q)
    if w > 260 or h > 260: return None
    uu, vv = np.meshgrid(u0 + (np.arange(w) + .5) * q, v0 + (np.arange(h) + .5) * q); X = cx + uu * ca - vv * sa; Z = cz + uu * sa + vv * ca
    o = np.array(g2p(cx, cz)); ex = np.array(g2p(cx + 1, cz)) - o; ez = np.array(g2p(cx, cz + 1)) - o
    mx = (o[0] + (X - cx) * ex[0] + (Z - cz) * ez[0] + SM[i][0] - .5).astype(np.float32); my = (o[1] + (X - cx) * ex[1] + (Z - cz) * ez[1] + SM[i][1] - .5).astype(np.float32)
    if mx.min() < 2 or my.min() < 2 or mx.max() > W - 3 or my.max() > H - 3: return None
    x0, y0 = int(mx.min()) - 1, int(my.min()) - 1; sub = A[y0:int(my.max()) + 3, x0:int(mx.max()) + 3]
    I = cv2.remap(sub, mx - x0, my - y0, cv2.INTER_CUBIC).astype(np.float32)
    R_, G_, B_ = I[..., 0], I[..., 1], I[..., 2]; V = I.max(-1); mn = I.min(-1); Lm = I.mean(-1)
    ins = fill((U - [u0, v0]) / q - .5, w, h)
    rg = R_ / np.maximum(G_, 1); gb = G_ / np.maximum(B_, 1)
    tile = (gb < 1.6) & ((rg > 1.19) & (V > 62) & (R_ > B_ * 1.22) | (rg > 1.115) & (V > 60) & (V < 158) & (R_ > B_ * 1.18) | (rg > 1.26) & (V > 42) & (R_ > B_ * 1.3))
    veg = (G_ >= R_ * .97) & (G_ > B_ * 1.12) & (V < 150)
    dark = (Lm < 78)
    blue = dark & (B_ >= R_ * 1.0)
    out = dict(i=i, ang=ang, c=(cx, cz), u0=u0, v0=v0, T=[], W=[], F=[], L=[], G=None, V=[], H=[], ins=ins, I=I, tile=tile, dark=dark)
    toR = lambda r: [u0 + r[3] * q, v0 + r[1] * q, u0 + r[4] * q, v0 + r[2] * q]   # u0,v0,u1,v1 in metres (local)
    eu = np.array(sorted({float(x) for x in U[:, 0]})); ev = np.array(sorted({float(x) for x in U[:, 1]}))
    def snapr(r, t=1.3):
        for k, E in ((0, eu), (2, eu), (1, ev), (3, ev)):
            j = int(np.argmin(abs(E - r[k])))
            if abs(E[j] - r[k]) < t: r[k] = float(E[j])
        return r
    su0, sv0 = SHD[0] * ca + SHD[1] * sa, -SHD[0] * sa + SHD[1] * ca; su, sv = su0, sv0
    tf = (tile & ins).sum() / max(1, ins.sum())
    cov = np.zeros_like(ins)
    if tf > .1 and kind != 'industrial' or tf > .4:
        tl = cv2.morphologyEx((tile & ins).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
        s = np.where(tl, 1.0, -1.9); s[(veg | dark) & ~tl] = -.3; s[~ins] = -4
        near = cv2.dilate(ins.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; s[near & ~ins] = -.6
        gap = cv2.morphologyEx((~tl & ins & ~dark & ~veg).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0; s[gap] = -2.6
        amax = max(14, .07 * area)
        for k in range(5):
            r = bestrect(s)
            if r[0] * q * q < (max(14, .1 * area) if k == 0 else amax): break
            m = toR(r)
            if min(m[2] - m[0], m[3] - m[1]) < 2.8: s[r[1]:r[2], r[3]:r[4]] = np.minimum(s[r[1]:r[2], r[3]:r[4]], -.05); continue
            m = snapr(m); c0, c1 = max(0, int(round((m[0] - u0) / q))), int(round((m[2] - u0) / q)); r0, r1 = max(0, int(round((m[1] - v0) / q))), int(round((m[3] - v0) / q))
            s[r0:r1, c0:c1] = .03; s[~ins & ~near] = -4; cov[r0:r1, c0:c1] = True; out['T'].append([m, (r0, r1, c0, c1)])
        # one rectangle nearly equal to the whole house: use the footprint's own rectangle
        # hip / gable per wing end: brightness of the end triangle against both long faces
        for t in out['T']:
            m, (r0, r1, c0, c1) = t; g = Lm[r0:r1, c0:c1]; ok = tile[r0:r1, c0:c1]; hh, ww = g.shape; al = ww >= hh; g = g if al else g.T; ok = ok if al else ok.T; hh, ww = g.shape
            yy, xx = np.mgrid[0:hh, 0:ww] + .5; e = np.minimum(yy, hh - yy); ends = [0, 0]
            for s_ in (0, 1):
                xe = xx if s_ == 0 else ww - xx; tri = (xe < e - 1) & ok; fa = (xe > e + 1) & (xe < hh) & ok; a1 = fa & (yy < hh / 2 - 1); a2 = fa & (yy > hh / 2 + 1); t1 = tri & (yy < hh / 2); t2 = tri & (yy > hh / 2)
                if min(t1.sum(), t2.sum(), a1.sum(), a2.sum()) < 5: continue
                p1, p2, f1, f2 = np.median(g[t1]), np.median(g[t2]), np.median(g[a1]), np.median(g[a2])
                if abs(f1 - f2) > 12 and abs(p1 - f1) + abs(p2 - f2) < .33 * abs(p1 - f2) + .33 * abs(p2 - f1) + 0 and abs(p1 - p2) > .55 * abs(f1 - f2): ends[s_] = 1   # the end shows the same two faces: gable
            t.append(ends)
        # flat pit in the middle of the tiles
        if out['T']:
            s = np.where(~tile & cov & ~veg, 1.0, -1.6); s[~cov] = -3; s[~(cv2.erode(cov.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)] -= 1
            r = bestrect(s); m = toR(r)
            if r[0] * q * q > 5 and min(m[2] - m[0], m[3] - m[1]) > 1.9 and (m[2] - m[0]) * (m[3] - m[1]) < .4 * area: out['F'].append(m)
    if out['T'] and kind in ('house', 'kindergarten', 'apartments', 'public', 'school'):
        oth = np.zeros_like(ins)
        for k in np.nonzero(np.hypot(CC[:, 0] - cx, CC[:, 1] - cz) < 60)[0]:
            if k != i: Uk = np.array([((x - cx) * ca + (zz - cz) * sa, -(x - cx) * sa + (zz - cz) * ca) for x, zz in PS[k]]); oth |= fill((Uk - [u0, v0]) / q - .5, w, h)
        band = cv2.dilate(ins.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; tc = np.median(I[tile & cov], 0) if (tile & cov).sum() > 20 else None
        if tc is not None:
            like = tile & (np.linalg.norm(I / np.maximum(Lm, 1)[..., None] - tc / tc.mean(), axis=2) < .13)
            s = np.where(like & ~ins & ~oth, 1.0, -2.2); s[ins] = -.4; s[oth] = -5; r = bestrect(s); m = toR(r); a_ = (m[2] - m[0]) * (m[3] - m[1])
            r0, r1, c0, c1 = r[1:]
            if r[0] * q * q > 9 and min(m[2] - m[0], m[3] - m[1]) > 2.7 and a_ < .7 * area and band[r0:r1, c0:c1].any() and (r0 > 1 and c0 > 1 and r1 < h - 1 and c1 < w - 1):
                g = Lm[r0:r1, c0:c1]; hh, ww = g.shape; d1 = abs(np.median(g[:hh // 2]) - np.median(g[hh // 2:])); d2 = abs(np.median(g[:, :ww // 2]) - np.median(g[:, ww // 2:]))
                if max(d1, d2) > 15: out['W'].append(snapr(m, .9))
    if not out['T'] and kind in ('house', 'kindergarten', 'apartments', 'public', 'school') and area < 700:
        sun = (-su0, -sv0); G2 = cv2.GaussianBlur(Lm, (0, 0), 1.0); best = None
        uM0, vM0 = U.min(0); uM1, vM1 = U.max(0)
        for d0 in (0, 2):
          for d1 in (0, 2):
            for d2 in (0, 2):
              for d3 in (0, 2):
                m = [uM0 + d0, vM0 + d1, uM1 - d2, vM1 - d3]
                if min(m[2] - m[0], m[3] - m[1]) < 5.5: continue
                du = np.minimum(uu - m[0], m[2] - uu); dv = np.minimum(vv - m[1], m[3] - vv); in_ = (du > .7) & (dv > .7) & ins; pit = (abs(uu - (m[0] + m[2]) / 2) < (m[2] - m[0]) * .2) & (abs(vv - (m[1] + m[3]) / 2) < (m[3] - m[1]) * .2)
                fc = np.where(du < dv, np.where(uu < (m[0] + m[2]) / 2, 0, 1), np.where(vv < (m[1] + m[3]) / 2, 2, 3)); w_ = in_ & ~pit & ~veg & (abs(du - dv) > .7)
                if w_.sum() < 60 or w_.sum() < .5 * (in_ & ~pit).sum(): continue
                y_ = G2[w_]; f_ = fc[w_]; nn = [(-1, 0), (1, 0), (0, -1), (0, 1)]; md = []; res = 0
                for k in range(4):
                    v_ = y_[f_ == k]
                    if len(v_) < 8: md = None; break
                    md.append(np.median(v_)); res += np.abs(v_ - md[-1]).sum()
                if md is None: continue
                ex_ = 1 - res / max(1, np.abs(y_ - np.median(y_)).sum()); dt = [k_[0] * sun[0] + k_[1] * sun[1] for k_ in nn]
                cor = np.corrcoef(dt, md)[0, 1]; spr = max(md) - min(md)
                sc_ = ex_ if cor > .8 and spr > 22 and res / len(y_) < 14.5 and (np.median(y_) < 148 or np.median(R_[w_]) > 1.16 * np.median(B_[w_]) and np.median(y_) < 185) and (m[2] - m[0]) * (m[3] - m[1]) > .6 * area else 0
                if best is None or sc_ > best[0]: best = (sc_, m, cor, spr, res / len(y_), np.median(y_))
        out['hipq'] = best and best[0]
        if best and best[0] > .42: out['T'].append([snapr(list(best[1]), .6), None, [0, 0]]); out['grey'] = 1
    out['tf'] = tf; flat = ins & ~cov; out['cov'] = cov
    # shadow inside the footprint -> the part it falls on is lower. SHD = shadow direction in the world (unit), in this frame:
    su, sv = SHD[0] * ca + SHD[1] * sa, -SHD[0] * sa + SHD[1] * ca
    out['sh'] = (su, sv)
    # panels and heaters: compact dark-blue rectangles away from the shadow side of a wall
    pv = cv2.morphologyEx(((Lm < 112) & (B_ >= R_ * 1.0) & ins & ~veg).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n_, lab, st, _c = cv2.connectedComponentsWithStats(pv, connectivity=4)
    er = cv2.erode(ins.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    for k in range(1, n_):
        a = st[k, 4] * q * q
        if a < 1.2 or a > .6 * area: continue
        cm = lab == k; ys, xs = np.nonzero(cm)
        x0_, x1_ = np.percentile(xs, [6, 94]); y0_, y1_ = np.percentile(ys, [6, 94]); r = [u0 + x0_ * q, v0 + y0_ * q, u0 + (x1_ + 1) * q, v0 + (y1_ + 1) * q]; ra = (r[2] - r[0]) * (r[3] - r[1]); fl = a / max(ra, .1)
        edge = (cm & ~er).sum() / cm.sum()
        px = Lm[cm]; tx = float(np.std(cv2.Laplacian(Lm, cv2.CV_32F)[cm])); asp = max(r[2] - r[0], r[3] - r[1]) / max(.1, min(r[2] - r[0], r[3] - r[1]))
        # a shadow: smooth, long, or lying right behind (down-sun of) a tiled part
        sh_ = 0
        for t in out['T']:
            m = t[0]; du, dv = (r[0] + r[2]) / 2 - np.clip((r[0] + r[2]) / 2, m[0], m[2]), (r[1] + r[3]) / 2 - np.clip((r[1] + r[3]) / 2, m[1], m[3])
            if 0 < math.hypot(du, dv) < 3 and du * su + dv * sv > 0: sh_ = 1
        if sh_ or tx < (13 if a >= 8 else 11) or asp > 3.2 or (cm & cov).sum() > .5 * cm.sum() and a < 3: continue
        if a >= 8:
            ring_ = (cv2.dilate(cm.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & ~(cv2.dilate(cm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
            if tx < 24 or (Lm[ring_] > 118).mean() < .6 or veg[ring_].mean() > .12: continue
        if edge > .25 or fl < .58 or min(r[2] - r[0], r[3] - r[1]) < .9: continue
        if a >= 8: out['V'].append(r)
        elif max(r[2] - r[0], r[3] - r[1]) < 5: out['H'].append(r)
    # lower part
    fl = b[1]
    if '--lower' in sys.argv and fl >= 2 and area > 80 and not out['T'] and kind in ('house', 'apartments', 'kindergarten', 'public', 'school'):
        shd = (Lm < 80) & ins & ~veg & (B_ > R_ * .92); best = None; lo, hi = [None] * 2
        ut = [x for x in np.arange(U[:, 0].min(), U[:, 0].max(), q)]; vt = [x for x in np.arange(U[:, 1].min(), U[:, 1].max(), q)]
        uM0, vM0 = U.min(0); uM1, vM1 = U.max(0); N = ins.sum()
        def test(r):   # r = lower rect (local metres): touches the bbox on >= 1 side
            c0, c1, r0, r1 = [int(round(t)) for t in ((r[0] - u0) / q, (r[2] - u0) / q, (r[1] - v0) / q, (r[3] - v0) / q)]
            mm = np.zeros_like(ins); mm[r0:r1, c0:c1] = 1; mm &= ins; n1 = mm.sum()
            if (shd & ins & ~mm).sum() > .22 * (N - n1): return None
            if n1 < .15 * N or n1 > .55 * N: return None
            hi_ = ins & ~mm; sc = 0; tot = 0
            for (du, dv, inner) in ((1, 0, r[0] > uM0 + .3), (-1, 0, r[2] < uM1 - .3), (0, 1, r[1] > vM0 + .3), (0, -1, r[3] < vM1 - .3)):
                if not inner: continue
                dot = du * su + dv * sv   # inner edge whose lower side looks along the shadow
                if du == 1: a_ = shd[r0:r1, c0:c0 + 3] & ins[r0:r1, c0:c0 + 3]; b_ = ins[r0:r1, max(0, c0 - 5):c0 - 1] & ~shd[r0:r1, max(0, c0 - 5):c0 - 1]; ln = r1 - r0
                elif du == -1: a_ = shd[r0:r1, c1 - 3:c1]; b_ = ins[r0:r1, c1 + 1:c1 + 5] & ~shd[r0:r1, c1 + 1:c1 + 5]; ln = r1 - r0
                elif dv == 1: a_ = shd[r0:r0 + 3, c0:c1].T; b_ = (ins[max(0, r0 - 5):r0 - 1, c0:c1] & ~shd[max(0, r0 - 5):r0 - 1, c0:c1]).T; ln = c1 - c0
                else: a_ = shd[r1 - 3:r1, c0:c1].T; b_ = (ins[r1 + 1:r1 + 5, c0:c1] & ~shd[r1 + 1:r1 + 5, c0:c1]).T; ln = c1 - c0
                good = (a_.mean(1) > .6) & (b_.mean(1) > .7); tot += ln * max(.0, dot)
                if dot > .3: sc += good.sum()
            if tot < 4 / q * .5: return None
            fr = sc / tot
            # the rest of the lower part must be lit roof, not one dark mass, and the shadow must not be a thin line
            lit = 1 - (shd & mm).sum() / n1
            if fr < .78 or sc * q < 5 or min(r[2] - r[0], r[3] - r[1]) < 3.2: return None
            return (fr * math.sqrt(sc * q), r, fr) if lit > .4 else None
        cand = []
        for x in ut[4:-4]: cand += [[x, vM0, uM1, vM1], [uM0, vM0, x, vM1]]
        for x in vt[4:-4]: cand += [[uM0, x, uM1, vM1], [uM0, vM0, uM1, x]]
        for x in ut[4:-4:2]:
            for y in vt[4:-4:2]: cand += [[x, y, uM1, vM1], [x, vM0, uM1, y], [uM0, y, x, vM1], [uM0, vM0, x, y]]
        for r in cand:
            t = test(r)
            if t and (best is None or t[0] > best[0]): best = t
        if best: out['L'].append([snapr(list(best[1]), .8), best[2]])
    out['G'] = np.packbits(veg | (dark & (G_ > R_ * .9) & (B_ < G_ * 1.12))), veg.shape; return out
SHD = (0.93, -0.37)
def draw(o, sc=9):
    I = np.clip(o['I'], 0, 255).astype(np.uint8); im = cv2.resize(I, None, fx=sc / 2 * 1.0, fy=sc / 2 * 1.0, interpolation=cv2.INTER_CUBIC)[:, :, ::-1].copy(); raw = im.copy(); k = sc / 2 / q
    p = lambda u, v: (int((u - o['u0']) * k), int((v - o['v0']) * k)); ca, sa = math.cos(o['ang']), math.sin(o['ang'])
    cv2.polylines(im, [np.array([p((x - o['c'][0]) * ca + (zz - o['c'][1]) * sa, -(x - o['c'][0]) * sa + (zz - o['c'][1]) * ca) for x, zz in PS[o['i']]])], True, (0, 0, 255), 1)
    for m, _, en in o['T']:
        w, h = m[2] - m[0], m[3] - m[1]; e = min(w, h) / 2; al = w >= h; cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (0, 255, 255), 1); mu, mv = (m[0] + m[2]) / 2, (m[1] + m[3]) / 2
        a = [m[0] + (0 if en[0] else e), mv] if al else [mu, m[1] + (0 if en[0] else e)]; b = [m[2] - (0 if en[1] else e), mv] if al else [mu, m[3] - (0 if en[1] else e)]; cv2.line(im, p(*a), p(*b), (0, 255, 255), 2)
        for c, r_ in (((m[0], m[1]), a), ((m[2], m[3]), b), ((m[0], m[3]), a if al else b), ((m[2], m[1]), b if al else a)): cv2.line(im, p(*c), p(*r_), (0, 255, 255), 1)
    for m in o['F']: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (255, 255, 255), 2)
    for m in o['W']: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (0, 255, 0), 2)
    for m in o['V']: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (255, 60, 60), 2)
    for m in o['H']: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (255, 200, 0), 1)
    for m, f in o['L']: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), (255, 0, 255), 2)
    cv2.putText(im, str(o['i']), (3, 12), 0, .42, (0, 255, 0), 1); return np.hstack([raw, im])
def sheet(os_, fn, cw=310, cols=6, ch=215):
    T = []
    for o in os_:
        t = draw(o); s = min(cw / t.shape[1], ch / t.shape[0]); t = cv2.resize(t, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); c = np.zeros((ch, cw, 3), np.uint8); c[:t.shape[0], :t.shape[1]] = t[:ch, :cw]; T.append(c)
    while len(T) % cols: T.append(np.zeros((ch, cw, 3), np.uint8))
    cv2.imwrite(fn, np.vstack([np.hstack(T[r:r + cols]) for r in range(0, len(T), cols)]))
if __name__ == '__main__':
    arg = lambda n: _a[_a.index(n) + 1] if n in _a else None
    if arg('--ids'): ids = [int(x) for x in arg('--ids').split(',')]
    elif arg('--at'): x, zz, r = map(float, arg('--at').split(',')); ids = [k for k in range(len(BS)) if math.hypot(CC[k][0] - x, CC[k][1] - zz) < r]
    else: ids = list(range(len(BS)))
    from multiprocessing import Pool
    import time, pickle; t0 = time.time()
    with Pool(4) as P_: O = [o for o in P_.imap(measure, ids, 16) if o]
    print(len(O), 'measured in %.0f s;' % (time.time() - t0), {k: sum(1 for o in O if o[k]) for k in 'TWFLVH'}, 'wings', sum(len(o['T']) for o in O), 'gable ends', sum(sum(t[2]) for o in O for t in o['T']))
    if arg('--cache'): pickle.dump(O, open(arg('--cache'), 'wb'))
    if arg('--sheet'):
        if arg('--only'): O = [o for o in O if o.get(arg('--only'))]
        sheet(O[:54], arg('--sheet'))
    if '--write' in _a:
        from shapely.ops import unary_union
        bz = open('src/ext/eybiz.js', encoding='utf-8').read(); BZ = {e[0] for e in json.JSONDecoder().raw_decode(bz, bz.index('S:') + 2 if 'S:' in bz else bz.index('"S":') + 4)[0]}
        NB_ = len(BS); SS = {}; PP = []; XX = []; J = dict(join_style=2, mitre_limit=2.5); cnt = dict(trim=0, grown=0, low=0, wing=0); newp = {}
        def clean(g, mn):
            g = g.buffer(-.02, **J).buffer(.02, **J).simplify(.18)
            if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda t: t.area) if getattr(g, 'geoms', None) else Polygon()
            g = Polygon(g.exterior) if not g.is_empty else g
            return g if g.area > mn and g.is_valid else None
        for o in O:
            i = o['i']
            if not o['T']: continue
            b = BS[i]; kind = KINDS[b[0]]; ang = o['ang']; ca, sa = math.cos(ang), math.sin(ang); cx, cz = o['c']
            W_ = lambda m: Polygon([(cx + u * ca - v * sa, cz + u * sa + v * ca) for u, v in ((m[0], m[1]), (m[2], m[1]), (m[2], m[3]), (m[0], m[3]))])
            pg = Polygon(PS[i]).buffer(0)
            if pg.geom_type != 'Polygon': continue
            TU = unary_union([W_(t[0]) for t in o['T']]); T = [t for t in o['T']]
            fixed = i in BZ or (3268 < cx < 3422 and -428 < cz < -262) or kind not in ('house', 'kindergarten', 'apartments') or i >= NB_
            main = pg; pieces = []; wings = []
            if not fixed:
                g_ = main.union(TU.buffer(-.35, **J).intersection(pg.buffer(3.5, **J)))   # the roof is seen past the wall: the wall moves out
                if g_.area > main.area + 3: g_ = clean(g_, 25); (main, cnt['grown']) = (g_, cnt['grown'] + 1) if g_ is not None and g_.area < 1.45 * pg.area else (main, cnt['grown'])
                rest = main.difference(TU.buffer(.3, **J)); veg = np.unpackbits(o['G'][0])[:o['G'][1][0] * o['G'][1][1]].reshape(o['G'][1]) > 0
                rest = rest.buffer(-1.05, **J).buffer(1.05, **J).intersection(main.buffer(.01))
                for g in (getattr(rest, 'geoms', None) or [rest]):
                    if g.is_empty or g.geom_type != 'Polygon' or g.area < 8: continue
                    uv = np.array([((x - cx) * ca + (zz - cz) * sa, -(x - cx) * sa + (zz - cz) * ca) for x, zz in g.exterior.coords[:-1]]); mk = fill((uv - [o['u0'], o['v0']]) / q - .5, veg.shape[1], veg.shape[0])
                    vf = veg[mk].mean() if mk.any() else 0
                    if vf > .62: pieces.append(('trim', g))
                    elif g.area > 12 and b[1] >= 2 and b[2] < 125 and b[4] < 0: pieces.append(('low', g))
                cut = unary_union([g for _, g in pieces]) if pieces else None
                if cut is not None:
                    m2 = clean(main.difference(cut.buffer(.02, **J)), 32)
                    if m2 is None or m2.area < .42 * pg.area: pieces = []
                    else:
                        main = m2
                        for t_, g in pieces: cnt[t_] += 1
                for m in o['W']:
                    g = clean(W_(m).difference(main.buffer(.02, **J)), 9)
                    if g is not None: wings.append((g, m)); cnt['wing'] += 1
            E = lambda m, en: [round((cx + (m[0] + m[2]) / 2 * ca - (m[1] + m[3]) / 2 * sa - BX[0]) * 10), round((cz + (m[0] + m[2]) / 2 * sa + (m[1] + m[3]) / 2 * ca - BX[2]) * 10), round((m[2] - m[0]) * 10), round((m[3] - m[1]) * 10), en[0] + 2 * en[1]]
            SS[i] = [round(ang * 1000), [E(t[0], t[2]) for t in T], [E(m, [0, 0])[:4] for m in o['F']], 1 if o.get('grey') else 0]
            if main is not pg:
                e = main.exterior
                free = e.difference(unary_union([g for t_, g in pieces if t_ == 'low'] + [w[0] for w in wings]).buffer(.35)) if any(t_ == 'low' for t_, _ in pieces) or wings else e
                if free.is_empty: free = e
                dp = Point(BX[0] + b[5] / 10, BX[2] + b[6] / 10); d_ = free.interpolate(free.project(dp)) if free.geom_type != 'MultiLineString' else min((l.interpolate(l.project(dp)) for l in free.geoms if l.length > 1.6), key=lambda k: k.distance(dp), default=e.interpolate(e.project(dp)))
                PP.append([i, ring(list(e.coords)), round((d_.x - BX[0]) * 10), round((d_.y - BX[2]) * 10), minrect(list(e.coords)[:-1]) if b[7] else 0])
            h1 = 32 if b[1] <= 2 else b[2] - 31
            for t_, g in pieces:
                if t_ != 'low': continue
                g = clean(g.intersection(pg.buffer(3.6)), 10)
                if g is None: continue
                c_ = g.exterior.coords[0]; XX.append([0, max(1, round(h1 / 31)), h1, 0, -1, round((c_[0] - BX[0]) * 10), round((c_[1] - BX[2]) * 10), None, ring(list(g.exterior.coords)), NB_ + len(XX), i])
            for g, m in wings:
                c_ = g.exterior.coords[0]; idx = NB_ + len(XX); SS[idx] = [round(ang * 1000), [E(m, [0, 0])], [], 0]
                XX.append([0, 1, min(b[2], 32), 1, -1, round((c_[0] - BX[0]) * 10), round((c_[1] - BX[2]) * 10), None, ring(list(g.exterior.coords)), idx, i])
        js = '/* v138 real house shapes of Even Yehuda, measured on the GovMap 2026 orthophoto (Survey of Israel; reference only, no imagery shipped) by tools/evenyehuda/gm_shape.py. S: building index -> [frame angle mrad, tiled wings [x,z,w,d (dm in the EYD box),gable-end bits], flat roof pits [x,z,w,d], grey tile]; P: corrected outlines [index, ring, door x, door z, min rect]; X: extra volumes (EYD.B records + global index + parent index). */\nconst EYSHP=' + json.dumps(dict(S=SS, P=PP, X=XX), separators=(',', ':')) + ';\n'
        open('src/ext/eyshape.js', 'w', encoding='utf-8').write(js); print('eyshape.js %d kB' % (len(js) // 1024), 'roofs', len(SS), 'outlines', len(PP), 'extra volumes', len(XX), cnt)
