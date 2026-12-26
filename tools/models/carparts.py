"""Makes the car GLBs openable: finds doors, bonnet and boot on every model, cuts all meshes exactly along their outlines and sorts each index buffer by part.
   A closed car is drawn as before (whole buffers); src/carparts.js draws an opened one part by part. Root extras get
     parts = {node name: [[part, first index, index count], ...]}   hinge = {part: [px,py,pz, ax,ay,az, angle]}   (metres, car space)
   python3 carparts.py [names] (both the PC and the _l file; safe to run again). Per-car hints: carspec.py"""
import os
import math, sys, os, json, struct, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.join(H, 'carla')]
from glbx import comps
from carspec import SPEC
DIR = os.environ.get('DIR_', os.path.join(H, '../../www/models')); SRC = os.environ.get('SRC', os.path.join(H, '../../data/raw/cars0')); DT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
ORDER = ['shell', 'FL', 'FR', 'RL', 'RR', 'hood', 'boot', 'boot2', 'gFL', 'gFR', 'gRL', 'gRR', 'fuel', 'mFL', 'mFR', 'box']
class Mesh: pass
class Glb:
    def __init__(s, f):
        d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; s.j = j = json.loads(d[20:20 + n]); s.b = d[28 + n:]; s.M = []; s.gone = set()
        for q in j['nodes']:
            if 'mesh' not in q: continue
            p = j['meshes'][q['mesh']]['primitives'][0]; m = Mesh(); m.name = q['name']; m.mat = j['materials'][p['material']]['name']; m.pr = p; m.sc = np.array(q.get('scale', [1, 1, 1.])); m.tr = np.array(q.get('translation', [0, 0, 0.])); m.at = {k: s.acc(i) for k, i in p['attributes'].items()}
            m.T = s.acc(p['indices']).reshape(-1, 3).astype(np.int64); m.n0 = len(m.T); m.P = m.at['POSITION'] * m.sc + m.tr; m.part = np.zeros(len(m.T), int); m.cut = False; s.M.append(m)
    def acc(s, i):
        a = s.j['accessors'][i]; v = s.j['bufferViews'][a['bufferView']]; t = np.dtype(DT[a['componentType']]); c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or t.itemsize * c
        return np.lib.stride_tricks.as_strided(np.frombuffer(s.b, t, offset=o, count=((a['count'] - 1) * st) // t.itemsize + c), (a['count'], c), (st, t.itemsize)).astype(float)
    def save(s, f):
        j = s.j; blob = bytearray(); bv = []
        for m in s.M:
            if m.cut: u, i = np.unique(m.T, return_inverse=True); m.T = i.reshape(-1, 3); m.at = {k: v[u] for k, v in m.at.items()}; m.P = m.P[u]
        if s.gone:
            K = [i for i, q in enumerate(j['nodes']) if q['name'] not in s.gone]; j['nodes'] = [j['nodes'][i] for i in K]; j['scenes'][0]['nodes'] = list(range(len(K)))
        mm = sorted({q['mesh'] for q in j['nodes']}); j['meshes'] = [j['meshes'][i] for i in mm]
        for q in j['nodes']: q['mesh'] = mm.index(q['mesh'])
        ua = sorted({i for q in j['meshes'] for p in q['primitives'] for i in [*p['attributes'].values(), p['indices']]}); na = {a: i for i, a in enumerate(ua)}; j['accessors'] = [j['accessors'][i] for i in ua]
        for q in j['meshes']:
            p = q['primitives'][0]; p['attributes'] = {k: na[v] for k, v in p['attributes'].items()}; p['indices'] = na[p['indices']]
        def raw(b, v):
            while len(blob) % 4: blob.append(0)
            w = {k: v[k] for k in ('target', 'byteStride') if k in v}; w.update(buffer=0, byteOffset=len(blob), byteLength=len(b)); blob.extend(b); bv.append(w); return len(bv) - 1
        own = {}
        for m in s.M:
            for k, i in m.pr['attributes'].items(): own[i] = (m, k)
            own[m.pr['indices']] = (m, None)
        used = {a['bufferView'] for a in j['accessors']}
        for i, a in enumerate(j['accessors']):
            m, k = own[i]; v = j['bufferViews'][a['bufferView']]
            if k is None: big = len(m.P) > 65535; a['componentType'] = 5125 if big else 5123; a['count'] = m.T.size; b = m.T.astype('<u4' if big else '<u2').tobytes()
            else:
                t = np.dtype(DT[a['componentType']]); q = m.at[k]; q = q if t.kind == 'f' else np.round(q); st = v.get('byteStride') or t.itemsize * q.shape[1]; w = np.zeros((len(q), st // t.itemsize), t); w[:, :q.shape[1]] = q; b = w.tobytes(); a['count'] = len(q)
                if k == 'POSITION': a['min'] = q.min(0).astype(int).tolist(); a['max'] = q.max(0).astype(int).tolist()
            a.pop('byteOffset', None); a['bufferView'] = raw(b, v)
        for im in j.get('images', []): v = j['bufferViews'][im['bufferView']]; im['bufferView'] = raw(s.b[v['byteOffset']:v['byteOffset'] + v['byteLength']], {})
        j['bufferViews'] = bv
        while len(blob) % 4: blob.append(0)
        j['buffers'] = [{'byteLength': len(blob)}]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); return len(blob)
    def drop(s, m, k):
        s0 = m.T[~k]; m.T = s0; m.part = np.zeros(len(s0), int); m.cut = True
        if not len(s0): s.M.remove(m); s.gone.add(m.name)
    def add(s, name, mat, P, N, C, U, T):
        j = s.j; c = (P.min(0) + P.max(0)) / 2; e = max(1e-3, float(np.abs(P - c).max())) * 1.0001; at = dict(POSITION=(np.round((P - c) / e * 32767), 5122, 'VEC3', 8, False), NORMAL=(np.round(np.clip(N, -1, 1) * 127), 5120, 'VEC3', 4, True))
        if C is not None: q = C[:, :3] / 255.; at['COLOR_0'] = (np.c_[np.round(np.where(q <= .04045, q / 12.92, ((q + .055) / 1.055) ** 2.4) * 255), np.full(len(q), 255)], 5121, 'VEC4', 4, True)
        if U is not None: at['TEXCOORD_0'] = (np.round(U * 65535), 5123, 'VEC2', 4, True)
        pr = dict(attributes={})
        for k, (a, ct, ty, st, no) in at.items(): j['bufferViews'].append(dict(target=34962, byteStride=st)); j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType=ct, count=len(a), type=ty, **(dict(normalized=True) if no else {}))); pr['attributes'][k] = len(j['accessors']) - 1
        j['bufferViews'].append(dict(target=34963)); j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType=5123, count=T.size, type='SCALAR')); pr['indices'] = len(j['accessors']) - 1
        i = next((i for i, q in enumerate(j['materials']) if q['name'] == mat['name']), None)
        if i is None: i = len(j['materials']); j['materials'].append(mat)
        pr['material'] = i; j['meshes'].append(dict(name=name, primitives=[pr])); nd = dict(name=name, mesh=len(j['meshes']) - 1, translation=c.tolist(), scale=[e / 32767] * 3); j['nodes'].append(nd); j['scenes'][0]['nodes'].append(len(j['nodes']) - 1)
        m = Mesh(); m.name, m.mat, m.pr, m.sc, m.tr = name, mat['name'], pr, np.full(3, e / 32767), c; m.at = {k: v[0].astype(float) for k, v in at.items()}; m.T = np.asarray(T, np.int64); m.P = m.at['POSITION'] * m.sc + m.tr; m.part = np.zeros(len(T), int); m.cut = True; s.M.append(m)
def split(T, te, mid):
    a = mid[te] >= 0; k = a.sum(1); src = np.arange(len(T)); O = [T[k == 0]]; S = [src[k == 0]]
    for r in range(3):
        R = np.roll(T, -r, 1); e = np.roll(te, -r, 1); ar = np.roll(a, -r, 1); s = (k == 1) & ar[:, 0]; t = R[s]; m0 = mid[e[s, 0]]; O += [np.c_[t[:, 0], m0, t[:, 2]], np.c_[m0, t[:, 1], t[:, 2]]]; S += [src[s]] * 2
        s = (k == 2) & ar[:, 0] & ar[:, 1]; t = R[s]; m0 = mid[e[s, 0]]; m1 = mid[e[s, 1]]; O += [np.c_[m0, t[:, 1], m1], np.c_[t[:, 0], m0, m1], np.c_[t[:, 0], m1, t[:, 2]]]; S += [src[s]] * 3
    s = k == 3; t = T[s]; m0, m1, m2 = (mid[te[s, i]] for i in range(3)); O += [np.c_[t[:, 0], m0, m2], np.c_[m0, t[:, 1], m1], np.c_[m2, m1, t[:, 2]], np.c_[m0, m1, m2]]; S += [src[s]] * 4
    return np.vstack(O), np.concatenate(S)
def cutmesh(m, sel, g, fine):
    """cut the selected triangles of a mesh along g = 0 (all attributes are interpolated); returns the new selection"""
    st = hasattr(g, 'st'); NI = 9 if st else 6; near = .6 if st else .12
    for it in range(NI):
        T = m.T[sel]; e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); E, inv = np.unique(e, axis=0, return_inverse=True); te = inv.reshape(-1).reshape(3, -1).T; P = m.P; gv = g(P); a, b = gv[E[:, 0]], gv[E[:, 1]]; L = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); last = it == NI - 1
        if not last: s = ((a * b < 0) | (np.minimum(np.abs(a), np.abs(b)) < L * near) & ((np.minimum(a, b) < .004) | st)) & (L > fine * 1.6); t = np.full(s.sum(), .5)
        if last or not s.any():
            last = True; a = np.where(np.abs(a) < 6e-4, 0, a); b = np.where(np.abs(b) < 6e-4, 0, b); s = a * b < 0
            if not s.any(): return sel
            p, q = P[E[s, 0]], P[E[s, 1]]; t0 = np.zeros(s.sum()); t1 = np.ones(s.sum()); sa = np.sign(a[s]); t = a[s] / (a[s] - b[s])
            for _ in range(7): l = np.sign(g(p + (q - p) * t[:, None])) == sa; t0 = np.where(l, t, t0); t1 = np.where(l, t1, t); t = (t0 + t1) / 2
            t = t.clip(.004, .996)
        mid = np.full(len(E), -1); mid[s] = len(P) + np.arange(s.sum()); i, k = E[s, 0], E[s, 1]
        for n, v in m.at.items(): m.at[n] = np.vstack([v, v[i] + (v[k] - v[i]) * t[:, None]])
        m.P = m.at['POSITION'] * m.sc + m.tr; O, S = split(T, te, mid); part = m.part[sel][S]; q = m.P[O]; ok = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1) > 1e-9; O, part = O[ok], part[ok]; m.T = np.vstack([m.T[~sel], O]); m.part = np.concatenate([m.part[~sel], part]); n = (~sel).sum(); sel = np.zeros(len(m.T), bool); sel[n:] = True; m.cut = True
        if last: return sel
    return sel
R_ = .004
class Mask:
    """outline in one projection (a, b = axes of the car), as a signed distance picture; < 0 inside"""
    def __init__(s, ax, lo, hi): s.ax = ax; s.lo = np.array(lo) - .06; s.n = np.ceil((np.array(hi) + .06 - s.lo) / R_).astype(int); from PIL import Image, ImageDraw; s.im = Image.new('L', tuple(s.n)); s.D = ImageDraw.Draw(s.im)
    def tri(s, P, T):
        q = (P[:, s.ax] - s.lo) / R_
        for t in T: s.D.polygon([tuple(v) for v in q[t]], fill=255, outline=255)
    def poly(s, L): s.D.polygon([tuple((np.array(v) - s.lo) / R_) for v in L], fill=255)
    def done(s, close=4, r=0, grow=0.):
        from scipy.ndimage import binary_closing, binary_fill_holes, label, distance_transform_edt, gaussian_filter
        a = np.asarray(s.im).T > 0; y = np.hypot(*np.mgrid[-close:close + 1, -close:close + 1]) <= close; a = np.pad(a, 12); a = binary_fill_holes(binary_closing(a, y))[12:-12, 12:-12]; l, n = label(a); a = l == (np.bincount(l.ravel())[1:].argmax() + 1); s.a = a; f = (distance_transform_edt(~a) - distance_transform_edt(a)) * R_
        if r: f = gaussian_filter(f, r / R_)
        s.f = f - grow; return s
    def __call__(s, P):
        q = (P[:, s.ax] - s.lo) / R_ - .5; o = np.zeros(len(q)); c = q.clip(0, np.array(s.f.shape) - 1.01); o = np.linalg.norm(q - c, axis=1) * R_; i = c.astype(int); u = c - i; f = s.f; return f[i[:, 0], i[:, 1]] * (1 - u[:, 0]) * (1 - u[:, 1]) + f[i[:, 0] + 1, i[:, 1]] * u[:, 0] * (1 - u[:, 1]) + f[i[:, 0], i[:, 1] + 1] * (1 - u[:, 0]) * u[:, 1] + f[i[:, 0] + 1, i[:, 1] + 1] * u[:, 0] * u[:, 1] + o
    def contour(s, step=.03, off=0.):
        """closed outline as points (m)"""
        from skimage.measure import find_contours
        c = max(find_contours(np.pad(s.f, 2, constant_values=.05), off), key=len) - 2; p = (c + .5) * R_ + s.lo; p = p[:-1] if np.allclose(p[0], p[-1]) else p; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([p, p[:1]]), axis=0), axis=1))]; n = max(8, int(l[-1] / step)); t = np.linspace(0, l[-1], n + 1)[:-1]; q = np.vstack([p, p[:1]]); return np.c_[np.interp(t, l, q[:, 0]), np.interp(t, l, q[:, 1])]
def area(P, T): return np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2 + 1e-12
class C_:
    """one connected piece"""
def pieces(G):
    L = []
    for m in G.M:
        if m.name.split('_')[0] in ('wheel', 'steer'): continue
        l = comps(m.P, m.T); C = m.P[m.T]; n = l.max() + 1; mn = np.full((n, 3), 9.); mx = -mn; np.minimum.at(mn, l, C.min(1)); np.maximum.at(mx, l, C.max(1)); m.l = l; ar = np.bincount(l, area(m.P, m.T))
        for i in range(n): c = C_(); c.m, c.i, c.lo, c.hi, c.s, c.c, c.ar = m, i, mn[i], mx[i], mx[i] - mn[i], (mn[i] + mx[i]) / 2, ar[i]; c.k = m.name.split('_')[0]; c.paint = 'paint' in m.mat or m.mat in SPEC_.get('skin', ()); c.glass = c.k == 'glass' and 'lens' not in m.name; L.append(c)
    return L
def skin(G, ax, sgn=0, d=.03):
    """height of the outer skin along axis ax over the two others, on a grid: function (u, v)"""
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    o = [i for i in range(3) if i != ax]; o = o[::-1] if ax == 0 else o; Q = []; R = np.random.RandomState(1)
    for m in G.M:
        if m.name.split('_')[0] not in ('body', 'glass') or 'mir' in m.name or m.name.endswith('_m'): continue
        C = m.P[m.T]; a = area(m.P, m.T); k = np.maximum(1, (a / .00005)).astype(int).clip(1, 60000); i = np.repeat(np.arange(len(k)), k); u, v = R.rand(2, len(i)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; Q.append(C[i, 0] + u[:, None] * (C[i, 1] - C[i, 0]) + v[:, None] * (C[i, 2] - C[i, 0]))
    Q = np.concatenate(Q); lo = Q[:, o].min(0); n = (np.ptp(Q[:, o], axis=0) / d).astype(int) + 2; g = np.full(n, -9.); h = np.abs(Q[:, ax]) if sgn == 0 else Q[:, ax] * sgn; i = ((Q[:, o] - lo) / d).astype(int)
    if ax == 0: k = np.abs(Q[:, 0]) < G.wid; np.maximum.at(g, tuple(i[k].T), h[k])
    else: np.maximum.at(g, tuple(i.T), h)
    from scipy.ndimage import grey_closing; g = np.where(g > -8, grey_closing(np.where(g > -8, g, g[g > -8].min()), 3), g) if ax else g
    ok = g > -8; j = distance_transform_edt(~ok, return_distances=False, return_indices=True); g = g[tuple(j)]
    def f(u, v):
        a = ((np.asarray(u, float) - lo[0]) / d - .5).clip(0, n[0] - 1.01); b = ((np.asarray(v, float) - lo[1]) / d - .5).clip(0, n[1] - 1.01); a, b = np.broadcast_arrays(a, b); i, j = a.astype(int), b.astype(int); s, t = a - i, b - j; return g[i, j] * (1 - s) * (1 - t) + g[i + 1, j] * s * (1 - t) + g[i, j + 1] * (1 - s) * t + g[i + 1, j + 1] * s * t
    return f
SPEC_ = {}
LMAT = dict(lampx=dict(name='lampx', pbrMetallicRoughness=dict(roughnessFactor=.35, metallicFactor=0)), lens=dict(name='lens', pbrMetallicRoughness=dict(baseColorFactor=[.8, .86, .88, 1], roughnessFactor=.04, metallicFactor=0)), lensR=dict(name='lensR', pbrMetallicRoughness=dict(baseColorFactor=[.45, .012, .016, 1], roughnessFactor=.05, metallicFactor=0)))
def lamps(G, k, S, lite):
    """flat lamp areas -> modelled lamps (lamps.py): housing, lenses, LEDs and a clear or red cover"""
    import lamps as L, re
    if any(m.name == 'body_lampx' for m in G.M): return
    il = k[:3] == 'il_'; A = []; CV = dict(lens=[], lensR=[])
    for end in ('front', 'rear'):
        q = S.get(end, dict(mesh='^body_(lamp|lens|drl)$' if end == 'front' else '^body_(tail|tailb)$', del_=0) if il else None)
        if not q: continue
        for sg in (1, -1):
            PP, TT, o = [], [], 0
            if 'quad' in q: P = np.array(q['quad'], float) * [sg, 1, 1]; T = np.array([[0, 1, 2], [0, 2, 3]]); PP = [P]; TT = [T if sg > 0 else T[:, ::-1]]
            for m in list(G.M):
                if 'mesh' not in q or not re.search(q['mesh'], m.name): continue
                if il or q.get('span'): cutmesh(m, np.ones(len(m.T), bool), lambda P: P[:, 0], .3)
                l = comps(m.P, m.T); C = m.P[m.T]; b = q.get('box'); s = np.zeros(len(m.T), bool)
                if b is None: s = (C.mean(1)[:, 0] * sg > 0) & ((C.mean(1)[:, 2] > 0) == (end == 'front'))
                elif q.get('span'): c = C.mean(1) * [sg, 1, 1]; s = (c > np.array(b[0])).all(1) & (c < np.array(b[1])).all(1)
                else:
                    for i in np.unique(l):
                        c = C[l == i].reshape(-1, 3) * [sg, 1, 1]
                        if (c.min(0) > np.array(b[0])).all() and (c.max(0) < np.array(b[1])).all(): s[l == i] = True
                if s.any(): u, i = np.unique(m.T[s], return_inverse=True); PP.append(m.P[u]); TT.append(i.reshape(-1, 3) + o); o += len(u); G.drop(m, s)
            if not PP: print('  no', end, 'lamp', k, sg); continue
            P, T = np.vstack(PP), np.vstack(TT); st = q.get('style', S.get('st', {})); R = (L.front if end == 'front' else L.rear)(P, T, st, lite); lp = L.Lamp(P, T, end == 'front', lite); A.append(R)
            if q.get('del_', 1):   # the bodywork and old lamp pieces behind the cover go
                from scipy.ndimage import distance_transform_edt
                f = distance_transform_edt(~lp.m) * lp.R - lp.dt; w = q.get('deep', .11)
                def F(X): i = np.clip(np.c_[(X @ lp.u - lp.lo[0]) / lp.R, (X[:, 1] - lp.lo[1]) / lp.R].astype(int), 0, np.array(f.shape) - 1); return f[i[:, 0], i[:, 1]] + .004
                for m in list(G.M):
                    if m.name.split('_')[0] not in (('body', 'int') if q.get('span') else ('body',)) or 'plate' in m.name: continue
                    C = m.P[m.T].mean(1); i = np.clip(np.c_[(C @ lp.u - lp.lo[0]) / lp.R, (C[:, 1] - lp.lo[1]) / lp.R].astype(int), 0, np.array(f.shape) - 1); d = lp.W[i[:, 0], i[:, 1]] - C @ lp.d; near = (d < w) & (d > -.05) & (np.abs(F(C)) < .5) & (C[:, 0] * sg > 0) & ((C[:, 2] > 0) == (end == 'front'))
                    if not near.any(): continue
                    if 'paint' in m.mat: near = cutmesh(m, near, F, .03); C = m.P[m.T].mean(1); C = C if True else C; h = near & (F(C) < 0)
                    else: h = near & (F(C) < -.004)
                    if h.any(): G.drop(m, h)
            CV['lens' if end == 'front' or q.get('clear') else 'lensR'].append((lp.P, L.normals(lp.P, lp.T), lp.T))
    cat = lambda Q: [np.concatenate([a[i] + (sum(len(b[0]) for b in Q[:n]) if i == len(a) - 1 else 0) for n, a in enumerate(Q)]) for i in range(len(Q[0]))]
    if A: P, N, C, U, T = cat(A); G.add('body_lampx', LMAT['lampx'], P, N, C, U, T)
    for n, Q in CV.items():
        if Q: P, N, T = cat(Q); G.add('glass_x' + n, LMAT[n], P, N, None, None, T)
    if any('tail' in g or 'lensR' in g for g in G.gone) or CV['lensR']:
        for m in [m for m in G.M if m.name.startswith('brake')]: G.M.remove(m); G.gone.add(m.name)
    G.j['extras']['lampx'] = 1
def badges(G, S):
    for m in list(G.M):
        if not S.get('rm'): break
        l = comps(m.P, m.T); C = m.P[m.T]; h = np.zeros(len(m.T), bool)
        for i in np.unique(l):
            c = C[l == i].reshape(-1, 3)
            for lo, hi in S['rm']:
                if (c.min(0) > np.array(lo)).all() and (c.max(0) < np.array(hi)).all(): h[l == i] = True
        if h.any(): G.drop(m, h)
    for m in list(G.M):   # flaps that lost their paint (a picture of something else on them) get the car's paint
        if not S.get('topaint') or not m.name.startswith('body_tx'): continue
        l = comps(m.P, m.T); C = m.P[m.T]; h = np.zeros(len(m.T), bool)
        for i in np.unique(l):
            c = C[l == i].reshape(-1, 3)
            for lo, hi in S['topaint']:
                if (c.min(0) > np.array(lo)).all() and (c.max(0) < np.array(hi)).all(): h[l == i] = True
        if h.any(): u, i = np.unique(m.T[h], return_inverse=True); G.add('body_paintf', dict(name='paint|paint', pbrMetallicRoughness=dict(roughnessFactor=.35, metallicFactor=0)), m.P[u], m.at['NORMAL'][u] / 127, None, None, i.reshape(-1, 3)); G.drop(m, h)
    for n, (shape, x, y, w, h_, col) in enumerate(S.get('cover', ())):   # plain disc or strip a few mm in front of what is there
        fr = 1 if h_ > 0 else -1; h_ = abs(h_); nx, ny = 9, 3; a = np.linspace(0, 2 * math.pi, 29)[:-1]
        if shape == 'disc': Q = np.vstack([[[x, y]]] + [np.c_[x + np.cos(a) * w * k, y + np.sin(a) * w * k] for k in (.55, .9, 1)]); T = [(0, 1 + i, 1 + (i + 1) % 28) for i in range(28)] + [t for r_ in (0, 1) for i in range(28) for t in ((1 + r_ * 28 + i, 29 + r_ * 28 + i, 1 + r_ * 28 + (i + 1) % 28), (1 + r_ * 28 + (i + 1) % 28, 29 + r_ * 28 + i, 29 + r_ * 28 + (i + 1) % 28))]
        else: X, Y = np.meshgrid(np.linspace(x - w / 2, x + w / 2, nx), np.linspace(y - h_ / 2, y + h_ / 2, ny)); Q = np.c_[X.ravel(), Y.ravel()]; T = [t for j in range(ny - 1) for i in range(nx - 1) for t in ((j * nx + i, j * nx + i + 1, j * nx + nx + i), (j * nx + i + 1, j * nx + nx + i + 1, j * nx + nx + i))]
        P0 = np.concatenate([m.P[m.T].mean(1) for m in G.M if m.name[:4] in ('body', 'glas')] + [m.P for m in G.M if m.name[:4] in ('body', 'glas')]); P0 = P0[(P0[:, 2] * fr > 1) & (abs(P0[:, 1] - y) < h_ + .1)]; Z = []
        for q in Q: d = np.hypot(P0[:, 0] - q[0], P0[:, 1] - q[1]); k = d < .03; Z.append((P0[k, 2] * fr).max() if k.any() else np.nan)
        Z = np.array(Z); ok = ~np.isnan(Z); Z = np.where(ok, Z, Z[ok].max() if ok.any() else 2.4)
        if shape == 'disc': Z[:] = Z.max(); Z[-28:] -= .012; Z[0] += .004
        else: X_ = Q[:, 0]; k = np.polyfit(X_, Z, 2); Z = np.polyval(k, X_) + max(0, (Z - np.polyval(k, X_)).max())
        P = np.c_[Q, (Z + .003) * fr]; T = np.array(T); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T[f[:, 2] * fr < 0] = T[f[:, 2] * fr < 0][:, ::-1]; import lamps as L
        G.add('body_cover%d' % n, dict(name='cover', pbrMetallicRoughness=dict(roughnessFactor=.32, metallicFactor=.6)), P, L.normals(P, T), np.tile([[*col, 255]], (len(P), 1)), None, T)
def find(G, S):
    """outlines of the parts: {part: (kind, mask, extra test)}"""
    E = G.j['extras']; W = E['wheels']; zf, zr = W['fl'][2], W['rl'][2]; L = pieces(G); G.L = L; G.later = []; O = {}; bb = E['bb']; Hh = bb[4]; say = []
    # doors
    for sg, sd in ((1, 'L'), (-1, 'R')):
        A = S.get('door' + sd, S.get('door', 'auto')); D = []
        if A == 'auto':
            for c in L:
                x0 = c.lo[0] if sg > 0 else -c.hi[0]
                if c.k == 'body' and x0 > S.get('x0' + sd, .3) and .55 < c.s[2] < S.get('dzmax', 1.62) and c.s[1] > .5 and c.lo[1] < .8 and c.hi[1] > .85 and c.lo[2] > zr - S.get('dq', .12) and c.hi[2] < zf - .1 and c.s[0] < S.get('sx' + sd, .5): D.append(c)
            D.sort(key=lambda c: -c.ar); K = []
            for c in D:   # skins on top of each other belong to the same door
                q = next((k for k in K if min(k[0].hi[2], c.hi[2]) - max(k[0].lo[2], c.lo[2]) > .5 * min(c.s[2], k[0].s[2])), None); q.append(c) if q else K.append([c])
            K = sorted(K, key=lambda k: -k[0].c[2])[:S.get('nd', 2)]
        elif A == 'mirror': K = []; O['F' + sd] = (sg, O['FR' if sd == 'L' else 'FL'][1]) if ('FR' if sd == 'L' else 'FL') in O else G.later.append('F' + sd)
        else: K = [A]
        K = K + [p for p in S.get('door2' + sd, S.get('door2', []))]
        for i, k in enumerate(K):
            M = Mask([2, 1], [zr - .4, .1], [zf + S.get('dmax', .4), Hh + .05]); nm = 'FR'[i] + sd
            if isinstance(k[0], C_):
                for c in k: M.tri(c.m.P, c.m.T[c.m.l == c.i])
                z0, z1 = min(c.lo[2] for c in k), max(c.hi[2] for c in k); gl = [c for c in L if c.glass and c.c[0] * sg > .35 and c.lo[2] > z0 - .16 and c.hi[2] < z1 + .1 and c.s[2] > .25]
                for c in gl: M.tri(c.m.P, c.m.T[c.m.l == c.i])
                if S.get('hull'):
                    from scipy.spatial import ConvexHull
                    for q in (k, gl):
                        if q: p = np.concatenate([c.m.P[c.m.T[c.m.l == c.i]].reshape(-1, 3) for c in q])[:, [2, 1]]; M.poly(p[ConvexHull(p).vertices])
                if gl:
                    g0, g1 = min(c.lo[2] for c in gl), max(c.hi[2] for c in gl)
                    for c in L:
                        if not c.glass and c.k != 'int' and c.c[0] * sg > .35 and c.lo[2] > z0 - .14 and c.hi[2] < z1 + .08 and c.lo[1] > .8 and c.s[2] > .75 * (g1 - g0) and c.s[1] > .25: M.tri(c.m.P, c.m.T[c.m.l == c.i])
                say.append('%s z %.2f..%.2f' % (nm, z0, z1))
            else: M.poly(k); say.append(nm + ' poly')
            M.auto = isinstance(k[0], C_); O[nm] = (sg, M.done(S.get('close', 5), grow=.002))
    for q in G.later: O[q] = (1 if q[1] == 'L' else -1, O[q[0] + ('R' if q[1] == 'L' else 'L')][1])
    O = {a: b for a, b in O.items() if b}
    def flat(nm, ax, A, test, lim, **k):
        if A is None: return
        M = Mask(ax, [bb[ax[0]] - .02, bb[ax[1]] - .02], [bb[ax[0] + 3] + .02, bb[ax[1] + 3] + .02]); q = 0
        if A == 'auto':
            for c in L:
                if test(c): M.tri(c.m.P, c.m.T[c.m.l == c.i]); q += 1; lim(c)
            if not q: say.append('NO ' + nm); return
        elif isinstance(A, str): S2 = SPEC.get(A[1:], {}); H_ = Glb(os.path.join(SRC, 'car_%s.glb' % A[1:])); q = find(H_, S2)[0][nm][1]; M.poly(q.contour(.02)); G.hy = H_.hy
        else:
            for p in (A if isinstance(A[0][0], (tuple, list)) else [A]): M.poly(p)
        M.auto = A == 'auto'; O[nm] = (0, M.done(S.get('hclose', 5) if nm == 'hood' else S.get('close', 5), S.get('hsoft', 0) if nm == 'hood' else 0, grow=.002)); say.append('%s %s' % (nm, q or 'poly'))
    G.hy = [9., -9.]; G.bz = -9.; G.by = [9., -9.]
    def lh(c): G.hy = [min(G.hy[0], c.lo[1]), max(G.hy[1], c.hi[1])]
    def lb(c): G.bz = max(G.bz, c.hi[2])
    fz = S.get('hz', (zf - .75, 9)); flat('hood', [0, 2], S.get('hood', 'auto'), lambda c: c.k == 'body' and c.paint and c.lo[1] > S.get('hy', .58) and c.lo[2] > fz[0] - .0 and c.s[2] > .45 and c.hi[2] > zf + .1 and c.ar > .08 and (c.lo[0] < 0 < c.hi[0] or c.s[0] > .25), lh)
    b = S.get('boot', 'auto'); by = S.get('by', .48)
    t = lambda c: c.k == 'body' and c.paint and c.lo[1] > by and c.hi[2] < zr + S.get('bzm', .05) and c.s[0] > .5 and c.s[1] > .12 and c.ar > .1
    if S.get('boot2') and not S.get('leaf'): flat('boot2', [0, 1], S['boot2'], None, lb)
    if S.get('leaf'):
        for nm, sg in (('boot', 1), ('boot2', -1)): flat(nm, [0, 1], S.get(nm, 'auto'), lambda c: t(c) and c.c[0] * sg > .05, lb)
    else:
        flat('boot', [0, 1], b, t, lb)
    if S.get('bz') is not None: G.bz = S['bz']
    if 'boot' in O and S.get('bglass', 1) and not S.get('sedan'):   # tailgate with its window
        M = O['boot'][1]; z = G.bz
        for c in L:
            if c.glass and c.c[2] < zr + .05 and abs(c.c[0]) < .45 and c.s[0] > .4: M.tri(c.m.P, c.m.T[c.m.l == c.i]); G.bz = max(G.bz, c.hi[2])
        O['boot'] = (0, M.done(S.get('bclose', 9), grow=.002))
    return O, say
def win(ok, w, h):
    """share of the window w x h (cells) round every cell where ok holds"""
    from scipy.ndimage import uniform_filter
    return uniform_filter(ok.astype(float), (w, h), mode='constant')
def fuel(G, k, S, O, SX, zr, bb, sz=0):
    """v185: a filler flap (or charge port) on plain paint behind the doors, over the rear wheel"""
    if S.get('fuel', 1) == 0: return
    ev = k in EV; best = None; sz = sz or (.15 if not ev else .16)
    for sg in ((1, -1) if ev else (-1, 1)):
        A, B_ = (Mask([2, 1], [bb[2], 0], [bb[5], bb[4]]) for _ in (0, 1))
        for m in G.M:
            pre = m.name.split('_')[0]
            if pre not in ('body', 'glass'): continue
            C = m.P[m.T].mean(1); n = np.cross(m.P[m.T[:, 1]] - m.P[m.T[:, 0]], m.P[m.T[:, 2]] - m.P[m.T[:, 0]]); n = np.abs(n[:, 0]) / (np.linalg.norm(n, axis=1) + 1e-12); q = C[:, 0] * sg > SX(C[:, 2], C[:, 1]) - .035; pa = 'paint' in m.mat or m.mat in S.get('skin', ())
            (A if pa else B_).tri(m.P, m.T[q & (n > .8)] if pa else m.T[q])
        a = (np.asarray(A.im).T > 0) & ~(np.asarray(B_.im).T > 0); I, J = np.meshgrid(np.arange(a.shape[0]), np.arange(a.shape[1]), indexing='ij'); z = A.lo[0] + I * R_; y = A.lo[1] + J * R_; q = np.zeros((z.size, 3)); q[:, 2] = z.ravel(); q[:, 1] = y.ravel(); c = int((sz + .035) / R_)
        for nm, (g, F) in O.items():
            if g == sg: a &= (F(q) > .008).reshape(z.shape)
        w = win(a, c, c) > .985; x = SX(z, y); from scipy.ndimage import maximum_filter, minimum_filter; bend = maximum_filter(x, c) - minimum_filter(x, c)
        w &= (z > zr - .8) & (z < zr + .8) & (y > .45) & (y < 1.3) & (x > .86 * G.wid) & (bend < (.05 if sz > .13 else .075))
        if not w.any(): continue
        sc = np.abs(z - (zr + S.get('fz', .02))) * .7 + np.abs(y - S.get('fy', .84)) * 1. + bend * 3 + (0 if best is None else .12) + 99 * ~w; i = np.unravel_index(sc.argmin(), sc.shape)
        if best is None or sc[i] < best[0]: best = (sc[i], sg, z[i], y[i])
    if not best:
        if sz > .13: return fuel(G, k, S, O, SX, zr, bb, .125)
        print('   no place for a filler flap', k); return
    _, sg, z, y = best; M = Mask([2, 1], [z - .3, y - .3], [z + .3, y + .3]); h = sz / 2; b = .03; a = np.linspace(0, math.pi / 2, 7); P = [(z + sx * (h - b) + b * math.cos(t + o), y + sy * (h - b) + b * math.sin(t + o)) for sx, sy, o in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, 1.5 * math.pi)) for t in a]; M.poly(P); M.done(3, .004); M.auto = False; M.st = .018; O['fuel'] = (sg, M)
def glove(G, k, S, O, bb):
    """the glove box lid: the modelled cabins have one, on the others a rectangle is cut into the dashboard in front of the passenger"""
    E = G.j['extras']; e = E.get('eye')
    if not e or S.get('glove', 1) == 0: return
    for c in G.L:
        if c.m.name == 'int_cab' and abs(c.s[0] - .4) < .03 and abs(c.s[1] - .16) < .03 and c.s[2] < .09 and c.c[0] < -.2 and c.c[2] > 0: G.gl = dict(lo=c.lo, hi=c.hi); return
    x0, x1, y0, y1 = -.72, -.14, e[1] - .72, e[1] - .28; A = Mask([0, 1], [x0, y0], [x1, y1]); Z = np.full(tuple(A.n), 9.)
    for m in G.M:
        if m.name.split('_')[0] != 'int': continue
        V = m.P[m.T]; q = (V[:, :, 2].min(1) > e[2] + .28) & (V[:, :, 0].min(1) < x1) & (V[:, :, 0].max(1) > x0) & (V[:, :, 1].max(1) > y0) & (V[:, :, 1].min(1) < y1); V = V[q]
        if not len(V): continue
        n = np.maximum(1, (area(m.P, m.T[q]) / 1.2e-5)).astype(int).clip(1, 20000); i = np.repeat(np.arange(len(V)), n); R = np.random.RandomState(2); u, v = R.rand(2, len(i)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]; p = V[i, 0] + u[:, None] * (V[i, 1] - V[i, 0]) + v[:, None] * (V[i, 2] - V[i, 0]); g = ((p[:, :2] - A.lo) / R_).astype(int); ok = ((g >= 0) & (g < A.n)).all(1); np.minimum.at(Z, tuple(g[ok].T), p[ok, 2])
    from scipy.ndimage import minimum_filter, maximum_filter, median_filter, uniform_filter; Z = median_filter(Z, 5); W, H_ = int(.36 / R_), int(.15 / R_); hit = win(Z < 8, W, H_) > .96; z = np.where(Z < 8, Z, 0); mu = uniform_filter(z, (W, H_)); d1 = np.gradient(uniform_filter(z, 5), axis=1) / R_; rough = np.sqrt(np.maximum(0, uniform_filter(z * z, (W, H_)) - mu * mu)); I, J = np.meshgrid(np.arange(A.n[0]), np.arange(A.n[1]), indexing='ij'); X, Y = A.lo[0] + I * R_, A.lo[1] + J * R_; sc = rough * 14 + np.abs(X + abs(e[0])) * 1.2 + np.abs(Y - (e[1] - .5)) * .6 + 99 * ~hit; i = np.unravel_index(sc.argmin(), sc.shape)
    if sc[i] > 2 or rough[i] > .04 or not (Z[i] < 8): print('   no glove box', k); return
    x, y = X[i], Y[i]; M = Mask([0, 1], [x - .3, y - .2], [x + .3, y + .2]); M.poly([(x + a * .17, y + b * .065) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]); M.done(3, .006); M.auto = False; M.st = .03; C = Z[i[0] - W // 2:i[0] + W // 2, i[1] - H_ // 2:i[1] + H_ // 2]; C = C[C < 8]
    if not len(C): return
    print('   glove box cut at', round(x, 2), round(y, 2), 'z', round(float(np.median(C)), 2), 'rough', round(float(rough[i]), 3))
    zs = lambda P: Z[tuple(((P[:, :2] - A.lo) / R_).astype(int).clip(0, A.n - 1).T)]; G.gl = dict(F=M, z=zs, lo=np.array([x - .17, y - .065, float(np.median(C)) - .01]), hi=np.array([x + .17, y + .065, float(np.median(C)) + .02]))
def mirrors(G, k, S, SX, zf):
    """door mirrors for the models that came without: housing in the car's colour, black foot, glass"""
    import lamps as L; pm = next((m for m in G.M if 'paint' in m.mat and m.name.startswith('body')), None)
    if not pm or 'mir' in S: return
    for sg in (1, -1):
        gl = [c for c in G.L if c.glass and c.c[0] * sg > .35 and c.s[2] > .25 and c.hi[2] < zf + .1 and c.hi[2] > zf - 1.25]
        if any(c.c[0] * sg > 0 and max(abs(c.lo[0]), abs(c.hi[0])) > SX(c.c[2], c.c[1]) + S.get('mo', .07) and .8 < c.c[1] < S.get('mirt', 1.45) and S.get('mz', (zf - 1.15, zf - .25))[0] < c.c[2] < S.get('mz', (zf - 1.15, zf - .25))[1] and c.s.max() < .55 for c in G.L) or not gl: print('   no mirror', k, sg, len(gl)); continue
        g = max(gl, key=lambda c: c.hi[2]); z = g.hi[2] - .20; y = g.lo[1] + .055; x = float(SX(z, y - .05)); print('   mirror added', k, sg, round(z, 2), round(y, 2)); jm = G.j['materials'][pm.pr['material']]; n = 'LR'[sg < 0]
        u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 25), np.linspace(0, 1, 9), indexing='ij'); e = lambda t, p: np.sign(t) * np.abs(t) ** p; R = np.sin(np.pi / 2 * v) ** .7; P = np.stack([sg * (x + .155) + sg * .098 * e(np.cos(u), .7) * R, y + .035 + .062 * e(np.sin(u), .7) * R, z - .035 + .085 * np.cos(np.pi / 2 * v) ** .8], -1).reshape(-1, 3)
        q = lambda i, j: i * 9 + j; T = np.array([t for i in range(24) for j in range(8) for t in ((q(i, j), q(i + 1, j), q(i + 1, j + 1)), (q(i, j), q(i + 1, j + 1), q(i, j + 1)))]); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); w = (f * (P[T].mean(1) - [sg * (x + .155), y + .035, z - .035])).sum(1) < 0; T[w] = T[w][:, ::-1]
        ps = 1 if G.j['meshes'] else 0; C = np.tile([[255] * 4], (len(P), 1)) if 'COLOR_0' in pm.at else None; U = np.zeros((len(P), 2)) if 'TEXCOORD_0' in pm.at else None; G.add('body_mir' + n, jm, P, L.normals(P, T), C, U, T)
        a = np.linspace(0, 2 * np.pi, 21)[:-1]; ring = np.c_[sg * (x + .155) + sg * .096 * e(np.cos(a), .7), y + .035 + .060 * e(np.sin(a), .7), np.full(20, z - .034)]; P = np.vstack([ring * [1, 1, 1], ring.mean(0)[None]]); T = np.array([(i, (i + 1) % 20, 20) for i in range(20)]); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T[f[:, 2] > 0] = T[f[:, 2] > 0][:, ::-1]
        G.add('body_mirg' + n, dict(name='mirrorg', pbrMetallicRoughness=dict(baseColorFactor=[.75, .79, .82, 1], roughnessFactor=.04, metallicFactor=1)), P, np.tile([[0, 0, -1.]], (21, 1)), None, None, T)
        c0 = np.array([sg * (x - .03), y - .035, z + .02]); c1 = np.array([sg * (x + .10), y - .01, z + .005]); d = c1 - c0; V = []; T = []
        for i, (c, h) in enumerate(((c0, (.035, .06)), (c1, (.016, .035)))): V += [c + [0, sy * h[0] / 2, sz * h[1] / 2] for sy, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
        for i in range(4): a_, b_ = i, (i + 1) % 4; T += [(a_, b_, b_ + 4), (a_, b_ + 4, a_ + 4)]
        V = np.array(V); T = np.array(T); V = V[T.ravel()]; T = np.arange(len(V)).reshape(-1, 3); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); w = (f * (V[T].mean(1) - (c0 + c1) / 2)).sum(1) < 0; T[w] = T[w][:, ::-1]; G.add('body_mirf' + n, dict(name='trim', pbrMetallicRoughness=dict(baseColorFactor=[.02, .02, .022, 1], roughnessFactor=.6, metallicFactor=0)), V, L.normals(V, T), None, None, T)
        MR = G.__dict__.setdefault('mir', {}); MR['mF' + n] = [np.array([min(sg * (x + .05), sg * (x + .25)), y - .03, z - .04]), np.array([max(sg * (x + .05), sg * (x + .25)), y + .1, z + .05])]
EV = ('c_tesla', 'c_cyber', 'c_etron', 'il_ev')
def run(k):
    import carfix, carclean
    global SPEC_
    S = SPEC_ = SPEC.get(k, {}); O = None
    for lite in ('', '_l'):
        f = os.path.join(DIR, 'car_%s%s.glb' % (k, lite)); G = Glb(os.path.join(SRC, 'car_%s%s.glb' % (k, lite))); carfix.fix(G, k, lite); E = G.j['extras']; W = E['wheels']; zf, zr = W['fl'][2], W['rl'][2]; bb = E['bb']; G.wid = max(np.percentile(np.abs(m.P[m.P[:, 1] < .8 * max(1, bb[4] / 1.5)][:, 0]), 99.5) for m in G.M if ('paint' in m.mat or m.mat in S.get('skin', ())) and (m.P[:, 1] < .8).any()) + .015 if any(('paint' in m.mat or m.mat in S.get('skin', ())) and (m.P[:, 1] < .8).any() for m in G.M) else E['span'] / 2 - .14; old = E.get('parts'); carclean.clean(G, k, lite, G.wid); lamps(G, k, S, bool(lite)); badges(G, S)
        if not lite: O, say = find(G, S); K = (G.hy, G.bz); SX = skin(G, 0); SY = skin(G, 1, 1); GG = G; G.mir = {}; G.gl = None; mirrors(G, k, S, SX, zf); G.L = pieces(G); fuel(G, k, S, O, SX, zr, bb); glove(G, k, S, O, bb); MR, GL = G.mir, G.gl
        else: G.L = pieces(G); mirrors(G, k, S, SX, zf); G.L = pieces(G)
        G.hy, G.bz = K; thick = S.get('thick', .17)
        n0 = sum(len(m.T) for m in G.M)
        def assign(sel_c, m, code, F, ok, whole=.90, none=.05):
            """sel_c: pieces of this mesh; F field, ok(P) = depth test of triangle centres"""
            for c in sel_c:
                s = (m.l == c.i) & (m.part == 0); 
                if not s.any(): continue
                C = m.P[m.T[s]].mean(1); a = area(m.P, m.T[s]); d = ok(C); q = (F(C) < .012) & d; r = (a * q).sum() / a.sum(); r1 = (a * ((F(C) < -.012) & d)).sum() / a.sum()
                if r >= whole and c.s.max() < 2.6: m.part[s] = code; continue
                if F.auto and c.paint and k[0] == 'c' and not S.get('cutp'): 
                    if r > .55: m.part[s] = code
                    continue
                if k[0] == 'c' and not c.paint and not c.glass and c.m.name != 'int_cab' and r1 < .5 and not (c.sp0 and S.get('tubcut')) and not getattr(c, 'wl', 0): continue
                if r1 < none and c.ar * r1 < .012: continue
                L0 = m.l; s2 = s.copy(); s2[np.where(s)[0][~d | (np.abs(F(C)) > .6)]] = False; 
                if not s2.any(): continue
                m.l = np.where(s2, -7, m.l); o = m.part.copy(); lab = m.l; T0 = len(m.T); m.part[s2] = -7; n = cutmesh(m, s2, F, F.st if hasattr(F, 'st') else .05 if not lite else .09); l2 = np.full(len(m.T), -7); l2[~n] = lab[~s2]; C = m.P[m.T].mean(1); hit = n & (F(C) < 0) & ok(C); m.part[n] = 0; m.part[hit] = code; l2[n] = c.i; m.l = l2
        for m in G.M:
            pre = m.name.split('_')[0]
            if pre in ('wheel', 'steer'): continue
            if m.name.startswith('body_mir') and m.name[8:].strip('gf') in 'LR' and m.name[8:].strip('gf'): m.part[:] = ORDER.index('mF' + m.name[-1]); continue
            P_ = [c for c in G.L if c.m is m]
            for c in P_: c.sp0 = c.lo[0] < -.25 and c.hi[0] > .25
            if GL and pre == 'int':
                if 'F' not in GL:
                    for c in P_:
                        if (np.abs(c.c - (GL['lo'] + GL['hi']) / 2) < .02).all() and (np.abs(c.s - (GL['hi'] - GL['lo'])) < .03).all(): m.part[m.l == c.i] = ORDER.index('box')
                else: assign(P_, m, ORDER.index('box'), GL['F'], lambda C: np.abs(C[:, 2] - GL['z'](C)) < .035, 2, 0)
            for q, lo_, hi_ in S.get('take', ()):
                for c in P_:
                    if (c.lo > np.array(lo_)).all() and (c.hi < np.array(hi_)).all() and pre != 'int': m.part[m.l == c.i] = ORDER.index(q)
            if os.environ.get('WIDE'):
                for c in P_:
                    if c.s[0] > 1.2 and c.c[2] < -1 and c.s[1] > .1: print('wide', m.name, m.mat, c.lo.round(2), c.hi.round(2))
            if S.get('leafz') and pre == 'int':   # one old lining across both doors: each door has its own now
                A = m.P[m.T]; w = (A[:, :, 2].max(1) < -2.55) & (np.ptp(A[:, :, 2], 1) < .25) & (np.ptp(A.reshape(len(A), 9)[:, [0, 3, 6]], 1) + np.ptp(A[:, :, 1], 1) > .05) & (A[:, :, 1].min(1) > .45) & (A[:, :, 1].max(1) < 1.42) & (np.abs(A[:, :, 0]).max(1) < .86) & ('Details_' in m.name); print('  lining', m.name, w.sum()) if w.any() else 0; m.T[w] = m.T[w][:, :1]
            for nm, (sg, F) in O.items():
                code = ORDER.index(nm)
                if S.get('leafz') and nm.startswith('boot'):   # rear doors that are whole pieces of the model (deep window frames, linings): all of them behind z = leafz, side by side; never the cargo
                    for c in P_:
                        e = 1 if nm == 'boot' else -1
                        if S['leafz'][1] not in m.name and c.c[0] * e > .1 and min(c.lo[0] * e, c.hi[0] * e) > -.03 and c.hi[2] < S['leafz'][0] and c.lo[1] > F.lo[1] - .03 and c.s[1] > .1 and np.abs([c.lo[0], c.hi[0]]).max() < .87:
                            m.part[(m.l == c.i) & (m.part == 0)] = code
                            v = np.unique(m.T[m.l == c.i]); z0 = m.P[v, 2].copy(); z1 = np.minimum(z0, S['leafz'][2]); r = m.at['POSITION'][:, 2]; g = np.polyfit(m.P[:, 2], r.astype(float), 1)[0]; m.P[v, 2] = z1; m.at['POSITION'] = m.at['POSITION'].astype(float); m.at['POSITION'][v, 2] += (z1 - z0) * g   # a window lining reaching half a metre into the cargo becomes a frame of normal depth
                if nm == 'fuel':
                    if pre == 'body': assign([c for c in P_ if c.paint and c.c[0] * sg > -.3 and c.lo[2] < F.lo[0] + .3 < c.hi[2]], m, code, F, lambda C: (C[:, 0] * sg > SX(C[:, 2], C[:, 1]) - .03), 2, 0)
                    continue
                if nm == 'hood' and ('lampx' in m.name or m.name.startswith('glass')): continue
                if sg and pre == 'int':   # thick door trims (arm rests, speaker rings) go with the door as whole pieces
                    for c in P_:
                        if not (c.s[1] > .35 and c.s[2] < .15) and c.s[0] < .24 and c.c[0] * sg > .25 and c.c[1] < 1.05 and c.ar > .002 and min(abs(c.lo[0]), abs(c.hi[0])) > SX(c.c[2], c.c[1]) - S.get('trim', .19):
                            C = m.P[m.T[m.l == c.i]].mean(1); a = area(m.P, m.T[m.l == c.i])
                            if (a * (F(C) < 0)).sum() > .88 * a.sum(): m.part[(m.l == c.i) & (m.part == 0)] = code
                if sg:
                    for c in P_: c.sp = c.lo[0] < -.25 and c.hi[0] > .25
                    def okd(C, t): return (C[:, 0] * sg > SX(C[:, 2], C[:, 1]) - t)
                    mir = [c for c in P_ if nm[0] == 'F' and c.c[0] * sg > 0 and max(abs(c.lo[0]), abs(c.hi[0])) > SX(c.c[2], c.c[1]) + S.get('mo', .07) and .8 < c.c[1] < S.get('mirt', 1.45) and S.get('mz', (zf - 1.15, zf - .25))[0] < c.c[2] < S.get('mz', (zf - 1.15, zf - .25))[1] and c.s.max() < .55]
                    if 'mir' in S:
                        x0, y0, y1, z0, z1 = S['mir']; mir = [c for c in P_ if nm[0] == 'F' and c.lo[0] * c.hi[0] > 0 and c.c[0] * sg > 0 and min(abs(c.lo[0]), abs(c.hi[0])) > x0 and c.lo[1] > y0 and c.hi[1] < y1 and c.lo[2] > z0 and c.hi[2] < z1]
                    for c in mir:
                        m.part[(m.l == c.i) & (m.part == 0)] = ORDER.index('m' + nm)
                        if not lite: q = MR.setdefault('m' + nm, [c.lo.copy(), c.hi.copy()]); q[0] = np.minimum(q[0], c.lo); q[1] = np.maximum(q[1], c.hi)
                    seam = 'seam' in m.name
                    top_ = lambda c: pre == 'int' and c.c[1] > .70 * bb[4] and c.lo[1] > .6 * bb[4]; belt_ = lambda c: pre == 'int' and c.s[1] > .35 and (c.s[2] < .15 or (c.s[0] < .05 and c.s[1] > .6 and c.s[2] < .32)); wall = lambda c: c.s[2] > 1.2 and (pre == 'int' or (k[0] == 'c' and pre == 'body' and not c.paint and c.s[1] > .35 and c.s[0] < .4))
                    one = [c for c in P_ if c not in mir and c.c[0] * sg > 0 and not c.sp and not top_(c) and not belt_(c)]
                    for c in one: c.wl = wall(c)
                    assign([c for c in one if wall(c)], m, code, F, lambda C: okd(C, .30) & (C[:, 1] < .74 * bb[4]), 2)
                    assign([c for c in one if not wall(c)], m, code, F, lambda C: okd(C, thick), .82 if pre == 'int' else .90, .45 if pre == 'int' else .05)
                    assign([c for c in P_ if c.sp], m, code, F, lambda C: okd(C, .075 if pre != 'int' and 'paint' in m.mat else S.get('tubcut', .15)) & (pre != 'int' or C[:, 1] < .7 * bb[4]), 2)
                    if c_ := [c for c in P_ if c.glass]:   # the sliding pane: its own part
                        s = (m.part == code)
                        for c in c_:
                            q = s & (m.l == c.i)
                            if q.any(): m.part[q] = ORDER.index('g' + nm)
                elif nm == 'hood': assign(P_, m, code, F, lambda C: (C[:, 1] > SY(C[:, 0], C[:, 2]) - S.get('hd', .09)) & (C[:, 1] > S.get('hy', .58)), .85)
                else:
                    zt = G.bz + .03; dz = S.get('bthick', .13 if pre != 'int' else .10); back = skin(GG, 2, -1) if not hasattr(GG, 'back') else GG.back; GG.back = back
                    assign(P_, m, code, F, lambda C: (C[:, 2] < zt) & (C[:, 2] < -back(C[:, 0], C[:, 1]) + (dz if not S.get('sedan') else .75)) & ((not S.get('sedan')) | (C[:, 1] > SY(C[:, 0], C[:, 2]) - .10) | (C[:, 2] < -back(C[:, 0], C[:, 1]) + .09)), .85)
        for m in G.M:   # kick panels, belts and other things of the cabin that a door outline caught: far behind the door's skin, they stay
            if m.name[:4] not in ('body', 'int_') or 'paint' in m.mat: continue
            for sg, ds in ((1, 'FL RL'), (-1, 'FR RR')):
                for nm in ds.split():
                    if nm not in O or nm in S.get('slide', ()): continue
                    t = np.flatnonzero(m.part == ORDER.index(nm))
                    if not len(t): continue
                    l = carclean.comps(m.P, m.T[t]); lf = carclean.comps(m.P, m.T)[t]; full = np.bincount(carclean.comps(m.P, m.T)); at_ = area(m.P, m.T[t])
                    for i in np.unique(l):
                        if m.name == 'int_cab' and (l == i).sum() < .6 * full[lf[l == i][0]] and at_[l == i].sum() < .25: m.part[t[l == i]] = 0; continue   # a corner cut out of the floor, a seat or the dashboard
                        q = t[l == i]; Q = m.P[np.unique(m.T[q])]; c = Q.mean(0); d = float((SX(Q[:, 2], Q[:, 1]) - Q[:, 0] * sg).min()); e = np.ptp(Q, axis=0)
                        if (d > .14 and e[0] < (.05 if m.name == 'int_cab' else .08)) or (m.name == 'int_cab' and e[1] > .5 and .04 < e[2] < .3 and e[0] < .05): m.part[q] = 0
        LI = next((m for m in G.M if m.name == 'int_cab'), None)
        if LI is not None:   # old boards of the model in front of the modelled door lining: they go
            from scipy.spatial import cKDTree
            for nm in ('FL', 'FR', 'RL', 'RR'):
                if nm not in O or nm in S.get('slide', ()): continue
                code = ORDER.index(nm); V = LI.P[LI.T[LI.part == code]]
                if len(V) < 100: continue
                sg = O[nm][0]; V = np.vstack([V.reshape(-1, 3), V.mean(1), V[:, [0, 1]].mean(1), V[:, [1, 2]].mean(1), V[:, [2, 0]].mean(1)]); tr = cKDTree(V[:, 1:])
                for m in list(G.M):
                    if m.name[:4] != 'body' or 'paint' in m.mat or 'lampx' in m.name: continue
                    t = np.flatnonzero(m.part == code)
                    if not len(t): continue
                    c = m.P[m.T[t]].mean(1); d, i = tr.query(c[:, 1:], k=8); near = d < .07; xl = np.where(near, V[i][:, :, 0] * sg, 9.).min(1); bad = near.any(1) & (c[:, 0] * sg < xl - .004) & (c[:, 1] < 1.02)
                    if bad.any() and bad.sum() < len(m.T): kp = np.ones(len(m.T), bool); kp[t[bad]] = False; m.T = m.T[kp]; m.part = m.part[kp]; m.cut = True
        for nm in ('FL', 'FR', 'RL', 'RR'):   # nothing hangs below the painted door, nothing sticks out at its ends
            if nm not in O or nm in S.get('slide', ()): continue
            code = ORDER.index(nm); B_ = [m.P[np.unique(m.T[m.part == code])] for m in G.M if 'paint' in m.mat and (m.part == code).any()]
            if not B_: continue
            B_ = np.vstack(B_); lo = B_[:, 1].min(); z0, z1 = B_[:, 2].min() - .06, B_[:, 2].max() + .06
            for m in G.M:
                if m.name[:4] not in ('body', 'int_') or 'paint' in m.mat or 'lampx' in m.name: continue
                t = m.part == code
                if not t.any(): continue
                y = m.P[m.T][:, :, 1]
                if (t & (y.min(1) < lo - .03)).any():
                    t2 = t & (y.min(1) < lo) & (y.max(1) > lo)
                    if t2.any(): cutmesh(m, t2, lambda P: P[:, 1] - lo, 9.)
                    c = m.P[m.T].mean(1); m.part[(m.part == code) & (c[:, 1] < lo)] = 0
                c = m.P[m.T].mean(1); m.part[(m.part == code) & ((c[:, 2] < z0) | (c[:, 2] > z1))] = 0
        carclean.gaps(G, k, S, lite); carclean.settle(G, k, lite); carclean.pack(G)
        # sort the index buffers
        R = {}
        for m in G.M:
            if m.name.split('_')[0] in ('wheel', 'steer') or not (m.part > 0).any(): continue
            o = np.argsort(m.part, kind='stable'); m.T = m.T[o]; m.part = m.part[o]; R[m.name] = [[ORDER[p], int(np.searchsorted(m.part, p)) * 3, int((m.part == p).sum()) * 3] for p in np.unique(m.part)]
        E['parts'] = R
        if not lite: HG = hinges(O, SX, SY, GG, S, zf, zr, bb)
        E['hinge'] = HG; kb = G.save(f) // 1024; n1 = sum(len(m.T) for m in G.M)
        t = {}; 
        for a in R.values():
            for p, _, n in a: t[p] = t.get(p, 0) + n // 3
        print(k + lite, say if not lite else '', 'tris %d -> %d' % (n0, n1), kb, 'KB', {p: v for p, v in t.items() if p != 'shell'}, flush=True)
    return O, GG, SX, SY, HG
def hinges(O, SX, SY, G, S, zf, zr, bb):
    R = {}
    for nm, (sg, F) in O.items():
        c = F.contour(.02); lo, hi = c.min(0), c.max(0)
        if nm == 'fuel': y = (lo[1] + hi[1]) / 2; z = hi[0] + .004; R[nm] = [sg * (float(SX(z, y)) + .004), y, z, 0, 1, 0, -sg * 2.0]; continue
        if sg:
            if nm in S.get('slide', ()): R[nm] = [0, 0, 0, 0, 0, 0, round(float(hi[0] - lo[0]) * .92, 3)]; continue   # sliding door: distance instead of an angle
            y = lo[1] + .35; e = c[np.abs(c[:, 1] - y) < .12]; z = e[:, 0].max() - .015; R[nm] = [sg * (float(SX(z, y)) - .03), y, z, 0, 1, 0, -sg * S.get('da', 1.1)]
        elif nm == 'hood':
            if S.get('hfront'): z = hi[1]; R[nm] = [0, float(SY(0, z - .03)) - .04, z, 1, 0, 0, .8]
            else: z = lo[1]; R[nm] = [0, float(SY(0, z + .03)) - .05, z - .02, 1, 0, 0, -S.get('ha', .95)]
        elif S.get('drop') and nm == 'boot': y = lo[1]; R[nm] = [0, y + .01, float(-G.back(0, y + .05)) + .02, 1, 0, 0, -1.5]
        elif nm == 'boot2' and not S.get('leaf'): y = hi[1]; R[nm] = [0, y, float(-G.back(0, y - .03)) + .02, 1, 0, 0, 1.3]
        elif S.get('leaf') or S.get('side'):
            s = 1 if nm == 'boot' else -1; s = S.get('side', s); x = hi[0] if s > 0 else lo[0]; R[nm] = [x, .9, float(-G.back(x * .97, .9)) + .02, 0, 1, 0, s * S.get('ba', 1.75)]
        elif S.get('sedan'): R[nm] = [0, float(SY(0, G.bz - .02)) - .03, G.bz + .03, 1, 0, 0, S.get('ba', 1.15)]
        else: y = hi[1]; R[nm] = [0, y - .01, S.get('bhz', G.bz + .02), 1, 0, 0, S.get('ba', 1.35)]
    for nm, (lo, hi) in G.mir.items():
        sg = 1 if nm[2] == 'L' else -1; x = lo[0] if sg > 0 else hi[0]
        if hi[0] - lo[0] > .09: R[nm] = [x + sg * .035, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2 - .03, 0, 1, 0, sg * 1.15]
    if G.gl: R['box'] = [0, G.gl['lo'][1] + .006, G.gl['lo'][2] + .02, 1, 0, 0, -1.05]
    return {a: [round(float(v), 4) for v in b] for a, b in R.items()}
if os.path.exists(os.path.join(H, 'ilparts.json')):
    for k_, v_ in json.load(open(os.path.join(H, 'ilparts.json'))).items(): SPEC[k_] = dict(v_, **SPEC.get(k_, {}))
if __name__ == '__main__':
    for k in sys.argv[1:] or SPEC: run(k)
