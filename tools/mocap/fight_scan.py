"""v160: list the strikes in CMU takes: python3 fight_scan.py <bvh dir> take [take ...]
one line per strike: take, second, limb, kind guess, reach forward / height over the ground / speed (metres on our 1.76 m body), elbow or knee angle at contact, facing change"""
import sys, numpy as np
import gaitlib as g
def raw(path, fps=60):
    J, V, ft = g.parse(path); st = max(1, round(1 / fps / ft)); V = V[1::st]; ft *= st; G, P = g.fk(J, V); ix = {j['n']: k for k, j in enumerate(J)}
    leg = np.linalg.norm(J[ix['LeftLeg']]['off']) + np.linalg.norm(J[ix['LeftFoot']]['off']); sc = (g.RP[g.IX['tL'], 1] - g.RP[g.IX['oL'], 1]) / leg
    P = P * sc; P[:, :, 1] -= np.percentile(np.minimum(P[:, ix['LeftToeBase'], 1], P[:, ix['RightToeBase'], 1]), 3); return J, G, P, ix, ft
LIMB = {'hL': ('LeftHand', 'LeftArm', 'LeftForeArm'), 'hR': ('RightHand', 'RightArm', 'RightForeArm'), 'oL': ('LeftFoot', 'LeftUpLeg', 'LeftLeg'), 'oR': ('RightFoot', 'RightUpLeg', 'RightLeg'), 'sL': ('LeftLeg', 'LeftUpLeg', 'LeftLeg'), 'sR': ('RightLeg', 'RightUpLeg', 'RightLeg')}
def yaw_of(G, ix): f = G[:, ix['Spine']][:, :, 2] if 'Spine' in ix else G[:, 0][:, :, 2]; f = f + G[:, 0][:, :, 2]; return np.unwrap(np.arctan2(f[:, 0], f[:, 2]))
def ang(P, a, b, c): u, v = g.un(P[:, a] - P[:, b]), g.un(P[:, c] - P[:, b]); return np.degrees(np.arccos(np.clip(np.sum(u * v, 1), -1, 1)))
def strikes(path):
    J, G, P, ix, ft = raw(path); hips = P[:, 0]; out = []; yw = yaw_of(G, ix)
    for l, (e, s, m) in LIMB.items():
        p = P[:, ix[e]]; rel = p - P[:, ix[s]]; d = np.linalg.norm((p - hips)[:, [0, 2]], axis=1); v = np.gradient(g.box(p - hips * [1, 0, 1], 2), ft, axis=0); sp = np.linalg.norm(v, axis=1)
        w = int(.25 / ft); 
        for i in range(w, len(p) - w):
            foot = l[0] in 'os'; h = p[i, 1]
            if foot and h < (.45 if l[0] == 'o' else .85): continue
            if not foot and h < .95: continue
            if d[i] != d[i - w:i + w + 1].max() or d[i] < (.32 if l[0] == 's' else .38): continue
            k = i - w + int(np.argmax(sp[i - w:i + 1])); vm = sp[k]
            if vm < (3.0 if l[0] == 's' else 4.2 if foot else 3.6): continue
            a = v[k] / vm; fw = np.array([np.sin(yw[i]), 0, np.cos(yw[i])]); si = np.array([fw[2], 0, -fw[0]]); r = p[i] - hips[i]
            el = ang(P, ix[s], ix[m], ix[e])[i] if l[0] != 's' else 0
            out.append((round(i * ft, 2), l, round(float(r @ fw), 2), round(float(r @ si), 2), round(float(h), 2), round(float(vm), 1), 'fwd %.1f side %.1f up %.1f' % (a @ fw, a @ si, a[1]), round(float(el)), round(float(np.degrees(yw[i] - yw[max(0, i - int(.5 / ft))])))))
    return sorted(out), len(P) * ft
if __name__ == '__main__':
    for t in sys.argv[2:]:
        try: s, T = strikes(sys.argv[1] + '/' + t + '.bvh')
        except Exception as e: print(t, 'ERR', e); continue
        print('##', t, '%.1f s' % T, len(s), 'strikes   t limb fwd side height speed dir angle turn')
        for x in s: print('  ', *x)
