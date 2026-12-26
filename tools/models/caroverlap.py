"""Finds parts of a car that lie in each other's surface (they flicker and look torn) and cabin pieces that stick out of the body.
   python3 caroverlap.py [car_c_x ...]    env DIR_ = folder of the GLBs (default www/models)
   Rays from 26 directions, the two nearest layers per ray are kept: two different surfaces closer than GAP m = overlap (cm2 of picture area)"""
import os, sys, numpy as np
from numba import njit
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import carparts as cp
GAP = .0012
@njit(cache=True, fastmath=True)
def two(X, Y, Z, W, h):
    d1 = np.full((h, W), 1e9, np.float32); d2 = np.full((h, W), 1e9, np.float32); i1 = np.full((h, W), -1, np.int32); i2 = np.full((h, W), -1, np.int32)
    for t in range(X.shape[0]):
        a0, a1, a2 = X[t]; b0, b1, b2 = Y[t]; z0, z1, z2 = Z[t]; ar = (a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)
        if abs(ar) < 1e-9: continue
        for y in range(max(0, int(np.ceil(min(b0, b1, b2)))), min(h - 1, int(np.floor(max(b0, b1, b2)))) + 1):
            for x in range(max(0, int(np.ceil(min(a0, a1, a2)))), min(W - 1, int(np.floor(max(a0, a1, a2)))) + 1):
                u = ((x - a0) * (b2 - b0) - (a2 - a0) * (y - b0)) / ar; v = ((a1 - a0) * (y - b0) - (x - a0) * (b1 - b0)) / ar
                if u < 0 or v < 0 or u + v > 1: continue
                z = z0 + u * (z1 - z0) + v * (z2 - z0)
                if z < d1[y, x]: d2[y, x] = d1[y, x]; i2[y, x] = i1[y, x]; d1[y, x] = z; i1[y, x] = t
                elif z < d2[y, x]: d2[y, x] = z; i2[y, x] = t
    return d1, d2, i1, i2
def views():
    for el in (-.1, .25, .7, 1.4):
        for az in np.arange(0, 2 * np.pi, np.pi / (4 if el < 1 else 1)): yield -np.array([np.cos(el) * np.sin(az + .13), np.sin(el), np.cos(el) * np.cos(az + .13)])
def soup(G, wheels=True):
    """all triangles of the closed car in its place: points, triangles, mesh number"""
    E = G.j['extras']; P = []; T = []; I = []; o = 0
    for i, m in enumerate(G.M):
        if m.name.startswith('far_') or m.mat in ('brk',) or m.name.startswith('brake'): continue
        Q = [m.P]
        if m.name.startswith('wheel'):
            if not wheels: continue
            s = E['tireR'] if E.get('tyre') else E['rimR']; v = m.P[np.unique(m.T)]; c = (v.min(0) + v.max(0)) / 2; Q = [(m.P - c) * [s * np.sign(W[0]), s, s] + [W[0], E['tireR'], W[2]] for W in E['wheels'].values()]
        for q in Q: P.append(q); T.append(m.T + o); I.append(np.full(len(m.T), i)); o += len(q)
    return np.concatenate(P), np.concatenate(T), np.concatenate(I)
def scan(G, res=1100, gap=GAP):
    P, T, I = soup(G); c = (P.min(0) + P.max(0)) / 2; Q = P - c; R = np.linalg.norm(Q, axis=1).max() * 1.01; s = res / (2 * R); px = 1e4 / s / s
    _, w = np.unique(np.round(P * 2500).astype(np.int64), axis=0, return_inverse=True); w = w.reshape(-1)[T]; N = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-15; F = {}; out = {}
    for f in views():
        r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); d1, d2, a, b = two((Q @ r * s + res / 2)[T], (Q @ u * s + res / 2)[T], (Q @ f)[T], res, res); k = (b >= 0) & (d2 - d1 < gap * 2); a, b, d = a[k], b[k], (d2 - d1)[k]; k = (I[a] != I[b]) & (np.abs((N[a] * N[b]).sum(1)) > .9) & (d * np.abs(N[a] @ f) < gap) & (np.abs(N[a] @ f) > .15); a, b = a[k], b[k]
        k = ~(w[a][:, :, None] == w[b][:, None, :]).any((1, 2)) ; a, b = a[k], b[k]
        x, y = a, b; K, n = np.unique(np.c_[x, y], axis=0, return_counts=True)
        for (i, j), q in zip(K, n): F[i, j] = F.get((i, j), 0) + q * px
    return P, T, I, F
if __name__ == '__main__':
    ks = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(cp.DIR) if f.startswith('car_c_') and not f.endswith('_l.glb'))
    for k in ks:
        G = cp.Glb(os.path.join(cp.DIR, k + '.glb')); P, T, I, F = scan(G); S = {}
        for (i, j), q in F.items(): a = S.setdefault((min(I[i], I[j]), max(I[i], I[j])), [0, set()]); a[0] += q; a[1].add(i)
        print(k, 'overlap total %d cm2' % sum(a[0] for a in S.values()))
        for (i, j), (q, t) in sorted(S.items(), key=lambda z: -z[1][0])[:7]:
            if q > 60: C = P[T[list(t)]].reshape(-1, 3); print('   %5d  %s | %s   %s..%s' % (q, G.M[i].name, G.M[j].name, C.min(0).round(2), C.max(0).round(2)))
