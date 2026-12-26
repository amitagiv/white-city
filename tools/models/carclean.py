"""v186: no part of a car overlaps another. Called by carparts.run():
   clean(G, k)   triangles wound against their own normals (lit inside out), doubled triangles, the modelled cabin cut exactly at the inside of the body and its glass, pillar covers behind the real pillars
   settle(G, k)  two parts lying in one surface: the smaller (or the one on top in real life) is lifted 2 mm. caroverlap.py measures what is left"""
import numpy as np
import carparts as cp
from glbx import comps
from caroverlap import two, scan
RES = .006
def wind(G):
    n = 0
    for m in G.M:
        if 'NORMAL' not in m.at or not len(m.T): continue
        C = m.P[m.T]; f = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); N = m.at['NORMAL'][:, :3][m.T].sum(1); s = (f * N).sum(1) < 0; m.T[s] = m.T[s][:, [0, 2, 1]]; n += s.sum()
        w = np.unique(np.round(m.P * 5000).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1)[m.T]; w = np.sort(w, 1); u, i = np.unique(w, axis=0, return_index=True)
        if len(i) < len(w): k = np.ones(len(w), bool); k[i] = False; G.drop(m, k) if m.mat != 'brk' else None
    return n
class Hull:
    """inner side of the closed car: how far out |x| a point at (y, z) may lie, how high y a point at (x, z)"""
    def __init__(s, G, k):
        from scipy.ndimage import distance_transform_edt
        bb = G.j['extras']['bb']; w = G.wid - .005; P = []; T = []; o = 0
        for m in G.M:
            if m.name.split('_')[0] not in ('body', 'glass') or 'mir' in m.name or 'lens' in m.name or 'plate' in m.name: continue
            l = comps(m.P, m.T); C = np.abs(m.P[m.T][:, :, 0]); q = np.full(l.max() + 1, 9.); np.minimum.at(q, l, C.min(1)); M = np.zeros(l.max() + 1); np.maximum.at(M, l, C.max(1)); keep = ~((q > w - .16) & (M > w + .03))[l]   # door mirrors do not count
            P.append(m.P); T.append(m.T[keep] + o); o += len(m.P)
        P = np.concatenate(P); T = np.concatenate(T); s.z0, s.x0 = bb[2] - .05, -w - .05; r = RES; nz = int((bb[5] - bb[2] + .1) / r); ny = int((bb[4] + .1) / r); nx = int((2 * w + .1) / r); s.F = {}
        A = lambda v, o: ((v - o) / r)[T]
        for nm, (a, b, c, W, h) in dict(L=(A(P[:, 2], s.z0), A(P[:, 1], 0), -P[T][:, :, 0], nz, ny), R=(A(P[:, 2], s.z0), A(P[:, 1], 0), P[T][:, :, 0], nz, ny), T=(A(P[:, 2], s.z0), A(P[:, 0], s.x0), -P[T][:, :, 1], nz, nx)).items():
            d = -two(a, b, c, W, h)[0].astype(float); ok = d > (.3 if nm != 'T' else .2); i = distance_transform_edt(~ok, return_distances=False, return_indices=True); s.F[nm] = np.where(ok, d, d[tuple(i)])
            if nm != 'T': from scipy.ndimage import grey_closing; s.F[nm] = np.minimum(s.F[nm], w)
        if G.j['extras'].get('open'): s.F['T'] += 9
    def _(s, n, a, z):
        F = s.F[n]; i = np.clip(np.round(a / RES).astype(int), 0, F.shape[0] - 1); j = np.clip(np.round((z - s.z0) / RES).astype(int), 0, F.shape[1] - 1); return F[i, j]
    def out(s, P, e=.014):
        """> 0: outside (m)"""
        x, y, z = P.T; X = np.where(x > 0, s._('L', y, z), s._('R', y, z)); Y = s._('T', x - s.x0, z); return np.maximum(np.abs(x) - X + e, y - Y + e)
def pillars(G, k, H):
    """the cabin's own B-pillar cover stood wherever the seat was: behind the body's real pillar"""
    E = G.j['extras']; m = next((m for m in G.M if m.name == 'int_cab'), None); g = [q for q in G.M if q.name == 'glass_win']
    if m is None or not g: return
    zp = E['eye'][2] - .20; P = g[0].P; T = g[0].T; C = P[T]; n = np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]); side = np.abs(n[:, 0]) > .7 * np.linalg.norm(n, axis=1); V = C[side]; y = np.median(V[:, :, 1]); r = .005; Z = np.arange(zp - .55, zp + .55, r); hit = np.zeros(len(Z), bool)
    for t in V[:, :, 1:]:   # which part of a level line at window height is glass
        if t[:, 0].min() < y < t[:, 0].max():
            q = [t[a, 1] + (y - t[a, 0]) / (t[b, 0] - t[a, 0]) * (t[b, 1] - t[a, 1]) for a, b in ((0, 1), (1, 2), (2, 0)) if (t[a, 0] - y) * (t[b, 0] - y) < 0]
            if len(q) == 2: hit |= (Z >= min(q)) & (Z <= max(q))
    L = []; i = 0
    while i < len(Z):
        if not hit[i]: j = i; [j := j + 1 for _ in iter(lambda: j < len(Z) and not hit[j], False)]; L.append((Z[i], Z[min(j, len(Z) - 1)], i > 0 and j < len(Z))); i = j
        else: i += 1
    L = [q for q in L if q[2] and .02 < q[1] - q[0] < .3]
    l = comps(m.P, m.T); by = m.P[m.T]; nl = l.max() + 1; lo = np.full((nl, 3), 9.); hi = -lo; np.minimum.at(lo, l, by.min(1)); np.maximum.at(hi, l, by.max(1)); s = hi - lo; c = (lo + hi) / 2
    pil = [i for i in range(nl) if abs(c[i, 2] - zp) < .10 and s[i, 1] > .25 and s[i, 2] < .22 and abs(c[i, 0]) > .35 and hi[i, 1] > y + .1]; bel = [i for i in range(nl) if abs(c[i, 2] - zp - .1) < .16 and s[i, 1] > .3 and s[i, 2] < .32 and abs(c[i, 0]) > .3 and i not in pil and lo[i, 1] < y - .1 and s[i, 0] > .05]; anc = [i for i in range(nl) if abs(c[i, 2] - zp) < .1 and .03 < s[i, 1] < .09 and s[i, 2] < .06 and abs(c[i, 0]) > .35 and y < c[i, 1]]
    if not L: print('   no pillar found', k, len(pil)); G.drop(m, np.isin(l, pil)) if pil else 0; return
    a, b, _ = min(L, key=lambda q: abs((q[0] + q[1]) / 2 - zp)); dz = (a + b) / 2 - zp; q = m.at['POSITION'].astype(float); print('   pillar %s %.2f..%.2f moved %.2f' % (k, a, b, dz), len(pil), len(bel), len(anc))
    for S, full in ((pil, 1), (anc, 1), (bel, 0)):
        for i in S:
            v = np.unique(m.T[l == i]); z = m.P[v, 2]; w = 1. if full else np.clip((m.P[v, 1] - lo[i, 1]) / s[i, 1], 0, 1); z1 = z + dz * w
            if S is pil: z1 = (a + b) / 2 + (z - zp) * min(1, max(.02, (b - a) - .012) / max(.06, np.ptp(z)))
            m.P[v, 2] = z1; q[v, 2] = (z1 - m.tr[2]) / m.sc[2]
    m.at['POSITION'] = q; t = np.isin(l, pil + anc + bel)   # they stay on the body when a door opens
    if t.any() and 'COLOR_0' not in m.at:
        u, i = np.unique(m.T[t], return_inverse=True); n = m.at['NORMAL'][u, :3]; G.add('int_pil', next(z for z in G.j['materials'] if z['name'] == m.mat), m.P[u], n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9), None, m.at['TEXCOORD_0'][u] / 65535 if 'TEXCOORD_0' in m.at else None, i.reshape(-1, 3)); G.drop(m, t)
def cabin(G, k, H, lite):
    for m in list(G.M):
        if m.name not in ('int_cab', 'int_pil', 'int_scr', 'steer_cab'): continue
        g = lambda P: H.out(P); q = g(m.P)[m.T]; near = q.max(1) > -.03
        # long thin faces can cross the body between their corners
        C = m.P[m.T]; ln = np.linalg.norm(C - np.roll(C, 1, 1), axis=2).max(1); near |= (ln > .1) & (q.max(1) > -.09)
        if not near.any(): continue
        n0 = len(m.T); cp.cutmesh(m, near, g, (.06 if not lite else .10)); d = g(m.P[m.T].mean(1)) > 1e-4; print('   cabin', k + ('_l' if lite else ''), m.name, n0, '->', (~d).sum(), 'cut', d.sum()); G.drop(m, d) if d.any() else None
def clean(G, k, lite, wid):
    G.wid = wid; n = wind(G); print('   turned', k + ('_l' if lite else ''), n)
    if any(m.name == 'int_cab' for m in G.M): H = Hull(G, k); pillars(G, k, H); cabin(G, k, H, lite)
def gaps(G, k, S, lite, w=.0026):
    """the joint round doors, bonnet, boot lid and fuel flap: a thin dark line on the body side (before, only the bare cut could be seen, dotted with light)"""
    A = []; B = []; N = []
    for m in G.M:
        if m.name[:4] != 'body' or not ('paint' in m.mat or m.mat in S.get('skin', ())) or not (m.part > 0).any(): continue
        _, r = np.unique(np.round(m.P * 5000).astype(np.int64), axis=0, return_inverse=True); r = r.reshape(-1); T = m.T; E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); pt = np.tile(m.part, 3); e = np.sort(r[E], 1); o = np.lexsort((e[:, 1], e[:, 0])); e, E, pt = e[o], E[o], pt[o]
        q = np.flatnonzero((e[1:] == e[:-1]).all(1) & (pt[1:] != pt[:-1])); 
        if 'nogap' in S and len(q): from carparts import ORDER; c = ORDER.index(S['nogap'][0]); bad = ((pt[q] == c) | (pt[q + 1] == c)) & (m.P[E[q, 0], 1] > S['nogap'][1]); q = q[~bad]
        if len(q): i, j = E[q, 0], E[q, 1]; A.append(m.P[i]); B.append(m.P[j]); n = m.at['NORMAL'][:, :3]; N.append(np.stack([n[i], n[j]], 1))
    if not A: return
    A, B, N = np.concatenate(A), np.concatenate(B), np.concatenate(N); N /= np.linalg.norm(N, axis=2)[:, :, None] + 1e-9; d = B - A; L = np.linalg.norm(d, axis=1); ok = L > .002; A, B, N, d, L = A[ok], B[ok], N[ok], d[ok], L[ok]; d /= L[:, None]; h = 1.6e-3
    c = np.cross(d, N.mean(1)); c /= np.linalg.norm(c, axis=1)[:, None] + 1e-9; A = A - d * .0008; B = B + d * .0008; P = np.stack([A + c * w + N[:, 0] * h, A - c * w + N[:, 0] * h, B + c * w + N[:, 1] * h, B - c * w + N[:, 1] * h], 1).reshape(-1, 3); i = np.arange(len(A))[:, None] * 4
    T = np.concatenate([i + [0, 2, 1], i + [2, 3, 1]]); n4 = np.repeat(N, 2, 1).reshape(-1, 3); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); s = (f * n4[T[:, 0]]).sum(1) < 0; T[s] = T[s][:, ::-1]
    G.add('body_gapline', dict(name='gapline', pbrMetallicRoughness=dict(baseColorFactor=[.004, .004, .0045, 1], roughnessFactor=.95, metallicFactor=0), doubleSided=True), P, n4, None, None, T); print('   joints', k + ('_l' if lite else ''), round(float(L.sum()), 1), 'm', len(T))
def pack(G):
    """the black small parts (joints, window edges, seals, trims) become one mesh, the cabin's pillar covers go back into the cabin: one draw call each"""
    BL = ('gapline', 'seal', 'frit', 'trim')
    for test, name in ((lambda m: m.mat in BL and m.name[:4] in ('body', 'glas') and set(m.at) == {'POSITION', 'NORMAL'}, 'body_black'), (lambda m: m.name in ('int_cab', 'int_pil'), 'int_cab')):
        M = [m for m in G.M if test(m)]
        if len(M) < 2 or sum(len(m.P) for m in M) > 65000: continue
        o = 0; A = dict(P=[], N=[], C=[], U=[], T=[], p=[]); ks = set(M[0].at); mat = next(q for q in G.j['materials'] if q['name'] == ('trim' if name == 'body_black' and any(m.mat == 'trim' for m in M) else M[0].mat))
        for m in M:
            u, i = np.unique(m.T, return_inverse=True); A['P'].append(m.P[u]); n = m.at['NORMAL'][u, :3]; A['N'].append(n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)); A['T'].append(i.reshape(-1, 3) + o); A['p'].append(m.part); o += len(u)
            if 'COLOR_0' in ks: A['C'].append(m.at['COLOR_0'][u])
            if 'TEXCOORD_0' in ks: A['U'].append(m.at['TEXCOORD_0'][u] / 65535)
        c = lambda k: np.concatenate(A[k]) if A[k] else None
        for m in M: G.M.remove(m); G.gone.add(m.name)
        G.gone.discard(name); G.j['nodes'] = [q for q in G.j['nodes'] if q['name'] != name]; G.add(name, dict(mat), c('P'), c('N'), c('C'), c('U'), c('T')); q = G.M[-1]; q.part = c('p')
        if A['C']: q.at['COLOR_0'] = c('C')
RANK = [('lens', 9), ('plate', 8), ('lampx', 5), ('lampF', 6), ('lampR', 6)]
def settle(G, k, lite, passes=5):
    """lift or sink parts that share a surface"""
    way = {}; key = {}; best = None
    for it in range(passes):
        P, T, I, F = scan(G, 900 if lite else 1100)
        lab = {}; ar = {}; tot = 0; base = {}
        for i in range(len(G.M)):
            f = np.flatnonzero(I == i)
            if len(f): base[i] = f[0]
        def comp(i):
            if i not in lab:
                m = G.M[i]
                if i not in key: key[i] = comps(m.P, m.T); ar[i] = np.bincount(key[i], cp.area(m.P, m.T))
                lab[i] = key[i]
            if i not in ar: ar[i] = np.bincount(key[i], cp.area(G.M[i].P, G.M[i].T))
            return lab[i]
        Q = {}
        for (a, b), px in F.items():
            ia, ib = I[a], I[b]
            if G.M[ia].name.startswith('wheel') != G.M[ib].name.startswith('wheel'): continue   # the wheel turns
            ca, cb = comp(ia)[(a - base[ia]) % len(G.M[ia].T)], comp(ib)[(b - base[ib]) % len(G.M[ib].T)]; x, y = (ia, ca), (ib, cb); tot += px
            if x < y: Q.setdefault((x, y), [0., 0.])[0] += px
            else: Q.setdefault((y, x), [0., 0.])[1] += px
        def rank(i):
            m = G.M[i]
            if m.name == 'body_gapline': return 20
            if m.name[:4] in ('int_', 'stee'): return -5
            for n, r in RANK:
                if n in m.name: return r
            if m.mat == 'well': return -4
            return -1 if m.name == 'glass_win' else 0   # seals and frames lie on the window
        mv = {}
        for (x, y), (u, v) in Q.items():
            if u + v < 3: continue
            rx, ry = rank(x[0]), rank(y[0]); ax, ay = ar[x[0]][x[1]], ar[y[0]][y[1]]; top = rx > ry if rx != ry else u > v if max(u, v) > 1.5 * min(u, v) else ax < ay   # x on top
            z, up = (x, top) if ax < ay else (y, not top); mv.setdefault(z, [0., 0.])[0 if up else 1] += u + v
        print('   overlap', k + ('_l' if lite else ''), 'pass', it, round(tot), 'cm2, to move', len(mv), [(G.M[x[0]].name, G.M[y[0]].name, round(u + v)) for (x, y), (u, v) in sorted(Q.items(), key=lambda q: -sum(q[1]))[:3]] if it == passes - 1 else '')
        if best is None or tot < best[0]: best = (tot, [(m.P.copy(), m.at['POSITION'].copy()) for m in G.M])
        if tot < 40 or not mv or it == passes - 1: break
        for (i, c), (u, d) in mv.items():
            s = way.setdefault((i, c), 1 if u >= d else -1); m = G.M[i]; v = np.unique(m.T[lab[i] == c]); w = np.round(m.P[v] * 5000).astype(np.int64); _, j = np.unique(w, axis=0, return_inverse=True); j = j.reshape(-1); N = np.zeros((j.max() + 1, 3)); np.add.at(N, j, m.at['NORMAL'][v, :3]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
            C = m.P[v]; h = N[j]; ref = C - np.array([0, .7, 0]); ref[:, 2] = np.where(np.abs(h[:, 2]) > .6, C[:, 2], 0); f = np.sign((h * ref).sum(1).mean()) or 1   # outward = away from the car (a decal may face inward)
            wh = m.name.startswith('wheel'); st = .0016 / (G.j['extras'].get('tireR', .3) if wh else 1); m.P[v] += h * s * (1 if wh else f) * st; q = m.at['POSITION'].astype(float); q[v] = (m.P[v] - m.tr) / m.sc; m.at['POSITION'] = q
    for m, (p, q) in zip(G.M, best[1]): m.P = p; m.at['POSITION'] = q
    lim(G)
def lim(G):
    """a moved point must still fit the 16-bit grid of its part"""
    for m in G.M:
        q = m.at['POSITION']; e = np.abs(q).max()
        if e > 32767: f = e / 32767 * 1.0001; m.at['POSITION'] = q / f; m.sc = m.sc * f; n = next(x for x in G.j['nodes'] if x['name'] == m.name); n['scale'] = m.sc.tolist()
