"""v160 fight clips: CMU BVH window -> one-shot clip on the game's 16-bone rig.
Convention: +z = towards the opponent (the striking limb lies on the z axis from the hips at contact), hips xz = root motion, soles planted by IK."""
import numpy as np, functools
import gaitlib as g
from gaitlib import IX, OFF, RP, un, rx, bp, TOE, HEEL, TIP
from fight_scan import raw, yaw_of
FPS = 60
@functools.lru_cache(None)
def take(path):
    J, G, P, ix, ft = raw(path, FPS); n = len(G); f = G[:, 0][:, :, 2]; yw = np.unwrap(np.arctan2(f[:, 0], f[:, 2])); Ry = rx('Y', -yw)
    G2 = np.einsum('fij,fkjl->fkil', Ry, G); P2 = np.einsum('fij,fkj->fki', Ry, P - P[:, :1] * [1, 0, 1]); D = dict(J=J, ix=ix, G=G2, P=P2)
    R, W = g.retarget(D, lat=1, foot=1); W = np.einsum('fij,fkjl->fkil', rx('Y', yw), W); return dict(W=W, hip=P[:, 0].copy(), n=n, ft=ft)
def lowfoot(W, P, s): o = IX['o' + s]; return g.low(W, P, s)
def turn(M, a0, a1):
    a0, a1 = un(a0), un(a1); v = np.cross(a0, a1); c = np.sum(a0 * a1, 1); K = np.zeros((len(M), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -v[:, 2], v[:, 1], v[:, 2], -v[:, 0], -v[:, 1], v[:, 0]
    return (np.eye(3) + K + K @ K / np.maximum(1 + c, .05)[:, None, None]) @ M
def ik(W, P, chain, tgt, pole=None):
    """two-bone IK on world rotations: chain (upper, lower, end); the end keeps its world rotation; the hinge plane stays (or bends toward pole)"""
    t, sh, o = [IX[c] for c in chain]; H = P[:, t]; l1, l2 = np.linalg.norm(OFF[sh]), np.linalg.norm(OFF[o]); v = tgt - H; d = np.linalg.norm(v, axis=1); D = np.clip(d, .12, (l1 + l2) * .998); u = un(v); kn = P[:, sh] - H
    if pole is not None: kn = kn * .15 + pole
    pl = un(kn - np.sum(kn * u, 1, keepdims=True) * u + 1e-6); ca = np.clip((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1); K = H + u * (l1 * ca)[:, None] + pl * (l1 * np.sqrt(1 - ca * ca))[:, None]; A = H + u * D[:, None]
    W = W.copy(); W[:, t] = turn(W[:, t], P[:, sh] - H, K - H); Wsh = W[:, sh]; W[:, sh] = turn(Wsh, P[:, o] - P[:, sh], A - K); return W
def soft(x, k):
    if k < 1: return x
    return g.box(x, k + 1)
def runs(c, mn):
    o = []; i = 0
    while i < len(c):
        if c[i]:
            j = i
            while j < len(c) and c[j]: j += 1
            if j - i >= mn: o.append((i, j))
            i = j
        else: i += 1
    return o
def plant(W, hip, floor=True, air=False):
    """world rotations + hip path -> nothing slides or sinks: every contact run of a foot holds one spot, the hips keep the recorded height unless a leg is too short"""
    n = len(W); R = g.local(W); _, P = g.pose_fk(R, hip); lo = {s: g.low(W, P, s) for s in 'LR'}; m = np.minimum(lo['L'], lo['R'])
    if not air: e = soft(m, 5); hip = hip.copy(); hip[:, 1] -= e; _, P = g.pose_fk(R, hip); lo = {s: g.low(W, P, s) for s in 'LR'}
    con = {}
    for s in 'LR':
        o = IX['o' + s]; tip = P[:, o] + np.einsum('fij,j->fi', W[:, o], TIP(s)); heel = P[:, o] + np.einsum('fij,j->fi', W[:, o], HEEL); pick = tip * .75 + heel * .25; v = np.linalg.norm(np.gradient(soft(pick, 2), 1 / FPS, axis=0)[:, [0, 2]], axis=1)
        c = (v < .55) & (lo[s] < .07); con[s] = c; d = np.zeros((n, 3)); idx = []; val = []
        for a, b in runs(c, 4):
            q = pick[a:b][:, [0, 2]].mean(0); i = np.arange(a, b); dd = np.c_[q[0] - pick[a:b, 0], -lo[s][a:b], q[1] - pick[a:b, 2]]; idx += list(i); val += list(dd)
        if idx: idx = np.array(idx); val = np.array(val); d = np.stack([np.interp(np.arange(n), idx, val[:, k]) for k in range(3)], 1); d = soft(d, 2)
        tgt = P[:, o] + d; up = np.maximum(0, .01 - (g.shoe(W, P, s) + d[:, 1])) * ~c; tgt[:, 1] += soft(up[:, None], 2)[:, 0]
        W = ik(W, P, ('t' + s, 's' + s, 'o' + s), tgt); R = g.local(W); _, P = g.pose_fk(R, hip)
    return W, hip, con
TIPL = {'hL': ('hL', [0, 0, 0]), 'hR': ('hR', [0, 0, 0]), 'oL': ('oL', None), 'oR': ('oR', None), 'sL': ('sL', [0, 0, .06]), 'sR': ('sR', [0, 0, .06]), 'fL': ('fL', [0, 0, 0]), 'fR': ('fR', [0, 0, 0])}
def tipof(W, hip, l):
    R = g.local(W); _, P = g.pose_fk(R, hip); b = IX[l]
    if l[0] == 'h': s = l[1]; off = (bp('finger' + s) - bp('h' + s)) * .75
    elif l[0] == 'o': off = TIP(l[1]) * .8
    else: off = np.array([0, 0, .06 if l[0] == 's' else 0])
    return P[:, b] + np.einsum('fij,j->fi', W[:, b], off)
def cut(path, t0, tc, t1, limb, yaw=None, air=False):
    """window t0..t1 (s) with contact at tc -> dict(W, hip, c)"""
    T = take(path); a, b, c = [int(round(t / T['ft'])) for t in (t0, t1, tc)]; a = max(a, 0); b = min(b, T['n'] - 1); W = T['W'][a:b + 1].copy(); hip = T['hip'][a:b + 1].copy(); c -= a
    if yaw is None: p = tipof(W, hip, limb)[c] - hip[c]; yaw = np.arctan2(p[0], p[2])
    Ry = rx('Y', np.full(len(W), -yaw)); W = np.einsum('fij,fkjl->fkil', Ry, W); hip = np.einsum('ij,fj->fi', Ry[0], hip); hip[:, [0, 2]] -= hip[0, [0, 2]]
    W, hip, con = plant(W, hip, air=air); return dict(W=W, hip=hip, c=c, limb=limb, con=con)
MIR = np.diag([-1., 1, 1])
def mirror(C):
    W = MIR @ C['W'][:, g.MI] @ MIR; hip = C['hip'] * [-1, 1, 1]; l = C['limb']; l = l and l[0] + {'L': 'R', 'R': 'L'}[l[1]]; return dict(C, W=W, hip=hip, limb=l)
def q_of(C): return g.cont(g.m2q(g.local(C['W'])))
def resample(q, hip, t):
    i = np.clip(np.floor(t).astype(int), 0, len(q) - 2); u = t - i; return un(q[i] * (1 - u)[:, None, None] + q[i + 1] * u[:, None, None]), hip[i] * (1 - u)[:, None] + hip[i + 1] * u[:, None]
# ---- picture: capsule figures, side and front
from PIL import Image, ImageDraw
SEG = [('hips', 'chest', .13), ('chest', 'head', .07), ('uL', 'fL', .05), ('fL', 'hL', .042), ('uR', 'fR', .05), ('fR', 'hR', .042), ('tL', 'sL', .075), ('sL', 'oL', .055), ('tR', 'sR', .075), ('sR', 'oR', .055), ('hips', 'tL', .09), ('hips', 'tR', .09), ('chest', 'uL', .07), ('chest', 'uR', .07)]
def draw(d, W, P, ox, oy, S, view, foe=None):
    pr = (lambda p: (ox + S * p[2], oy - S * p[1], p[0])) if view == 'side' else (lambda p: (ox - S * p[0], oy - S * p[1], p[2])); it = []
    for a, b, r in SEG: A, B = pr(P[IX[a]]), pr(P[IX[b]]); it.append(((A[2] + B[2]) / 2, A, B, r, (200, 90, 60) if b.endswith('R') or a.endswith('R') else (60, 110, 200) if b.endswith('L') or a.endswith('L') else (120, 120, 125)))
    for s in 'LR':
        o = IX['o' + s]; it.append((pr(P[o])[2], pr(P[o] + W[o] @ HEEL), pr(P[o] + W[o] @ TIP(s)), .035, (150, 60, 40) if s == 'R' else (40, 70, 150))); h = IX['h' + s]; q = pr(P[h] + W[h] @ ((bp('finger' + s) - bp('h' + s)) * .6)); it.append((q[2], pr(P[h]), q, .05, (235, 130, 90) if s == 'R' else (100, 150, 240)))
    h = P[IX['head']] + W[IX['head']] @ np.array([0, .1, .02]); q = pr(h); it.append((q[2], q, pr(h + W[IX['head']] @ np.array([0, 0, .07])), .1, (225, 180, 150)))
    for z, A, B, r, c in sorted(it, key=lambda x: x[0]):
        w = max(2, int(2 * r * S)); d.line([A[:2], B[:2]], fill=c, width=w); [d.ellipse([q[0] - w / 2, q[1] - w / 2, q[0] + w / 2, q[1] + w / 2], fill=c) for q in (A, B)]
def strip(clips, out, n=8, S=84, views=('side', 'front')):
    cw, ch = int(S * 1.75), int(S * 2.05); im = Image.new('RGB', (cw * n * len(views), ch * len(clips)), (232, 234, 236)); d = ImageDraw.Draw(im)
    for r, (nm, C) in enumerate(clips):
        T = len(C['W']); c = C.get('c') or T // 2; f = sorted(set([int(round(x)) for x in np.r_[np.linspace(0, c, n // 2 + 1), np.linspace(c, T - 1, n - n // 2)]]))[:n]; _, P = g.pose_fk(g.local(C['W']), C['hip'])
        for v, vw in enumerate(views):
            for k, i in enumerate(f):
                x = (v * n + k) * cw; y = (r + 1) * ch - 12; d.line([x, y, x + cw, y], fill=(150, 150, 150)); p = P[i].copy(); p[:, 0] -= 0; draw(d, C['W'][i], p, x + cw * (.36 if vw == 'side' else .5), y, S, vw)
                if i == c: d.rectangle([x + 1, r * ch + 1, x + cw - 2, (r + 1) * ch - 2], outline=(220, 40, 40), width=2)
        d.text((4, r * ch + 3), '%s  %.2fs c%.2f' % (nm, T / FPS, c / FPS), fill=(0, 0, 0))
    im.save(out, quality=88)
