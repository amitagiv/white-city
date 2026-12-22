#!/usr/bin/env python3
"""v142: what stands on and beside every Even Yehuda house, measured on the cached GovMap 2026 orthophoto (Survey of Israel; reference
only, never shipped, no new requests). Works in the same per-building axis frame as gm_shape.py.
  S  stair room on a flat roof: a box whose cast shadow is seen on the roof (template: lit box, dark shadow down-sun, lit rim)
  V  photovoltaic field on the roof (dark blue, ruled texture, lit roof around it)
  P  paved patio touching a wall (at least 3.4 x 2.8 m)       C  paved strip for a car beside a wall (3.1 x 5.4 m)
writes src/ext/eyhouse.js: EYHSE[i]=[frame angle mrad, S, V, P, C], every rectangle [x,z,w,d] in dm from the EYD box corner.
Run from the repo root: python3 tools/evenyehuda/gm_house.py [--ids .. | --at x,z,r] [--sheet out.png] [--write]   (needs the scratch files of gm_edge.py)"""
import sys
_b = sys.argv[:]; exec(open('tools/evenyehuda/gm_shape.py').read().split("if __name__ == '__main__':")[0])
KERN = []
def kernels(su, sv):
    out = []
    for bw in (5, 6, 7, 8, 10):
        for bh in (5, 6, 7, 8, 10):
            for L in (3, 4.5, 6):
                m = 8; K = np.zeros((bh + 2 * m, bw + 2 * m)); box = np.zeros_like(K, bool); box[m:m + bh, m:m + bw] = 1; sh = np.zeros_like(box)
                for t in np.linspace(.3, 1, 8):
                    M_ = np.float32([[1, 0, su * L * t], [0, 1, sv * L * t]]); sh |= cv2.warpAffine(box.astype(np.float32), M_, (K.shape[1], K.shape[0])) > .5
                sh &= ~box; core = cv2.erode(sh.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0; near = cv2.dilate((sh | box).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; g1 = cv2.dilate((sh | box).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; rim = near & ~g1
                if core.sum() < 6: continue
                inner = cv2.erode(box.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                out.append((bw, bh, L, m, core / core.sum(), inner / inner.sum(), rim / rim.sum(), box | sh))
    return out
def obj(i):
    o = measure(i)
    if o is None: return None
    b = BS[i]; kind = KINDS[b[0]]; I, ins, tile, cov = o['I'], o['ins'], o['tile'], o['cov']; h, w = ins.shape; u0, v0 = o['u0'], o['v0']; R_, G_, B_ = I[..., 0], I[..., 1], I[..., 2]; Lm = I.mean(-1); V = I.max(-1); sat = (V - I.min(-1)) / np.maximum(V, 1)
    veg = (G_ >= R_ * .97) & (G_ > B_ * 1.12) & (V < 150); o['S'] = []; o['P'] = []; o['C'] = []
    flat = ins & ~cov & ~tile; med = np.median(Lm[flat]) if flat.sum() > 40 else 0; su, sv = o['sh']
    if kind in ('house', 'apartments', 'kindergarten', 'public', 'commercial', 'school') and flat.sum() * q * q > 45 and med > 105:
        dk = ((Lm < .62 * med) & ~veg).astype(np.float32); inn = ins.astype(np.float32); left = np.ones_like(ins)
        for rep in range(1 if kind == 'house' else 3):
            best = None
            for bw, bh, L, m, ks, kb, kr, full in kernels(su, sv):
                if full.shape[0] > h + 12 or full.shape[1] > w + 12: continue
                f = lambda s, k: cv2.filter2D(s, -1, k.astype(np.float32), borderType=cv2.BORDER_CONSTANT)
                a = f(dk, ks); bx = f(dk, kb); rm = f(dk, kr); fr = f(inn * left, (full / full.sum())); sc = a - 1.3 * bx - .8 * rm + .012 * (bw + bh); sc[fr < .93] = -9; k = np.unravel_index(np.argmax(sc), sc.shape)
                if best is None or sc[k] > best[0]: best = (sc[k], k, bw, bh, L, a[k], bx[k], rm[k], full.shape)
            if not best or best[5] < .8 or best[6] > .12 or best[7] > .3 or best[0] < .86: break
            (cy_, cx_), bw, bh = best[1], best[2], best[3]; r0 = cy_ - best[8][0] // 2 + 8; c0 = cx_ - best[8][1] // 2 + 8
            o['S'].append([u0 + c0 * q, v0 + r0 * q, u0 + (c0 + bw) * q, v0 + (r0 + bh) * q]); left[max(0, r0 - 2):r0 + bh + 2, max(0, c0 - 2):c0 + bw + 2] = 0
    if kind == 'house' and i not in SKIP:
        cx, cz = o['c']; ca, sa = math.cos(o['ang']), math.sin(o['ang']); oth = np.zeros_like(ins)
        for k in np.nonzero(np.hypot(CC[:, 0] - cx, CC[:, 1] - cz) < 60)[0]:
            if k != i: Uk = np.array([((x - cx) * ca + (zz - cz) * sa, -(x - cx) * sa + (zz - cz) * ca) for x, zz in PS[k]]); oth |= fill((Uk - [u0, v0]) / q - .5, w, h)
        pav = (Lm > 92) & (sat < .27) & ~veg & ~tile & (R_ < 1.22 * G_); s = np.where(pav, 1., 0.); s[ins | oth] = -9; ii = np.pad(s.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        wall = cv2.dilate(ins.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; wall &= ~ins; wi = np.pad(wall.astype(float).cumsum(0).cumsum(1), ((1, 0), (1, 0))); used = np.zeros_like(ins)
        def find(W_, H_, mn, tch):
            if W_ >= w or H_ >= h: return None
            box = lambda t: t[H_:, W_:] - t[:-H_, W_:] - t[H_:, :-W_] + t[:-H_, :-W_]
            a = box(ii) / (W_ * H_); t = box(wi); us = box(np.pad(used.astype(float).cumsum(0).cumsum(1), ((1, 0), (1, 0)))); a = np.where((t >= tch) & (us == 0), a, -9); k = np.unravel_index(np.argmax(a), a.shape); return (a[k], k, W_, H_) if a[k] >= mn else None
        # patio: the largest paved rectangle along a wall, 2.8 m deep
        for L in (14, 12, 10, 8, 7):
            c = [t for t in (find(L, 6, .84, L - 2), find(6, L, .84, L - 2)) if t]
            if c:
                a, k, W_, H_ = max(c); g_ = Lm[k[0]:k[0] + H_, k[1]:k[1] + W_]; o['P'].append([u0 + k[1] * q, v0 + k[0] * q, u0 + (k[1] + W_) * q, v0 + (k[0] + H_) * q, 1 if np.median(g_) > 168 and np.percentile(g_, 20) > 140 else 0]); used[k[0]:k[0] + H_, k[1]:k[1] + W_] = 1; break
        for rep in range(2):
            c = [t for t in (find(6, 11, .86, 5), find(11, 6, .86, 5)) if t]
            if not c: break
            a, k, W_, H_ = max(c); o['C'].append([u0 + k[1] * q, v0 + k[0] * q, u0 + (k[1] + W_) * q, v0 + (k[0] + H_) * q]); used[k[0]:k[0] + H_, k[1]:k[1] + W_] = 1
    return o
def draw2(o, sc=9):
    im = draw(o, sc); k = sc / 2 / q; W2 = im.shape[1] // 2
    p = lambda u, v: (W2 + int((u - o['u0']) * k), int((v - o['v0']) * k))
    for K, c in (('S', (255, 255, 0)), ('P', (0, 255, 0)), ('C', (0, 140, 255))):
        for m in o[K]: cv2.rectangle(im, p(m[0], m[1]), p(m[2], m[3]), c, 2)
    return im
if __name__ == '__main__':
    a_ = lambda n: _b[_b.index(n) + 1] if n in _b else None
    if a_('--ids'): ids = [int(x) for x in a_('--ids').split(',')]
    elif a_('--at'): x, zz, r = map(float, a_('--at').split(',')); ids = [k for k in range(len(BS)) if math.hypot(CC[k][0] - x, CC[k][1] - zz) < r]
    else: ids = list(range(len(BS)))
    from multiprocessing import Pool
    import time; t0 = time.time()
    with Pool(4) as P_: O = [o for o in P_.imap(obj, ids, 16) if o]
    print(len(O), 'in %.0f s' % (time.time() - t0), {k: sum(1 for o in O if o[k]) for k in 'SVPC'})
    if a_('--sheet'):
        draw = draw; T = [];
        for o in [o for o in O if o['S'] or o['V'] or o['P'] or o['C']][:42]:
            t = draw2(o); s = min(310 / t.shape[1], 215 / t.shape[0]); t = cv2.resize(t, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); c = np.zeros((215, 310, 3), np.uint8); c[:t.shape[0], :t.shape[1]] = t[:215, :310]; T.append(c)
        while len(T) % 6: T.append(np.zeros((215, 310, 3), np.uint8))
        cv2.imwrite(a_('--sheet'), np.vstack([np.hstack(T[r:r + 6]) for r in range(0, len(T), 6)]))
    if '--write' in _b:
        J = {}
        for o in O:
            ca, sa = math.cos(o['ang']), math.sin(o['ang']); cx, cz = o['c']
            E = lambda m: [round((cx + (m[0] + m[2]) / 2 * ca - (m[1] + m[3]) / 2 * sa - BX[0]) * 10), round((cz + (m[0] + m[2]) / 2 * sa + (m[1] + m[3]) / 2 * ca - BX[2]) * 10), round((m[2] - m[0]) * 10), round((m[3] - m[1]) * 10)] + ([m[4]] if len(m) > 4 else [])
            if any(o[k] for k in 'SVPC'): J[o['i']] = [round(o['ang'] * 1000)] + [[E(m) for m in o[k]] for k in 'SVPC']
        js = '/* v142 stair rooms, photovoltaic fields, paved patios and car strips of the Even Yehuda houses, measured on the GovMap 2026 orthophoto (Survey of Israel; reference only, no imagery shipped) by tools/evenyehuda/gm_house.py: building -> [angle mrad, S, V, P, C], rectangles [x,z,w,d] in dm from the EYD box corner; P has a 5th value 1 = a white roof (covered terrace), 0 = open paving */\nconst EYHSE=' + json.dumps(J, separators=(',', ':')) + ';'
        open('src/ext/eyhouse.js', 'w').write(js); print(len(js) // 1024, 'kB')
