"""v160 fighting style: python3 fight.py <cmu bvh dir> [--write] [--sheet out.jpg name,name]   ->  src/ext/fightclips.js
Moves from CMU takes (see CLIPS) or keyed over the guard stance (see author()); all of them start and end in the same guard, soles planted."""
import sys, json, base64, os
from fightlib import *
from scipy.interpolate import PchipInterpolator as PC
A = sys.argv[1:]; DIR = [a for a in A if not a.startswith('--')][0]; f_ = lambda t: DIR + '/' + t + '.bvh'
sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
def slerpW(Wa, Wb, u):   # local rotations of two world poses, blended
    qa, qb = g.m2q(g.local(Wa)), g.m2q(g.local(Wb)); s = np.sum(qa * qb, -1, keepdims=True) < 0; qb = np.where(s, -qb, qb); q = un(qa * (1 - u)[:, None, None] + qb * u[:, None, None]); return g.pose_fk(g.q2m(q), np.zeros((len(q), 3)))[0]
def ankles(W, hip): P = g.pose_fk(g.local(W), hip)[1]; return {s: P[:, IX['o' + s]] for s in 'LR'}
# ---------- guard: a bouncing stance, looped ----------
def make_guard():
    t = '144_05'; T = take(f_(t)); c = int(10.33 / T['ft']); p = tipof(T['W'][c:c + 1], T['hip'][c:c + 1], 'oR')[0] - T['hip'][c]; yaw = np.arctan2(p[0], p[2]); best = None; q = g.cont(g.m2q(g.local(T['W']))); h = T['hip']
    for a in range(int(10.9 * 60), int(11.35 * 60), 2):
        for b in range(a + 30, min(a + 70, int(11.55 * 60)), 2):
            e = np.sum((q[a] - q[b]) ** 2) + np.sum((q[a + 1] - q[b + 1]) ** 2) + 4 * np.sum((h[a] - h[b]) ** 2) - .004 * (b - a)
            if best is None or e < best[0]: best = (e, a, b)
    _, a, b = best; C = cut(f_(t), a / 60, a / 60, b / 60, None, yaw=yaw); q = q_of(C); n = len(q); k = np.linspace(0, 1, n); q = un(un(q.mean(0))[None] * .45 + .55 * (q + (q[0] - q[-1])[None] * (k - .5)[:, None, None])); hip = C['hip'] + (C['hip'][0] - C['hip'][-1])[None] * (k - .5)[:, None]
    hip[:, [0, 2]] -= hip[:, [0, 2]].mean(0); W, _ = g.pose_fk(g.q2m(q), hip); # both feet stay on their mean spots: the bounce is in the knees
    an = ankles(W, hip); hip2 = hip * [.5, 0, .5] + [0, 1, 0] * (hip[:, 1:2].mean() - .035 + .014 * np.cos(2 * np.pi * k)[:, None])
    for s in 'LR':
        o = IX['o' + s]; Fm = g.q2m(un(g.m2q(W[:, o]).mean(0))); tgt = np.tile(an[s].mean(0), (n, 1)); W[:, o] = Fm; low_ = (Fm @ HEEL)[1], (Fm @ TIP(s))[1]; tgt[:, 1] = -min(low_); W = ik(W, g.pose_fk(g.local(W), hip2)[1], ('t' + s, 's' + s, 'o' + s), tgt)
    return dict(W=W, hip=hip2, c=0, limb=None)
G = make_guard(); GW, GH = G['W'][:1], G['hip'][:1]; GA = {s: a[0] for s, a in ankles(GW, GH).items()}
def feet_to(W, hip, tg):
    for s in 'LR': W = ik(W, g.pose_fk(g.local(W), hip)[1], ('t' + s, 's' + s, 'o' + s), tg[s])
    return W
def close(C, T=.3):
    """from the last pose back to the guard: the feet that stand somewhere else step there one after the other"""
    n = int(T * FPS); W0, h0 = C['W'][-1:], C['hip'][-1:]; a0 = {s: a[0] for s, a in ankles(W0, h0).items()}; u = np.arange(1, n + 1) / n
    # where the guard stands: under the feet, keep the one that carries the weight
    d = {s: np.linalg.norm((a0[s] - h0[0] - GA[s] + GH[0])[[0, 2]]) for s in 'LR'}; keep = 'L' if a0['L'][1] < a0['R'][1] + .03 and (a0['R'][1] > .16 or d['L'] < d['R']) else 'R'
    off = (a0[keep] - GA[keep]) * [1, 0, 1]; lim = h0[0] - GH[0]; off = off * .75 + np.array([lim[0], 0, lim[2]]) * .25; W = slerpW(np.repeat(W0, n, 0), np.repeat(GW, n, 0), sm(u)); hip = h0 + (GH + off - h0) * sm(u)[:, None]; tg = {}
    other = 'R' if keep == 'L' else 'L'
    for s, (x0, x1) in ((other, (0, .62)), (keep, (.45, 1))):
        v = sm((u - x0) / (x1 - x0)); m = np.linalg.norm((GA[s] + off - a0[s])[[0, 2]]); tg[s] = a0[s] + (GA[s] + off - a0[s]) * v[:, None]; tg[s][:, 1] += np.sin(np.pi * np.clip((u - x0) / (x1 - x0), 0, 1)) * min(.08, m * .35)
    W = feet_to(W, hip, tg); return dict(C, W=np.r_[C['W'], W], hip=np.r_[C['hip'], hip])
def opening(C, n=7):
    """the first frames come out of the guard"""
    n = min(n, max(2, C['c'] - 3)); u = sm(np.arange(n) / n); W = C['W'].copy(); a = ankles(C['W'][:n], C['hip'][:n]); W1 = slerpW(np.repeat(GW, n, 0), C['W'][:n], u); hip = C['hip'].copy(); hip[:n, 1] = GH[0, 1] + (hip[:n, 1] - GH[0, 1]) * u; tg = {}
    for s in 'LR':
        ga = GA[s] - GH[0] * [1, 0, 1] + hip[0] * [1, 0, 1]; tg[s] = ga + (a[s] - ga) * u[:, None]; m = np.linalg.norm((a[s][-1] - ga)[[0, 2]]); tg[s][:, 1] += np.sin(np.pi * np.arange(n) / n) * min(.05, m * .3)
    W[:n] = feet_to(W1, hip[:n], tg); return dict(C, W=W, hip=hip)
# ---------- edits on recorded moves ----------
def footscale(C, k, l, dz=0, y=0):
    """same kick, lower target: the height of the kicking foot is scaled"""
    W, hip = C['W'], C['hip'].copy(); s = l[1]; hip[:, 1] -= y * np.exp(-((np.arange(len(W)) - C['c']) / 14.) ** 2); a = ankles(W, C['hip'])[s].copy(); lo = .09; a[:, 1] = lo + (a[:, 1] - lo) * (k if np.isscalar(k) else 1); a[:, 2] += dz * np.exp(-((np.arange(len(W)) - C['c']) / 9.) ** 2)
    st = 'R' if s == 'L' else 'L'; b = ankles(W, C['hip'])[st]; W = feet_to(W, hip, {s: a, st: b}); return dict(C, W=W, hip=hip)
def elbow(C, s):
    """hook -> elbow: the forearm folds back to the own shoulder and the upper arm leads"""
    W, hip, c = C['W'], C['hip'], C['c']; n = len(W); P = g.pose_fk(g.local(W), hip)[1]; i = np.arange(n); w = np.where(i < c, np.exp(-((i - c) / 10.) ** 2), np.exp(-((i - c) / 9.) ** 2)); u, f, h = (IX[k + s] for k in 'ufh'); sg = 1 if s == 'L' else -1
    # upper arm level and straight ahead at contact, hand at the chest
    d = un(np.array([-.18 * sg, .06, 1.])); L = np.linalg.norm(OFF[f]); el = P[:, u] + d * L; cur = P[:, f]; eT = cur + (el - cur) * w[:, None]; W = W.copy(); W[:, u] = turn(W[:, u], P[:, f] - P[:, u], eT - P[:, u]); P = g.pose_fk(g.local(W), hip)[1]
    hd = P[:, f] + un(np.array([-.85 * sg, .12, -.55])) * np.linalg.norm(OFF[h]); hT = P[:, h] + (hd - P[:, h]) * w[:, None]; W[:, f] = turn(W[:, f], P[:, h] - P[:, f], hT - P[:, f]); W[:, h] = W[:, f]; return dict(C, W=W, limb='f' + s)
def spin(C, s, a, b, tot=-2 * np.pi):
    """a full turn on the standing foot before the kick"""
    W, hip, c = C['W'].copy(), C['hip'].copy(), C['c']; n = len(W); i = np.arange(n); u = sm((i - a) / max(1, b - a)); th = -tot * (1 - u); Ry = rx('Y', th); pv = ankles(W, hip)[s] * [1, 0, 1]; pv = pv * .4 + hip * [.6, 0, .6]; hip = pv + np.einsum('fij,fj->fi', Ry, hip - pv); W = np.einsum('fij,fkjl->fkil', Ry, W); return dict(C, W=W, hip=hip)
def stompfix(C, s):
    W, hip, c = C['W'], C['hip'], C['c']; n = len(W); a = ankles(W, hip); o = a[s].copy(); i = np.arange(n); cc = c + 9; tgt = hip[c] * [1, 0, 1] + np.array([(-.06 if s == 'R' else .06), .2, .42]); u = sm((i - c + 1) / 8.); o = o + (tgt - o) * u[:, None]; hp = hip.copy(); hp[:, 1] -= .07 * np.exp(-((i - cc) / 8.) ** 2)
    st = 'L' if s == 'R' else 'R'; W = feet_to(W, hp, {s: o, st: a[st]}); return dict(C, W=W, hip=hp, c=min(cc, n - 1))
# ---------- keyed moves over the guard ----------
def author(T, keys, steps=(), hands=(), c=.2, limb=None, body=0, amp=1.):
    """keys: {channel: [(t, value), ...]}; channels: x y z (hips, m), hy hp hr (pelvis yaw/pitch/roll, deg), sy sp sr (spine+chest), ny np nr (head), aLp aLy aLr / aRp.. (upper arm, extra), eL eR (elbow bend, extra)
    steps: (t0, t1, foot, dx, dz[, lift]); hands: (hand, [(t, weight, x, y, z)]) in metres from the hips' start on the ground"""
    n = int(T * FPS) + 1; t = np.arange(n) / FPS; nG = len(G['W']); YW = float(np.arctan2(GW[0, 2][0, 2], GW[0, 2][2, 2])) * body; AMP = {k: amp for k in ('hp', 'hr', 'sy', 'sp', 'sr', 'ny', 'np', 'nr', 'aLp', 'aLy', 'aLr', 'aRp', 'aRy', 'aRr')}
    def ch(k):
        ks = keys.get(k)
        if not ks: return np.zeros(n)
        ks = sorted(ks); ks = ([(0, 0)] if ks[0][0] > 0 else []) + ks; ks = ks + ([(T, 0)] if ks[-1][0] < T else []); return PC([a for a, _ in ks], [b for _, b in ks])(t) * AMP.get(k, 1)
    r = lambda k: np.radians(ch(k)); W = np.repeat(GW, n, 0); hip = np.repeat(GH, n, 0) + np.stack([ch('x'), ch('y'), ch('z')], 1); L = g.local(W)
    ex = lambda p, y, z: rx('Y', y) @ rx('X', p) @ rx('Z', z); L[:, 0] = ex(r('hp'), r('hy'), r('hr')) @ L[:, 0]; Wp = L[:, 0]
    # bend the spine in the fighter's own frame (z = forward), half in the spine, half in the chest
    def pre(j, E):
        W_, _ = g.pose_fk(L, hip); par = W_[:, g.PAR[j]]; L[:, j] = np.swapaxes(par, -1, -2) @ E @ par @ L[:, j]
    for j in (1, 2): pre(j, ex(r('sp') / 2, r('sy') / 2, r('sr') / 2))
    pre(3, ex(r('np'), r('ny'), r('nr')))
    for s in 'LR':
        pre(IX['u' + s], ex(r('a%sp' % s), r('a%sy' % s), r('a%sr' % s)))
        e = r('e' + s)
        if np.any(e): ax = np.zeros(3); W_, P_ = g.pose_fk(L, hip); u_, f_2 = un(P_[:, IX['f' + s]] - P_[:, IX['u' + s]]), un(P_[:, IX['h' + s]] - P_[:, IX['f' + s]]); ax = un(np.cross(u_, f_2)); K = np.zeros((n, 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -ax[:, 2], ax[:, 1], ax[:, 2], -ax[:, 0], -ax[:, 1], ax[:, 0]; E = np.eye(3) + np.sin(e)[:, None, None] * K + (1 - np.cos(e))[:, None, None] * (K @ K); par = W_[:, IX['u' + s]]; j = IX['f' + s]; L[:, j] = np.swapaxes(par, -1, -2) @ E @ par @ L[:, j]
    W, P = g.pose_fk(L, hip)
    for s, ks in hands:
        kk = np.array(ks, float); cur = P[:, IX['h' + s]]; w = PC(kk[:, 0], kk[:, 1], extrapolate=False)(np.clip(t, kk[0, 0], kk[-1, 0])); q = np.stack([PC(kk[:, 0], kk[:, k])(np.clip(t, kk[0, 0], kk[-1, 0])) for k in (2, 3, 4)], 1); q = q @ rx('Y', np.array(YW)).T; W = ik(W, P, ('u' + s, 'f' + s, 'h' + s), cur + (q - cur) * w[:, None], pole=rx('Y', np.array(YW)) @ np.array([.45 if s == 'L' else -.45, -1, -.25]) * .25); W[:, IX['h' + s]] = W[:, IX['f' + s]]; P = g.pose_fk(g.local(W), hip)[1]
    tg = {s: np.tile(GA[s], (n, 1)) for s in 'LR'}; Fo = {s: W[:, IX['o' + s]].copy() for s in 'LR'}
    for st in steps:
        t0, t1, s, dx, dz = st[:5]; lf = st[5] if len(st) > 5 else .06; u = (t - t0) / (t1 - t0); v = sm(u); tg[s] = tg[s] + np.outer(v, [dx, 0, dz]); tg[s][:, 1] += np.sin(np.pi * np.clip(u, 0, 1)) * lf
    for s in 'LR':   # soles keep the guard's foot rotation, turned with the pelvis only while lifted
        W[:, IX['o' + s]] = GW[0, IX['o' + s]]
    W = feet_to(W, hip, tg); return dict(W=W, hip=hip, c=int(c * FPS), limb=limb)
def rel(C):   # root starts at 0
    h = C['hip'].copy(); h[:, [0, 2]] -= h[0, [0, 2]]; return dict(C, hip=h)
CLIPS = {}
def M(nm, t, tc, limb, a, b, mir=0, ed=None, cl=.3, op=7, dc=0, air=False, raww=False, **k):
    C = cut(f_(t), tc - a, tc, tc + b, limb, air=air)
    if mir: C = mirror(C)
    if ed: C = ed(C)
    if dc: C['c'] = min(len(C['W']) - 2, C['c'] + int(dc * FPS))
    if op: C = opening(C, op)
    if cl: C = close(C, cl)
    CLIPS[nm] = rel(C)
def build():
    M('jab1', '14_02', 13.47, 'hR', .2, .14, 1); M('jab2', '14_02', 5.67, 'hR', .24, .14, 1); M('jab3', '143_23', 3.47, 'hL', .26, .26)
    M('cross1', '13_17', 21.85, 'hR', .26, .34, cl=.24); M('cross2', '14_02', 2.23, 'hL', .22, .3, 1, cl=.24); M('cross3', '143_23', 2.63, 'hR', .28, .28)
    M('hookR', '79_08', 2.6, 'hR', .26, .2); M('hookL', '79_08', 2.6, 'hR', .26, .2, 1); M('hookL2', '14_02', 8.43, 'hR', .3, .26, 1)
    M('upR', '15_13', 56.4, 'hL', .3, .34, 1, dc=.05); M('upR2', '15_13', 54.83, 'hL', .36, .36, 1, dc=.05); M('upL', '15_13', 41.73, 'hR', .3, .34, 1, dc=.05); M('over', '17_10', 18.0, 'hR', .5, .3, cl=.34)
    M('bodyR', '13_17', 18.55, 'hR', .3, .3); M('bodyR2', '13_17', 20.73, 'hR', .3, .32); M('bodyL', '13_17', 32.67, 'hL', .26, .13); M('bodyL2', '14_02', 33.97, 'hR', .32, .24, 1)
    M('elbR', '79_08', 2.6, 'hR', .24, .16, ed=lambda C: elbow(C, 'R')); M('elbL', '79_08', 2.6, 'hR', .24, .16, 1, ed=lambda C: elbow(C, 'L'))
    M('teep', '144_05', 10.33, 'oR', .42, .5, cl=.2); M('frontH', '144_05', 8.57, 'oR', .5, .55, cl=.2); M('frontL', '144_09', 23.1, 'oL', .45, .5, 0); M('kstep', '135_04', 3.1, 'oR', .42, .36, cl=.36)
    M('roundH', '135_07', .97, 'oR', .42, .34, cl=.4); M('roundM', '135_07', 6.4, 'oR', .42, .34, ed=lambda C: footscale(C, .76, 'oR'), cl=.4); M('roundL', '135_07', 3.65, 'oL', .42, .34, ed=lambda C: footscale(C, .8, 'oL'), cl=.4)
    M('lowR', '135_07', 6.4, 'oR', .36, .3, ed=lambda C: footscale(C, .42, 'oR', y=.05), cl=.34); M('lowL', '135_07', 3.65, 'oL', .36, .3, ed=lambda C: footscale(C, .42, 'oL', y=.05), cl=.34)
    M('side', '135_11', 7.33, 'oR', .46, .4, cl=.4); M('sideL', '143_24', 2.48, 'oL', .42, .4, cl=.3); M('back', '135_11', 5.03, 'oR', .62, .4, ed=lambda C: spin(C, 'L', 3, C['c'] - 9), cl=.4, op=3)
    M('kneeR', '86_06', 56.25, 'sR', .36, .3, cl=.3); M('kneeL', '86_06', 56.25, 'sR', .36, .3, 1, cl=.3)
    M('stomp', '135_02', 11.9, 'oR', .4, .3, ed=lambda C: stompfix(C, 'R'), cl=.34); M('sweep', '135_07', .97, 'oR', .38, .3, ed=lambda C: footscale(C, .16, 'oR', y=.16), cl=.36)
    if '--fly' in A or 1:
        C = cut(f_('90_05'), FLY[0], FLY[1], FLY[2], FLY[3], air=True); CLIPS['flyk'] = rel(close(C, .3))
    # ---- keyed: push, throw, guard work, steps
    hz = .52; K = author
    CLIPS['push'] = rel(K(.62, dict(z=[(.12, -.05), (.24, .16), (.38, .14)], y=[(.12, -.05), (.24, -.04)], hy=[(.12, 4), (.24, -10)], sp=[(.12, -6), (.24, 14), (.36, 8)]), hands=[('L', [(0, 0, .16, 1.3, .2), (.1, 1, .16, 1.12, .16), (.23, 1, .15, 1.1, .72), (.36, .9, .15, 1.08, .6), (.55, 0, .16, 1.3, .3)]), ('R', [(0, 0, -.16, 1.3, .2), (.1, 1, -.16, 1.12, .16), (.23, 1, -.15, 1.1, .72), (.36, .9, -.15, 1.08, .6), (.55, 0, -.16, 1.3, .3)])], steps=[(.08, .22, 'L', 0, .16), (.4, .58, 'L', 0, -.16)], c=.23, limb='hR'))
    CLIPS['throw'] = rel(K(1.35, dict(z=[(.2, .12), (.5, .2), (.8, .1)], y=[(.2, -.05), (.5, -.2), (.78, -.1), (1.1, -.03)], hy=[(.2, 0), (.5, 60), (.8, 130), (1.0, 110), (1.3, 0)], sp=[(.2, 8), (.5, 22), (.8, 38), (1.05, 14)], sr=[(.5, -6), (.8, -10)], np=[(.8, 10)], sy=[(.5, 12), (.8, 26), (1.1, 8)]), hands=[('L', [(0, 0, .2, 1.3, .3), (.18, 1, .2, 1.4, .52), (.5, 1, .34, 1.25, .34), (.8, 1, .62, .62, .1), (1.0, .5, .5, .8, .1), (1.3, 0, .2, 1.3, .3)]), ('R', [(0, 0, -.2, 1.3, .3), (.18, 1, -.18, 1.38, .5), (.5, 1, .06, 1.42, .42), (.8, 1, .5, .72, .22), (1.0, .5, .3, .9, .25), (1.3, 0, -.2, 1.3, .3)])], steps=[(.08, .2, 'L', 0, .12), (.26, .48, 'R', .22, .3), (1.0, 1.16, 'R', -.22, -.3), (1.14, 1.32, 'L', 0, -.12)], c=.62, limb='hL'))
    ex = dict
    CLIPS['slipL'] = rel(K(.5, dict(x=[(.13, .13), (.26, .12)], y=[(.13, -.13), (.26, -.12)], sr=[(.13, -20), (.26, -18)], sy=[(.13, 14), (.26, 12)], sp=[(.13, 12), (.26, 11)], nr=[(.13, 8)]), c=.13)); CLIPS['slipR'] = rel(K(.5, dict(x=[(.13, -.13), (.26, -.12)], y=[(.13, -.13), (.26, -.12)], sr=[(.13, 20), (.26, 18)], sy=[(.13, -16), (.26, -14)], sp=[(.13, 12), (.26, 11)], nr=[(.13, -8)]), c=.13))
    CLIPS['duck'] = rel(K(.62, dict(y=[(.16, -.34), (.32, -.33)], sp=[(.16, 26), (.32, 24)], np=[(.16, -14), (.32, -12)], z=[(.16, -.04)], x=[(.16, -.06), (.36, .08)]), c=.16)); CLIPS['hopB'] = rel(K(.46, dict(z=[(.1, -.12), (.26, -.52), (.46, -.55)], y=[(.08, -.07), (.2, .02), (.32, -.08), (.46, 0)], sp=[(.1, 6), (.26, -4)]), steps=[(.05, .24, 'R', 0, -.55, .05), (.1, .32, 'L', 0, -.55, .05)], c=.2))
    CLIPS['block'] = rel(K(.4, dict(y=[(.08, -.05), (.4, -.05)], sp=[(.08, 9), (.4, 9)], np=[(.08, 8), (.4, 8)]), body=.5, hands=[('L', [(0, 0, .07, 1.4, .3), (.08, 1, .09, 1.27, .34), (.4, 1, .09, 1.27, .34)]), ('R', [(0, 0, -.06, 1.4, .24), (.08, 1, -.08, 1.26, .31), (.4, 1, -.08, 1.26, .31)])], c=.1))
    CLIPS['blockhit'] = rel(K(.36, dict(z=[(.06, -.07), (.2, -.05)], y=[(0, -.05), (.07, -.09), (.36, -.05)], sp=[(0, 9), (.06, -4), (.36, 9)], np=[(0, 8), (.06, 14), (.36, 8)], sy=[(.06, 8)]), body=.5, hands=[('L', [(0, 1, .09, 1.27, .34), (.06, 1, .08, 1.27, .24), (.36, 1, .09, 1.27, .34)]), ('R', [(0, 1, -.08, 1.26, .31), (.06, 1, -.07, 1.26, .21), (.36, 1, -.08, 1.26, .31)])], c=.05))
    CLIPS['parry'] = rel(K(.44, dict(sy=[(.1, -22), (.2, -16)], sp=[(.1, 6)], z=[(.1, .04)]), hands=[('L', [(0, 0, .12, 1.45, .35), (.1, 1, -.12, 1.42, .5), (.2, .8, -.16, 1.34, .44), (.42, 0, .12, 1.45, .35)])], c=.1))
    P_ = .52
    def shuffle(dx, dz, first): o = 'R' if first == 'L' else 'L'; return K(P_, dict(x=[(0, 0), (P_, dx)], z=[(0, 0), (P_, dz)], y=[(.13, -.03), (.26, .0), (.39, -.03)]), steps=[(.02, .25, first, dx, dz, .045), (.27, .5, o, dx, dz, .045)], c=.1)
    for nm, dx, dz, f in (('cF', 0, .42, 'L'), ('cB', 0, -.4, 'R'), ('cL', .36, 0, 'L'), ('cR', -.36, 0, 'R')): CLIPS[nm] = rel(shuffle(dx, dz, f))
    # ---- being hit
    back = [(.05, .24, 'R', 0, -.24), (.22, .42, 'L', 0, -.22)]; bz = [(.08, -.1), (.3, -.23), (.6, -.23)]
    def R_(T, k, steps=(), **kw): return rel(K(T, k, steps=steps, c=.05, **dict(dict(body=1, amp=1.55), **kw)))
    CLIPS['hHead'] = R_(.52, dict(z=[(.07, -.07), (.2, -.05)], sp=[(.07, -20), (.2, -10)], np=[(.05, -30), (.16, -12), (.3, 8)], y=[(.1, -.03)], aLp=[(.09, 16)], aRp=[(.09, 14)]))
    CLIPS['hHeadL'] = R_(.62, dict(x=[(.1, -.08), (.3, -.05)], z=[(.1, -.04)], sy=[(.1, -30), (.3, -14)], sr=[(.1, 14)], sp=[(.1, 6)], ny=[(.06, -42), (.22, -16)], nr=[(.06, 16), (.2, 4)], y=[(.14, -.06)], aLp=[(.12, 22)], aRr=[(.12, -22)]))
    CLIPS['hHeadR'] = R_(.62, dict(x=[(.1, .08), (.3, .05)], z=[(.1, -.04)], sy=[(.1, 30), (.3, 14)], sr=[(.1, -14)], sp=[(.1, 6)], ny=[(.06, 42), (.22, 16)], nr=[(.06, -16), (.2, -4)], y=[(.14, -.06)], aRp=[(.12, 22)], aLr=[(.12, 22)]))
    CLIPS['hUp'] = R_(.78, dict(z=bz[:2] + [(.78, -.23)], sp=[(.08, -30), (.26, -18), (.5, 4)], np=[(.06, -44), (.24, -24), (.46, 10)], y=[(.07, .03), (.24, -.05)], aLp=[(.12, 40), (.3, 20)], aRp=[(.12, 42), (.3, 20)], aLr=[(.12, 24)], aRr=[(.12, -24)]), back)
    CLIPS['hBody'] = R_(.82, dict(z=[(.08, -.12), (.4, -.1)], y=[(.1, -.1), (.4, -.12)], sp=[(.09, 34), (.4, 28)], np=[(.06, -8), (.2, 18), (.45, 10)], hp=[(.09, 8)]), hands=[('L', [(.02, 0, .1, 1.1, .2), (.16, .9, .08, 1.02, .2), (.45, .8, .08, 1.02, .2), (.75, 0, .1, 1.2, .25)]), ('R', [(.02, 0, -.1, 1.1, .2), (.16, .9, -.06, 1.0, .19), (.45, .8, -.06, 1.0, .19), (.75, 0, -.1, 1.2, .25)])])
    CLIPS['hRib'] = R_(.7, dict(x=[(.09, -.08), (.3, -.05)], sr=[(.09, -24), (.32, -16)], sp=[(.09, 16), (.32, 12)], y=[(.12, -.08), (.3, -.06)], nr=[(.09, 10)]), hands=[('L', [(.02, 0, .15, 1.1, .1), (.16, .85, .17, 1.08, .06), (.4, .7, .17, 1.08, .08), (.65, 0, .15, 1.2, .2)])])
    CLIPS['hLeg'] = R_(.7, dict(y=[(.1, -.16), (.28, -.12)], x=[(.1, .06), (.3, .03)], hr=[(.1, -9), (.3, -4)], sr=[(.1, -12), (.3, -6)], sp=[(.1, 18), (.3, 10)], np=[(.1, 8)], aLp=[(.12, 14)], aRr=[(.12, -26)]))
    CLIPS['hBack'] = R_(.95, dict(z=[(.1, -.18), (.35, -.55), (.62, -.78), (.95, -.8)], sp=[(.08, 22), (.25, -14), (.5, -8), (.75, 6)], np=[(.07, 14), (.25, -12)], y=[(.12, -.07), (.4, -.06), (.62, -.08)], aLp=[(.16, -30), (.4, -16)], aRp=[(.16, -34), (.4, -18)], aLr=[(.2, 38), (.45, 20)], aRr=[(.2, -40), (.45, -20)], eL=[(.2, -40)], eR=[(.2, -40)]), [(.04, .22, 'R', 0, -.5, .08), (.22, .44, 'L', 0, -.62, .08), (.46, .66, 'R', 0, -.3, .06), (.66, .88, 'L', 0, -.18, .05)])
    CLIPS['hFwd'] = R_(.85, dict(z=[(.1, .16), (.35, .5), (.6, .62), (.85, .62)], sp=[(.08, -18), (.26, 24), (.5, 14)], np=[(.07, -24), (.25, 10)], y=[(.14, -.07), (.45, -.08)], aLp=[(.12, -20), (.3, -34)], aRp=[(.12, -20), (.3, -34)]), [(.04, .24, 'R', .0, .52, .08), (.26, .48, 'L', 0, .62, .08), (.52, .78, 'R', 0, .1, .05)])
    CLIPS['daze'] = rel(K(2.0, dict(x=[(0, 0), (.4, .06), (.95, -.07), (1.5, .06), (2.0, 0)], z=[(0, -.04), (.6, -.08), (1.3, -.01), (2, -.04)], y=[(0, .03), (.5, -.03), (1.0, .02), (1.5, -.03), (2, .03)], hy=[(0, 18), (2, 18)], sp=[(0, -6), (.5, 4), (1.0, -10), (1.5, 4), (2, -6)], sr=[(0, 0), (.4, -9), (.95, 10), (1.5, -9), (2, 0)], np=[(0, 14), (.5, 24), (1.0, 6), (1.5, 24), (2, 14)], nr=[(0, 0), (.45, 13), (1.0, -14), (1.55, 13), (2, 0)], sy=[(0, 0), (.7, 8), (1.4, -8), (2, 0)]), hands=[('L', [(0, .95, .3, .84, .2), (.5, .95, .33, .8, .24), (1, .95, .26, .87, .18), (1.5, .95, .33, .8, .24), (2, .95, .3, .84, .2)]), ('R', [(0, .95, -.3, .84, .1), (.5, .95, -.24, .8, .14), (1, .95, -.34, .82, .12), (1.5, .95, -.24, .8, .14), (2, .95, -.3, .84, .1)])], c=.1, body=.8))
def fall_forward():
    """knees give way, hands go out, chest down; ends in the pose the game's get-up starts from (MOVES.fallF)"""
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/ext/moves.js')).read(); D = json.loads(s[s.index('{', s.index('MOVES')):s.rindex('}') + 1]); F = D['fallF']; n = len(F['h']); q = np.frombuffer(base64.b64decode(F['q']), np.int16).reshape(n, 16, 4) / 32767.
    R = lambda p: rx('X', np.radians(np.array([float(p)])))[0]
    def key(hp, sp, th, sh, fo, arms, sy=0):   # world pitch of pelvis, extra spine bend, thighs, shins, feet
        W = np.repeat(np.eye(3)[None, None], 16, 1); W[0, 0] = R(hp); W[0, 1] = R(hp + sp / 2); W[0, 2] = R(hp + sp); W[0, 3] = R(hp + sp - 25)
        for k, s in enumerate('LR'):
            for j, a in (('t', th), ('s', sh), ('o', fo)): W[0, IX[j + s]] = R(a + (6 if (s == 'L' and j == 't') else 0))
        L = g.local(W); A_ = g.q2m(q[int(arms * (n - 1))][None]) if arms is not None else g.local(GW)
        for j in range(4, 10): L[0, j] = A_[0, j]
        return g.m2q(L)[0]
    K_ = [(0, g.m2q(g.local(GW))[0]), (.24, key(10, 16, -14, 78, 62, None)), (.36, key(34, 16, 14, 88, 74, .74)), (.52, key(66, 10, 48, 92, 84, .8)), (.72, un(q[-1])), (.86, un(q[-1]))]
    T_ = np.array([k for k, _ in K_]); V_ = np.array([v for _, v in K_])
    for i in range(1, len(V_)): V_[i] = np.where(np.sum(V_[i] * V_[i - 1], -1, keepdims=True) < 0, -V_[i], V_[i])
    t = np.arange(int(.86 * FPS) + 1) / FPS; Q_ = un(PC(T_, V_)(t)); W, P = g.pose_fk(g.q2m(Q_), np.zeros((len(t), 3))); lo = np.min(np.concatenate([P[:, [IX[k + s] for k in 'fhso' for s in 'LR'] + [2, 3], 1], P[:, [0, 1], 1] - .05], 1), 1); y = .075 - lo; end = RP[0, 1] + F['h'][-1] + .045; y0 = GH[0, 1]
    u = sm((t - .5) / .25); y = y * (1 - u) + end * u; v = sm(t / .16); y = y0 * (1 - v) + np.minimum(y, y0) * v
    return dict(W=W, hip=np.stack([0 * t, y, 0 * t], 1), c=2, limb=None)
FLY = (1.85, 2.52, 3.0, 'oL')
def enc():
    CLIPS['dnF'] = fall_forward()
    o = {}; ks = [i for i in range(16) if i not in (6, 9)]
    for k, C in dict(CLIPS, guard=rel(G)).items():
        q = q_of(C); n = len(q); m = max(3, int(round((n - 1) / 2)) + 1); q, h = resample(q, C['hip'], np.linspace(0, n - 1, m)); q = np.where(q[..., 3:] < 0, -q, q); T = (n - 1) / FPS; p = None
        d = np.round(q[:, ks, :3] * 32767).astype(np.int16); hh = np.round((h - [0, RP[0, 1], 0]) * 10000).astype(np.int16); e = dict(n=m, T=round(T, 3), c=round(C['c'] / FPS, 3), q=base64.b64encode(np.concatenate([d.reshape(m, -1), hh], 1).tobytes()).decode())
        if C.get('limb'): p = tipof(C['W'], C['hip'], C['limb'])[C['c']]; e['l'] = C['limb']; e['p'] = [round(float(x), 3) for x in p]
        o[k] = e
    return o
if __name__ == '__main__':
    build(); E = enc(); ln = np.linalg.norm
    for k, e in E.items():
        C = CLIPS.get(k, G); W, h = C['W'], C['hip']; P = g.pose_fk(g.local(W), h)[1]; sl = 0
        for s in 'LR': o = IX['o' + s]; pk = P[:, o] + np.einsum('fij,j->fi', W[:, o], TIP(s)); lo = g.low(W, P, s); v = ln(np.diff(pk[:, [0, 2]], axis=0), axis=1); sl = max(sl, float(v[lo[1:] < .015].sum()) if np.any(lo[1:] < .015) else 0)
        print('%-9s T %.2f c %.2f limb %s at %s  slide %.2f m' % (k, e['T'], e['c'], e.get('l', '-'), e.get('p', ''), sl))
    s = json.dumps(E, separators=(',', ':')); print(len(E), 'clips', len(s) // 1024, 'KB')
    if '--write' in A: open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/ext/fightclips.js'), 'w').write('/* v160 fight clips (tools/mocap/fight.py): CMU motion capture + keyed moves; 14 bones xyz int16 + hips xyz per frame */\nconst FCLIP=' + s + ';\n')
    if '--sheet' in A: i = A.index('--sheet'); N_ = A[i + 2].split(',') if A[i + 2] != 'all' else list(E); strip([(k, CLIPS.get(k, G)) for k in N_], A[i + 1], n=8, S=70)
