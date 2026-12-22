"""v143: a personal walk, run and sprint for each of the 36 characters -> src/ext/gaits.js
usage: python3 tools/mocap/gaits.py <dir with the CMU .bvh files> [--write] [--sheet out.jpg names..]
CMU mocap (free for any use), files from github.com/una-dinosauria/cmu-mocap (data/NNN/NN_MM.bvh). WHO = who moves like which recorded person, plus the
body's own style; stride lengths and sprint poses checked against Muybridge's photo plates of a sprinter and published gait numbers."""
import sys, os, json, base64
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gaitlib as G
from gaitlib import IX, N, un
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../src/ext/gaits.js')
B = lambda gender_clr=.2, **k: dict(clr=gender_clr, **k)
# styles: lean = trunk pitch (deg), leg / arm / hip / tw = swing amplitude of legs, arms, pelvis roll, shoulders; el = elbow angle, out = arms away (deg), wid = foot line (m), clr = room for the hands beside the body, bob = bounce, head = pitch
W = lambda f, **k: (f, dict(dict(lean=1.5, clr=.215, wid=.075, L=None, walk=1), **k)); R = lambda f, **k: (f, dict(dict(lean=6.5, clr=.21, wid=.055, L=2.75, leg=1.04), **k)); S = lambda f, **k: (f, dict(dict(lean=10, clr=.21, wid=.05, L=3.75, leg=1.1, arm=1.0, el=93, mix=.25), **k))
fem = dict(wid=.055, hip=1.15, clr=.2); femr = dict(wid=.045, hip=1.1, clr=.2)
WHO = {  # name: (walk, run, sprint)
 'P1': (W('39_01'), R('09_06', el=94), S('78_12', arm=.88)),                                   # the player: relaxed, athletic, long clean stride
 'P2': (W('104_19', lean=1), R('35_24'), S('104_48', arm=.95, hip=.7, tw=.8)),
 'P3': (W('91_23', lean=2), R('16_45', lean=8), S('78_06', arm=1.2, tw=.75)),               # cool walk, quick hard runner
 'P4': (W('82_09', lean=0, arm=.9), R('143_01', lean=5, arm=.85), S('143_01', lean=8, mix=0, arm=1.15)),   # suit: straight back, confident
 'P5': (W('91_12', lean=0), R('104_04', hip=.8, arm=.85), S('104_04', lean=11, mix=0, arm=.92, hip=.8)),
 'M01': (W('35_01'), R('35_20'), S('78_12', lean=9, el=100, mix=.4)),
 'M02': (W('17_08', lean=-1, clr=.27, wid=.1, arm=1.1), R('16_36', lean=3, clr=.285, wid=.09, leg=.98, L=2.6, bob=.9), S('16_45', lean=6, clr=.28, wid=.085, L=3.4)),    # heavy, wide
 'M03': (W('104_35', lean=7, arm=.65, leg=.86, head=6), R('38_03', lean=9, arm=.75, L=2.5, bob=.85), S('16_45', lean=12, arm=.9, L=3.3, mix=.6)),                        # old man: stoop, short steps
 'M04': (W('132_42', lean=0, tw=.55), R('16_46', lean=7), S('78_06', lean=12, arm=1.25)),       # swinging shoulders
 'M05': (W('104_44', lean=0), R('127_07', lean=9), S('127_08', lean=13, mix=.1, arm=.9)),
 'M06': (W('08_05', lean=-2, clr=.285, wid=.11, leg=.82, arm=.7), R('02_03', lean=2, clr=.3, wid=.095, L=2.5, bob=.8), S('127_06', lean=5, clr=.29, wid=.09, L=3.3, mix=.6)),
 'M07': (W('137_20', lean=5), R('141_02', lean=4, wid=.06, el=82), S('104_48', lean=8, mix=.5, wid=.055)),       # gangly teenager
 'M08': (W('08_01'), R('09_01', lean=5), S('78_12', lean=11, arm=1.0, mix=.35)),
 'M09': (W('16_15', lean=3), R('35_17', lean=8, el=112), S('16_46', lean=11, mix=0)),
 'M10': (W('12_01', lean=2, arm=.8), R('141_34', lean=4, wid=.06, arm=.8, L=2.6), S('78_12', lean=8, wid=.055, L=3.5, mix=.55)),
 'M11': (W('137_29', lean=1), R('09_03', lean=6, tw=.7), S('09_10', lean=9, mix=0)),
 'M12': (W('07_12', lean=2, leg=.88), R('78_12', lean=8, L=2.85, leg=.92, arm=.8), S('78_12', lean=13, arm=1.0, mix=0, L=3.9)),      # powerful sprinter
 'M13': (W('91_20', lean=4, head=5), R('35_26', lean=5, arm=.85), S('35_24', lean=9, mix=0)),       # shy
 'M14': (W('16_47', lean=2, clr=.275, wid=.105, arm=.8), R('16_35', lean=3, clr=.29, wid=.09, L=2.5, bob=.85), S('16_35', lean=6, clr=.285, wid=.085, L=3.3, mix=0)),
 'F01': (W('91_30', lean=0, **fem), R('35_22', lean=5, el=112, **femr), S('35_22', lean=8, mix=0, **femr)),
 'F02': (W('05_01', lean=0, **fem), R('09_08', lean=6, **femr), S('78_12', lean=9, mix=.45, **femr)),
 'F03': (W('137_24', lean=0, clr=.2, wid=.05, leg=.92), R('113_07', lean=4, leg=1.15, L=2.55, **femr), S('78_12', lean=7, L=3.5, mix=.55, **femr)),   # elegant suit
 'F04': (W('142_08', lean=1, **fem), R('143_42', lean=8, arm=1.05, el=98, **femr), S('78_06', lean=11, mix=.5, arm=1.2, L=3.85, tw=.6, **femr)),   # the sporty one
 'F05': (W('144_34', lean=6, arm=.75, leg=.88, **fem), R('38_03', lean=6, arm=.65, el=95, L=2.45, bob=.8, **femr), S('16_46', lean=9, arm=.8, L=3.25, mix=.6, **femr)),
 'F06': (W('137_38', lean=0, **fem), R('141_01', lean=5, clr=.2, wid=.05, el=95), S('78_12', lean=8, mix=.6, clr=.2, wid=.045)),
 'F07': (W('91_11', lean=-1, **fem), R('16_35', lean=5, el=100, arm=.8, **femr), S('104_04', lean=8, mix=.5, hip=.8, wid=.045, clr=.2)),
 'F08': (W('111_34', lean=0, clr=.265, wid=.09), R('02_03', lean=2, clr=.28, wid=.08, el=102, arm=.75, L=2.45, bob=.75), S('16_45', lean=5, clr=.275, wid=.075, L=3.2, mix=.6)),
 'F09': (W('91_22', lean=1, wid=.055, clr=.2), R('09_10', lean=6, el=106, tw=.7, **femr), S('09_03', lean=9, mix=0, tw=.8, **femr)),
 'F10': (W('17_06', lean=1, **fem), R('35_20', lean=5, arm=1.1, el=96, **femr), S('35_20', lean=9, mix=0, arm=1.25, **femr)),
 'F11': (W('113_25', lean=1, **fem), R('141_03', lean=5, el=100, clr=.2, wid=.05), S('78_06', lean=8, el=98, clr=.2, wid=.045, mix=.6, L=3.6, tw=.6)),
 'F12': (W('82_12', lean=1, **fem), R('78_06', lean=7, L=2.8, leg=.92, tw=.5, arm=.8, **femr), S('78_06', lean=11, tw=.7, mix=0, **femr)),
 'F13': (W('49_01', lean=2, **fem), R('16_36', lean=6, el=104, arm=1.1, **femr), S('09_08', lean=9, mix=0, **femr)),
 'F14': (W('132_29', lean=1, bob=.55, leg=.9, tw=.7, **fem), R('09_01', lean=4, el=108, arm=.85, bob=1.15, **femr), S('09_01', lean=8, mix=0, **femr)),   # bouncy
 'C1': (W('43_01', lean=0), R('35_26', lean=8, el=92, arm=1.1), S('127_06', lean=12, mix=.15)),
 'C2': (W('55_04', lean=1, clr=.235, wid=.09), R('127_06', lean=8, clr=.23, wid=.065), S('127_07', lean=12, mix=.2, clr=.23, wid=.06)),
 'C3': (W('81_04', lean=0, **fem), R('16_46', lean=6, el=104, **femr), S('16_45', lean=10, mix=.2, **femr)),
}
def amp(q, k):
    """swing of one joint scaled around its mean pose"""
    q = G.cont(q); m = un(q.mean(0)); c = m * [-1, -1, -1, 1]
    mul = lambda a, b: np.stack([a[..., 3] * b[..., 0] + a[..., 0] * b[..., 3] + a[..., 1] * b[..., 2] - a[..., 2] * b[..., 1], a[..., 3] * b[..., 1] - a[..., 0] * b[..., 2] + a[..., 1] * b[..., 3] + a[..., 2] * b[..., 0], a[..., 3] * b[..., 2] + a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0] + a[..., 2] * b[..., 3], a[..., 3] * b[..., 3] - a[..., 0] * b[..., 0] - a[..., 1] * b[..., 1] - a[..., 2] * b[..., 2]], -1)
    d = mul(np.broadcast_to(c, q.shape), q); d = np.where(d[:, 3:] < 0, -d, d); a = np.arccos(np.clip(d[:, 3:], -1, 1)); s = np.sin(a); ax = np.where(s > 1e-6, d[:, :3] / np.maximum(s, 1e-6), 0); a = a * k; return mul(np.broadcast_to(m, q.shape), np.c_[ax * np.sin(a), np.cos(a)])
rad = np.radians
def style(C, o):
    R = C['R'].copy(); WW, P = G.pose_fk(R, np.zeros((N, 3)))
    # trunk: mean lean set, side roll / twist scaled about the mean; the legs keep their own world directions
    hx, hy, hz = G.toeuler(WW[:, 0]); cx, cy, cz = G.toeuler(WW[:, 2]); tr = un(P[:, 3] - P[:, 0]); lean = np.degrees(np.arctan2(tr[:, 2], tr[:, 1])).mean() - 7.9; d = rad(o['lean'] - lean); X = lambda a: G.rx('X', np.full(N, a)); L0 = [WW[:, i].copy() for i in range(10, 16)]
    sx, sy, sz = G.toeuler(WW[:, 1]); kh, kt = o.get('hip', 1), o.get('tw', 1); f = lambda a, k: (a - a.mean()) * k   # a mean side tilt or turn in the recording is dropped
    Hn = G.euler(hx + d * .8, f(hy, kt * .5 + .5), f(hz, kh)); Sn = G.euler(sx + d, f(sy, kt), f(sz, (1 + kh) / 2)); Cn = G.euler(cx + d, f(cy, kt), f(cz, 1)); ch0 = [R[:, i].copy() for i in range(4, 10)]
    hdx, hdy, hdz = G.toeuler(WW[:, 3]); Hd = G.euler(f(hdx, .35) + rad(o.get('head', 1.5)), f(hdy, .35), f(hdz, .35))
    R[:, 0] = Hn; R[:, 1] = np.swapaxes(Hn, 1, 2) @ Sn; R[:, 2] = np.swapaxes(Sn, 1, 2) @ Cn; R[:, 3] = np.swapaxes(Cn, 1, 2) @ Hd
    # recordings lean differently: the arms hang from the trunk's old frame, so take the change of lean out of them
    for i in (4, 7): R[:, i] = np.swapaxes(Cn, 1, 2) @ G.rx('X', np.full(N, d * .35)) @ G.euler(cx, f(cy, kt), f(cz, 1)) @ ch0[i - 4]
    k = o.get('arm', 1)
    if k != 1:
        for i in (4, 5, 7, 8): R[:, i] = G.q2m(amp(G.m2q(R[:, i]), k if i in (4, 7) else 1 + (k - 1) * .5))
    if 'el' in o:
        for i in (5, 8):
            v = R[:, i][:, :, 1]; fl = np.degrees(np.arccos(np.clip(v[:, 1], -1, 1))).mean(); q = G.m2q(R[:, i]); ax = np.cross([0, 1., 0], un(v.mean(0))); ax = un(ax); a = rad(o['el'] - fl); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); R[:, i] = (np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K) @ R[:, i]
    k = o.get('leg', 1); T = lambda i: G.q2m(amp(G.m2q(L0[i - 10]), k if i in (10, 13) else 1 + (k - 1) * .6)) if k != 1 else L0[i - 10]
    Ww = [T(i) for i in range(10, 16)]; H = np.swapaxes(Hn, 1, 2)
    for j, i in enumerate(range(10, 16)): R[:, i] = (H if i in (10, 13) else np.swapaxes(Ww[j - 1], 1, 2)) @ Ww[j]
    # room for the arms: open them until hands and elbows clear the body
    for i, s in ((4, 1), (7, -1)):
        out = o.get('out', 0)
        for it in range(14):
            Rt = R.copy(); Rt[:, i] = G.rx('Z', np.full(N, rad(out) * s)) @ R[:, i]; WW, P = G.pose_fk(Rt, np.zeros((N, 3)) + [0, .93, 0]); e, h = P[:, i + 1], P[:, i + 2]; hand = h + np.einsum('fij,j->fi', WW[:, i + 1], [0, -.09, 0]); rel = lambda p: s * (p[:, 0] - P[:, 0, 0]); w1 = rel(e).min(); zz = np.abs(hand[:, 2] - P[:, 0, 2] - .06); lowh = (hand[:, 1] < 1.02) & (zz < .15); w2 = min(rel(h)[lowh].min(), rel(hand)[lowh].min()) if lowh.any() else 9
            need = max(o['clr'] - .01 - w1, o['clr'] - w2)
            if o.get('walk') and need < -.012: out += max(-3, np.degrees(need / .5)); continue   # hanging arms: next to the body, not spread
            if need < .003: break
            out += min(3, max(.4, np.degrees(need / .45)))
        R = Rt
    return dict(C, R=R)
def warp(C, a):
    """shorter ground contact, longer flight (a > 0): what separates a real run at speed from a jog"""
    if abs(a) < 1e-4: return C
    c0, L = G.win(C['con']['L']); c = (c0 + L / 2) / N; t = np.arange(N) / N; src = (t + a * np.sin(4 * np.pi * (t - c)) / (4 * np.pi)) % 1 * N; i = src.astype(int) % N; j = (i + 1) % N; u = src - src.astype(int); q = G.m2q(C['R']); b = np.where(np.sum(q[i] * q[j], -1, keepdims=True) < 0, -1, 1) * q[j]
    return dict(C, R=G.q2m(un(q[i] * (1 - u)[:, None, None] + b * u[:, None, None])), h=C['h'][i] * (1 - u) + C['h'][j] * u, con={s: C['con'][s][np.round(src).astype(int) % N] for s in 'LR'})
def blend(A, Bc, k):
    a, b = G.m2q(A['R']), G.m2q(Bc['R']); b = np.where(np.sum(a * b, -1, keepdims=True) < 0, -b, b); return dict(A, R=G.q2m(un(a * (1 - k) + b * k)), h=A['h'] * (1 - k) + Bc['h'] * k)
def make(name, D):
    w, r, s = WHO[name]; F = lambda f: os.path.join(D, f + '.bvh'); out = []
    def fin(C, o, run):
        C0 = C; C = style(C, o); P = lambda a: G.plant(warp(C, a), latw=o['wid'], run=run, bounce=o.get('bob', 1))
        if not o['L']: return P(0)
        lo, hi = -.1, .42
        hi = .34; k = o.get('leg', 1)
        while P(hi)['dist'] < o['L'] and k < 1.42: k += .05; C = style(C0, dict(o, leg=k))
        for _ in range(9):
            m = (lo + hi) / 2; K = P(m); lo, hi = (m, hi) if K['dist'] < o['L'] else (lo, m)
        return K
    c = G.cycle(F(w[0]), .75, 1.75); out.append(fin(c, w[1], False))
    cr = G.step(F(r[0]), nth=r[1].get('nth', 0)); out.append(fin(cr, r[1], True))
    cs = G.step(F(s[0])); cs = blend(cs, cr, s[1]['mix']) if s[1]['mix'] else cs; out.append(fin(cs, s[1], True)); return out
def enc(C):
    q = G.m2q(C['R'])[:, [i for i in range(16) if i not in (6, 9)]]; q = np.where(q[..., 3:] < 0, -q, q); return dict(q=base64.b64encode(np.round(q[..., :3] * 32767).astype('<i2').tobytes()).decode(), h=[int(round(x * 1e4)) for x in C['h']], dist=round(float(C['dist']), 3))
def job(a):
    n, D = a
    try: return n, make(n, D)
    except Exception as e: import traceback; return n, traceback.format_exc()[-400:]
if __name__ == '__main__':
    from multiprocessing import Pool
    D = os.path.abspath(sys.argv[1]); names = [a for a in sys.argv[2:] if a in WHO] or list(WHO); res = {}
    with Pool(3) as p:
        for n, c in p.imap(job, [(n, D) for n in names]):
            if isinstance(c, str): print(n, c); continue
            res[n] = c
            for t, x in zip('WRS', c): m = G.measure(x); print(n, t, ' '.join(f'{k}={m[k]}' for k in ('dist', 'lean', 'elb', 'arm', 'thigh', 'knee', 'pelY', 'chY', 'sway', 'bob', 'fly', 'duty', 'slip')))
    if '--write' in sys.argv and len(res) == len(WHO):
        open(OUT, 'w').write('/* v143: a personal walk / run / sprint per character, made by tools/mocap/gaits.py from CMU motion capture (free for any use) */\nconst GAITS=' + json.dumps({n: [enc(x) for x in c] for n, c in res.items()}, separators=(',', ':')) + ';\n'); print('wrote', os.path.getsize(OUT) // 1024, 'kB')
