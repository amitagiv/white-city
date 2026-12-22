"""v143 gait library: CMU BVH -> one clean, planted loop on the game's 16-bone rig (used by gaits.py).
- vectorised BVH reader / FK, whole-limb retarget (direction + hinge plane), pelvis, spine and head kept as recorded
- cycle(): the steadiest left-contact to left-contact cycle of the take, loop error spread, part of the left/right difference averaged out (one repeated cycle would look like a limp)
- plant(): contact by the source foot, hips put at the height where the sole touches, stance foot moves back exactly one stride per loop (two-bone IK), so nothing slides or sinks"""
import numpy as np, json, os, functools
HERE = os.path.dirname(os.path.abspath(__file__)); BJ = json.load(open(HERE + '/bones.json'))
ORDER = ['hips', 'spine', 'chest', 'head', 'uL', 'fL', 'hL', 'uR', 'fR', 'hR', 'tL', 'sL', 'oL', 'tR', 'sR', 'oR']; IX = {k: i for i, k in enumerate(ORDER)}
PAR = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14]
def bp(k): return np.array(BJ[k] if k in BJ else np.array(BJ[k.replace('R', 'L')]) * [-1, 1, 1], float)
RP = np.array([bp(k) for k in ORDER]); OFF = np.array([RP[i] - (RP[p] if p >= 0 else 0) for i, p in enumerate(PAR)])
TOE = {s: bp('toe' + s) - bp('o' + s) for s in 'LR'}; N = 40
HEEL = np.array([0, -RP[IX['oL'], 1] + .004, -.055]); TIP = lambda s: np.array([TOE[s][0], -RP[IX['oL'], 1] + .004, TOE[s][2] - .03])
un = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def rx(ax, a):
    c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a)
    m = {'X': [o, z, z, z, c, -s, z, s, c], 'Y': [c, z, s, z, o, z, -s, z, c], 'Z': [c, -s, z, s, c, z, z, z, o]}[ax]
    return np.stack(m, -1).reshape(a.shape + (3, 3))
def euler(x, y, z): return rx('Y', y) @ rx('X', x) @ rx('Z', z)          # 'YXZ' like the game
def toeuler(M): x = np.arcsin(np.clip(-M[..., 1, 2], -1, 1)); return x, np.arctan2(M[..., 0, 2], M[..., 2, 2]), np.arctan2(M[..., 1, 0], M[..., 1, 1])
def q2m(q):
    x, y, z, w = np.moveaxis(un(q), -1, 0)
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))
def m2q(M):
    m = M; t = [1 + m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] + m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] - m[..., 1, 1] + m[..., 2, 2], 1 + m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2]]
    a, b, c = m[..., 2, 1] - m[..., 1, 2], m[..., 0, 2] - m[..., 2, 0], m[..., 1, 0] - m[..., 0, 1]; d, e, f = m[..., 0, 1] + m[..., 1, 0], m[..., 0, 2] + m[..., 2, 0], m[..., 1, 2] + m[..., 2, 1]
    C = np.stack([np.stack([t[0], d, e, a], -1), np.stack([d, t[1], f, b], -1), np.stack([e, f, t[2], c], -1), np.stack([a, b, c, t[3]], -1)], -2)
    k = np.argmax(np.stack(t, -1), -1); return un(np.take_along_axis(C, k[..., None, None], -2)[..., 0, :])
def cont(q):
    q = q.copy()
    for i in range(1, len(q)): s = np.sum(q[i] * q[i - 1], -1) < 0; q[i][s] *= -1
    return q
def minrot(a, b):
    a, b = un(a), un(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def frame(a, sv): x = un(a); z = un(sv - np.sum(sv * x, -1, keepdims=True) * x); return np.stack([x, np.cross(z, x), z], -1)
def parse(path):
    t = open(path).read(); head, mot = t.split('MOTION'); J = []; st = []; cur = None; c = 0; end = False
    for ln in head.splitlines():
        w = ln.split()
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): J.append(dict(n=w[1], p=st[-1] if st else -1, ch=[])); cur = len(J) - 1; end = False
        elif w[0] == 'End': end = True
        elif w[0] == '{': st.append(cur if not end else -9)
        elif w[0] == '}': st.pop(); end = False
        elif w[0] == 'OFFSET' and not end: J[cur]['off'] = np.array([float(x) for x in w[1:4]])
        elif w[0] == 'CHANNELS': J[cur]['ch'] = w[2:]; J[cur]['c0'] = c; c += int(w[1])
    L = mot.strip().splitlines(); ft = float(L[1].split()[-1]); V = np.array(' '.join(L[2:]).split(), float).reshape(-1, c); return J, V, ft
def fk(J, V):
    n = len(V); G = np.zeros((n, len(J), 3, 3)); P = np.zeros((n, len(J), 3))
    for k, j in enumerate(J):
        L = np.broadcast_to(np.eye(3), (n, 3, 3)); pos = np.tile(j['off'], (n, 1))
        for i, c in enumerate(j['ch']):
            v = V[:, j['c0'] + i]
            if c.endswith('rotation'): L = L @ rx(c[0], np.radians(v))
            else: pos[:, 'XYZ'.index(c[0])] = v
        p = j['p']
        if p < 0: G[:, k], P[:, k] = L, pos
        else: G[:, k] = G[:, p] @ L; P[:, k] = P[:, p] + np.einsum('fij,j->fi', G[:, p], j['off'])
    return G, P
def box(x, k):
    if k < 2: return x
    p = np.pad(x, [(k, k)] + [(0, 0)] * (x.ndim - 1), 'edge'); w = np.hanning(2 * k + 1)[:]; w /= w.sum(); return np.apply_along_axis(lambda a: np.convolve(a, w, 'same'), 0, p)[k:-k]
def pose_fk(R, hip):
    """local rotations (n,16,3,3) + hip position (n,3) -> world rotations, positions"""
    n = len(R); W = np.zeros_like(R); P = np.zeros((n, 16, 3))
    for i, p in enumerate(PAR):
        if p < 0: W[:, i] = R[:, i]; P[:, i] = hip
        else: W[:, i] = W[:, p] @ R[:, i]; P[:, i] = P[:, p] + np.einsum('fij,j->fi', W[:, p], OFF[i])
    return W, P
def local(W): return np.stack([W[:, i] if p < 0 else np.swapaxes(W[:, p], -1, -2) @ W[:, i] for i, p in enumerate(PAR)], 1)
@functools.lru_cache(None)
def load(path):
    J, V, ft = parse(path); st = max(1, round(1 / 60 / ft)); V = V[::st]; ft *= st; G, P = fk(J, V); ix = {j['n']: k for k, j in enumerate(J)}; n = len(V)
    # the first frame of the CMU files is a T-pose
    G, P = G[1:], P[1:]; n -= 1
    leg = np.linalg.norm(J[ix['LeftLeg']]['off']) + np.linalg.norm(J[ix['LeftFoot']]['off']); sc = (RP[IX['tL'], 1] - RP[IX['oL'], 1]) / leg; P = P * sc
    # travel direction, frame by frame but smooth (a take may curve a little)
    ex = int(.5 / ft); a0, a1 = P[:, 0][:1], P[:, 0][-1:]; hp = box(np.r_[2 * a0 - P[1:ex + 1, 0][::-1], P[:, 0], 2 * a1 - P[-ex - 1:-1, 0][::-1]], int(.3 / ft))[ex:-ex]; v = np.gradient(hp[:, [0, 2]], ft, axis=0); sp = np.linalg.norm(v, axis=1); v = box(v, int(.35 / ft)); yaw = np.unwrap(np.arctan2(v[:, 0], v[:, 1]))
    Ry = rx('Y', -yaw); Gf = np.einsum('fij,fkjl->fkil', Ry, G); Rl = np.einsum('fij,fkj->fki', Ry, P - P[:, :1] * [1, 0, 1])
    return dict(J=J, ix=ix, G=Gf, P=Rl, sp=sp, yaw=yaw, ft=ft, sc=sc)
def retarget(D, lat=.8, foot=.6):
    J, ix, G, P = D['J'], D['ix'], D['G'], D['P']; n = len(G); W = np.zeros((n, 16, 3, 3)); g = lambda s: P[:, ix[s]]; o = lambda s: J[ix[s]]['off']
    W[:, 0] = G[:, ix['Hips']]; W[:, 1] = G[:, ix['LowerBack']] @ minrot(bp('chest') - bp('spine'), o('Spine')); W[:, 2] = G[:, ix['Spine1']] @ minrot(bp('head') - bp('chest'), o('Neck1')); W[:, 3] = G[:, ix['Head']]
    fwc = G[:, ix['Spine1']][:, :, 2]; fwh = G[:, ix['Hips']][:, :, 2]
    for s, S in (('L', 'Left'), ('R', 'Right')):
        du, df = g(S + 'ForeArm') - g(S + 'Arm'), g(S + 'Hand') - g(S + 'ForeArm'); sa = un(np.cross(un(du), un(df)) + .25 * np.cross(un(du), fwc))
        ru, rf = bp('f' + s) - bp('u' + s), bp('h' + s) - bp('f' + s); ha = un(np.cross(ru, [0, 0, 1.]))
        W[:, IX['u' + s]] = frame(du, sa) @ frame(ru, ha).T; W[:, IX['f' + s]] = frame(df, sa) @ frame(rf, ha).T; W[:, IX['h' + s]] = W[:, IX['f' + s]]
        dt, ds, do = g(S + 'Leg') - g(S + 'UpLeg'), g(S + 'Foot') - g(S + 'Leg'), g(S + 'ToeBase') - g(S + 'Foot'); dt, ds, do = dt * [lat, 1, 1], ds * [lat, 1, 1], do * [foot, 1, 1]
        rt, rs, ro = bp('s' + s) - bp('t' + s), bp('o' + s) - bp('s' + s), TOE[s]; hl = un(np.cross(rt, [0, 0, -1.])); fl = fwh * [.5, 1, 1]
        sl = un(np.cross(un(dt), un(ds)) * [1, .4, .4] + .5 * np.cross(un(dt), -fl))
        W[:, IX['t' + s]] = frame(dt, sl) @ frame(rt, hl).T; W[:, IX['s' + s]] = frame(ds, sl) @ frame(rs, hl).T; W[:, IX['o' + s]] = frame(do, sl) @ frame(ro, hl).T
    # the skeletons rest with their feet at slightly different angles: a flat stance foot must be flat on ours
    return local(W), W
def contacts(D, s, lo):
    """frames where the source foot is on the ground: toe or heel low and the foot moving back at body speed"""
    P, ix, ft = D['P'], D['ix'], D['ft']; S = {'L': 'Left', 'R': 'Right'}[s]; t, a = P[:, ix[S + 'ToeBase']], P[:, ix[S + 'Foot']]; r = np.zeros(len(P), bool)
    for q in (t, a):
        w = q.copy(); vz = np.gradient(w[:, 2], ft) + D['sp']; vy = np.gradient(w[:, 1], ft); fl = np.percentile(q[:, 1], 4); r |= (np.hypot(vz, vy) < .33 * D['sp'] + .25) & (q[:, 1] < fl + .06)
    r = np.convolve(r, np.ones(3), 'same') >= 2; return r
def cycle(path, lo, hi, sym=.35, sig=.8):
    D = load(path); R, W = retarget(D); ft = D['ft']; n = len(R); sp = D['sp']; q = cont(m2q(R)); cl, cr = contacts(D, 'L', lo), contacts(D, 'R', lo); hs = [i for i in range(2, n) if cl[i] and not cl[i - 1] and not cl[i - 2]]
    vmax = np.percentile(sp, 88); best = None; yr = np.abs(np.gradient(D['yaw'], ft))
    for a, b, lim in ((a, b, l) for l in (.82, .62, .4) for a in hs for b in hs):
            T = (b - a) * ft
            if best and best[3] != lim: break
            if not lo <= T <= hi or b >= n - 1: continue
            if sp[a:b].min() < lim * vmax: continue
            e = np.sum((q[a] - q[b]) ** 2) + np.sum((q[a + 1] - q[b + 1]) ** 2) + 3 * abs(sp[a] - sp[b]) / vmax + .6 * yr[a:b].mean() + 6 * (D['P'][a, 0, 1] - D['P'][b, 0, 1]) ** 2
            if best is None or e < best[0]: best = (e, a, b, lim)
    if best is None: return None
    e, a, b, _ = best; T = b - a; t = np.arange(N) / N * T + a
    def res(x):
        seg = x[a:b + 1].copy(); k = np.linspace(0, 1, T + 1).reshape((-1,) + (1,) * (x.ndim - 1)); seg = seg + (seg[0] - seg[-1]) * k; i = (t - a).astype(int); u = (t - a - i).reshape((-1,) + (1,) * (x.ndim - 1)); return seg[i] * (1 - u) + seg[np.minimum(i + 1, T)] * u
    Q = q[a:b + 1].copy()
    s = np.sum(Q[-1] * Q[0], -1) < 0; Q[-1:, s] *= 1
    oq = un(res(q)); hip = np.stack([D['P'][:, 0, 0] * 0, D['P'][:, 0, 1], sp * 0], 1); h = res(hip)[:, 1]
    # sideways sway of the pelvis about the travel line (kept small, from the feet)
    con = {s: np.array([c[int(round(x))] for x in t]) for s, c in (('L', cl), ('R', cr))}
    # mirror: swap sides, half a cycle later
    MI = [0, 1, 2, 3, 7, 8, 9, 4, 5, 6, 13, 14, 15, 10, 11, 12]; off = np.argmax(con['R'] & ~np.roll(con['R'], 1)); mq = np.roll(oq, -off, 0)[:, MI] * [1, -1, -1, 1]
    mq = np.where(np.sum(mq * oq, -1, keepdims=True) < 0, -mq, mq); oq = un(oq * (1 - sym) + mq * sym); h = h * (1 - sym) + np.roll(h, -off) * sym
    # light circular smoothing: marker jitter only
    k = np.arange(-3, 4); w = np.exp(-.5 * (k / sig) ** 2); w /= w.sum(); sq = sum(ww * np.where(np.sum(np.roll(oq, -kk, 0) * oq, -1, keepdims=True) < 0, -1, 1) * np.roll(oq, -kk, 0) for kk, ww in zip(k, w)); h = sum(ww * np.roll(h, -kk) for kk, ww in zip(k, w))
    return dict(R=q2m(un(sq)), h=h, con=con, off=off / N, per=T * ft, dist=sp[a:b].mean() * T * ft, err=e, v=sp[a:b].mean())
MI = [0, 1, 2, 3, 7, 8, 9, 4, 5, 6, 13, 14, 15, 10, 11, 12]
def smooth(oq, h, sig):
    k = np.arange(-3, 4); w = np.exp(-.5 * (k / sig) ** 2); w /= w.sum(); return un(sum(ww * np.where(np.sum(np.roll(oq, -kk, 0) * oq, -1, keepdims=True) < 0, -1, 1) * np.roll(oq, -kk, 0) for kk, ww in zip(k, w))), sum(ww * np.roll(h, -kk) for kk, ww in zip(k, w))
def step(path, lo=.16, hi=.45, sig=.8, vmin=.8, nth=0):
    """runs: the takes are a few strides long, so one clean step (contact to the other foot's contact) and its mirror image make the loop"""
    D = load(path); R, W = retarget(D); ft = D['ft']; n = len(R); sp = D['sp']; q = cont(m2q(R)); c = {'L': contacts(D, 'L', 0), 'R': contacts(D, 'R', 0)}; vmax = np.percentile(sp, 90); st = []; yr = np.abs(np.gradient(D['yaw'], ft))
    hs = sorted((i, s) for s in 'LR' for i in range(3, n) if c[s][i] and not c[s][i - 1] and not c[s][i - 2] and not c[s][i - 3])
    M = lambda x: x[..., MI, :] * [1, -1, -1, 1]
    for (a, s), (b, s2) in zip(hs, hs[1:]):
        if s == s2 or not lo <= (b - a) * ft <= hi or b >= n - 1 or sp[a:b].min() < vmin * vmax: continue
        d = lambda x, y: np.sum(np.minimum(np.sum((x - y) ** 2, -1), np.sum((x + y) ** 2, -1)))
        st.append((d(q[b], M(q[a])) + d(q[b + 1], M(q[a + 1])) + .5 * yr[a:b].mean() + 4 * (D['P'][a, 0, 1] - D['P'][b, 0, 1]) ** 2 - .15 * sp[a:b].mean() / vmax, a, b, s))
    if not st: return None
    st.sort(key=lambda x: x[0]); e, a, b, s = st[min(nth, len(st) - 1)]; T = b - a; H = N // 2; t = np.arange(H) / H * T
    x = q[a:b + 1].copy(); y = D['P'][a:b + 1, 0, 1].copy(); g = M(x[0]); g = np.where(np.sum(g * x[-1], -1, keepdims=True) < 0, -g, g); k = np.linspace(0, 1, T + 1); x += (g - x[-1])[None] * k[:, None, None] - 0; y += (y[0] - y[-1]) * k
    i = t.astype(int); u = t - i; hq = un(x[i] * (1 - u)[:, None, None] + x[i + 1] * u[:, None, None]); hy = y[i] * (1 - u) + y[i + 1] * u
    if s == 'R': hq = M(hq)
    oq = np.r_[hq, M(hq)]; oq = cont(oq); h = np.r_[hy, hy]; con0 = c[s][a:b + 1][np.minimum(np.round(t).astype(int), T)]; z = np.zeros(H, bool); con = {'L': np.r_[con0, z], 'R': np.r_[z, con0]}
    oq, h = smooth(oq, h, sig); return dict(R=q2m(oq), h=h, con=con, off=.5, per=2 * T * ft, dist=2 * sp[a:b].mean() * T * ft, err=e, v=sp[a:b].mean())
def shoe(W, P, s):   # the real shoe is longer than the foot bones
    o = IX['o' + s]; t = TIP(s) + [0, -.006, .055]; h = HEEL + [0, -.006, -.03]; return np.minimum(P[:, o, 1] + np.einsum('fj,j->f', W[:, o, 1], h), P[:, o, 1] + np.einsum('fj,j->f', W[:, o, 1], t))
def low(W, P, s):
    o = IX['o' + s]; return np.minimum(P[:, o, 1] + np.einsum('fj,j->f', W[:, o, 1], HEEL), P[:, o, 1] + np.einsum('fj,j->f', W[:, o, 1], TIP(s)))
def win(c):
    """longest contact run of a circular mask -> (start, length)"""
    if c.all() or not c.any(): return 0, 0
    b = (0, 0); d = np.r_[c, c]; i = 0
    while i < N:
        if d[i] and not d[i - 1]:
            j = i
            while d[j]: j += 1
            if j - i > b[1]: b = (i, j - i)
            i = j
        else: i += 1
    return b
def circ(x, idx):
    """fill a circular series known on idx (sorted, may wrap): smooth interpolation between the known ends"""
    idx = np.array(sorted(set(i % N for i in idx))); f = np.array([x[i] for i in idx]); xx = np.r_[idx - N, idx, idx + N]; ff = np.r_[f, f, f]; out = np.interp(np.arange(N), xx, ff); return out
def plant(C, stance=None, latw=None, run=True, bounce=1.):
    R = C['R'].copy(); W, P = pose_fk(R, np.zeros((N, 3)) + [0, RP[0, 1], 0]); k = np.arange(N); stw = {}
    for s in 'LR':
        a, L = win(C['con'][s]); stw[s] = (a, L)
    lo = {s: low(W, P, s) for s in 'LR'}; m = np.minimum(lo['L'], lo['R'])
    gr = sorted(set((a + i) % N for a, L in stw.values() for i in range(L)))
    # hip height: exactly on the sole in stance, the recorded flight in between
    y = np.zeros(N); hs = C['h'] - C['h'].mean(); want = RP[0, 1] - m
    e = circ(want - hs, gr); e = np.convolve(np.r_[e, e, e], [.25, .5, .25], 'same')[N:2 * N]; y = hs + e; y = np.maximum(y, want) if run else y
    y = np.convolve(np.r_[y, y, y], [.2, .6, .2], 'same')[N:2 * N]; ym = y.mean(); y = ym + (y - ym) * bounce
    W, P = pose_fk(R, np.c_[np.zeros(N), y, np.zeros(N)])
    # stride: how far the planted feet travel per loop
    sl = []
    for s in 'LR':
        a, L = stw[s]; i = np.arange(a + 1, a + L - 1); o = IX['o' + s]; z = (P[:, o] + np.einsum('fij,j->fi', W[:, o], TIP(s)))[:, 2]
        if L > 4: sl.append((-np.polyfit(i, z[i % N], 1)[0] * N, L))
    dist = sum(a * b for a, b in sl) / sum(b for a, b in sl); err = []
    for s in 'LR':
        a, L = stw[s]; o, t, sh = IX['o' + s], IX['t' + s], IX['s' + s]; i = np.arange(a, a + L); tip = P[:, o] + np.einsum('fij,j->fi', W[:, o], TIP(s)); d = np.zeros((N, 3))
        z0 = np.mean(tip[i % N, 2] + dist * (i - a) / N); d[i % N, 2] = z0 - dist * (i - a) / N - tip[i % N, 2]; d[i % N, 1] = -low(W, P, s)[i % N]
        x0 = tip[i % N, 0].mean(); sg = 1 if s == 'L' else -1; tx = x0 if latw is None else sg * max(latw, sg * x0 * .5 + latw * .5); d[i % N, 0] = (tx - tip[i % N, 0])
        err.append(np.abs(d[i % N, 2]).max()); d = np.stack([circ(d[:, c], i % N) for c in range(3)], 1)
        d = np.stack([np.convolve(np.r_[d[:, c]] * 1 if 0 else np.r_[d[:, c], d[:, c], d[:, c]], [.25, .5, .25], 'same')[N:2 * N] for c in range(3)], 1)
        tgt = P[:, o] + d; lw = shoe(W, P, s) + d[:, 1]; up = np.maximum(0, .012 - lw) * ~np.isin(k, i[1:-1] % N); tgt[:, 1] += np.convolve(np.r_[up, up, up], [.15, .7, .15], 'same')[N:2 * N]
        # two-bone IK, knee stays in its plane
        H = P[:, t]; l1, l2 = np.linalg.norm(OFF[sh]), np.linalg.norm(OFF[o]); v = tgt - H; D = np.clip(np.linalg.norm(v, axis=1), .3, (l1 + l2) * .9985); u = un(v); kn = P[:, sh] - H; pl = un(kn - np.sum(kn * u, 1, keepdims=True) * u + 1e-6)
        ca = np.clip((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1); K = H + u * (l1 * ca)[:, None] + pl * (l1 * np.sqrt(1 - ca * ca))[:, None]; A = H + u * D[:, None]
        def turn(M, a0, a1):
            a0, a1 = un(a0), un(a1); vv = np.cross(a0, a1); c = np.sum(a0 * a1, 1); Kx = np.zeros((N, 3, 3)); Kx[:, 0, 1], Kx[:, 0, 2], Kx[:, 1, 0], Kx[:, 1, 2], Kx[:, 2, 0], Kx[:, 2, 1] = -vv[:, 2], vv[:, 1], vv[:, 2], -vv[:, 0], -vv[:, 1], vv[:, 0]
            return (np.eye(3) + Kx + Kx @ Kx / (1 + c)[:, None, None]) @ M
        W[:, t] = turn(W[:, t], P[:, sh] - H, K - H); W[:, sh] = turn(W[:, sh], P[:, o] - P[:, sh], A - K)
    R = local(W); W, P = pose_fk(R, np.c_[np.zeros(N), y, np.zeros(N)])
    return dict(C, R=R, h=y - RP[0, 1], dist=dist, stw=stw, slip=max(err), W=W, P=P)
def measure(C):
    W, P = C['W'], C['P']; dg = np.degrees; p = lambda k: P[:, IX[k]]; tr = un(p('head') - p('hips')); lean = dg(np.arctan2(tr[:, 2], tr[:, 1])); ang = lambda a, b: dg(np.arccos(np.clip(np.sum(un(a) * un(b), 1), -1, 1)))
    el = np.r_[ang(p('fL') - p('uL'), p('hL') - p('fL')), ang(p('fR') - p('uR'), p('hR') - p('fR'))]; ua = lambda s: dg(np.arctan2((p('f' + s) - p('u' + s))[:, 2], -(p('f' + s) - p('u' + s))[:, 1])); th = lambda s: dg(np.arctan2((p('s' + s) - p('t' + s))[:, 2], -(p('s' + s) - p('t' + s))[:, 1])); kn = ang(p('sL') - p('tL'), p('oL') - p('sL'))
    yw = lambda i: dg(toeuler(W[:, i])[1]); fl = N - len(set((a + i) % N for a, L in C['stw'].values() for i in range(L)))
    return dict(v=round(C['v'], 2), per=round(C['per'], 2), dist=round(C['dist'], 2), vfit=round(C['dist'] / C['per'], 2), lean=round(lean.mean() - 7.9, 1), elb=round(el.mean()), arm=(round(ua('L').min()), round(ua('L').max())), thigh=(round(th('L').min()), round(th('L').max())), knee=round(kn.max()), pelY=round(np.ptp(yw(0))), chY=round(np.ptp(yw(2))), sway=round(np.ptp(dg(toeuler(W[:, 0])[2])), 1), bob=round(np.ptp(C['h']) * 100, 1), fly=round(fl / N, 2), duty=round(C['stw']['L'][1] / N, 2), off=round(C['off'], 2), slip=round(C['slip'] * 100, 1), err=round(C['err'], 2))
