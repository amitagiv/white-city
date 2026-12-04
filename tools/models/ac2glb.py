#!/usr/bin/env python3
"""AC3D (.ac, FlightGear aircraft) -> compact GLB for White City.

usage: ac2glb.py config.json name      (see models.json next to this file)

- merges every object into a few meshes grouped by (part, texture, transparency); material colours are baked into vertex colours
- parts: 'gear' (struts/wheels/doors-open, hidden when the gear is up), 'rotor'/'trotor' (spun by the game), 'glass' (canopy), 'body'
- 'body' is cut into cells along the fuselage so first person can hide just the shell around the eye
- output frame: +z nose, +y up, +x left wing, metres; origin = centre of the main wheels on the ground
- textures are downscaled (2048 main / 1024 others) and stored as JPEG (opaque) or PNG (alpha)
"""
import sys, os, re, json, math, struct, io
import numpy as np
from PIL import Image

def tok(line):
    return re.findall(r'"[^"]*"|\S+', line)

class Obj:
    def __init__(s):
        s.name = ''; s.type = 'group'; s.tex = None; s.texrep = (1, 1); s.texoff = (0, 0); s.loc = np.zeros(3); s.rot = np.eye(3)
        s.crease = 61.0; s.verts = None; s.surfs = []; s.kids = []; s.hidden = False

def parse(path):
    L = open(path, encoding='latin-1').read().split('\n')
    i = 1; mats = []
    def nxt():
        nonlocal i
        while i < len(L) and not L[i].strip(): i += 1
        l = L[i]; i += 1; return l
    def obj():
        nonlocal i
        o = Obj(); o.type = tok(nxt())[1]
        while True:
            t = tok(nxt()); k = t[0]
            if k == 'name': o.name = t[1].strip('"')
            elif k == 'data':
                n = int(t[1]); i += 1 if n >= 0 else 0  # one line of data (good enough for names)
            elif k == 'texture': o.tex = t[1].strip('"')
            elif k == 'texrep': o.texrep = (float(t[1]), float(t[2]))
            elif k == 'texoff': o.texoff = (float(t[1]), float(t[2]))
            elif k == 'rot': o.rot = np.array([float(x) for x in t[1:10]]).reshape(3, 3)
            elif k == 'loc': o.loc = np.array([float(x) for x in t[1:4]])
            elif k == 'crease': o.crease = float(t[1])
            elif k == 'hidden': o.hidden = True
            elif k in ('url', 'subdiv', 'locked', 'folded'): pass
            elif k == 'numvert':
                n = int(t[1]); o.verts = np.array([[float(x) for x in L[i + j].split()[:3]] for j in range(n)]).reshape(-1, 3); i += n
            elif k == 'numsurf':
                n = int(t[1])
                for _ in range(n):
                    fl = int(tok(nxt())[1], 0); t2 = tok(nxt()); mat = 0
                    if t2[0] == 'mat': mat = int(t2[1]); t2 = tok(nxt())
                    nr = int(t2[1]); refs = []
                    for _ in range(nr):
                        r = L[i].split(); i += 1; refs.append((int(r[0]), float(r[1]) if len(r) > 1 else 0., float(r[2]) if len(r) > 2 else 0.))
                    o.surfs.append((fl, mat, refs))
            elif k == 'kids':
                for _ in range(int(t[1])):
                    while i < len(L) and not L[i].strip(): i += 1
                    if i >= len(L) or not L[i].startswith('OBJECT'): break
                    o.kids.append(obj())
                return o
    while i < len(L):
        l = L[i]
        if l.startswith('MATERIAL'):
            t = tok(l); d = {t[j]: t[j + 1:j + 4] for j in range(len(t)) if t[j] in ('rgb', 'amb', 'emis', 'spec')}
            mats.append(dict(name=t[1].strip('"'), rgb=[float(x) for x in d['rgb']], emis=[float(x) for x in d['emis']],
                             spec=[float(x) for x in d['spec']], shi=float(t[t.index('shi') + 1]), trans=float(t[t.index('trans') + 1])))
            i += 1
        elif l.startswith('OBJECT'):
            return mats, obj()
        else: i += 1
    raise ValueError('no objects')

def newell(P):
    n = np.zeros(3)
    for a in range(len(P)):
        b = (a + 1) % len(P); n += np.cross(P[a], P[b])
    return n

def earclip(P):
    """indices of triangles for a simple polygon P (n,3)"""
    n = len(P)
    if n == 3: return [(0, 1, 2)]
    N = newell(P); ln = np.linalg.norm(N)
    if ln < 1e-12 or n == 4: return [(0, a, a + 1) for a in range(1, n - 1)]
    N /= ln; ax = np.argmax(np.abs(N)); u, v = [(1, 2), (2, 0), (0, 1)][ax]
    Q = P[:, [u, v]] * (1 if N[ax] > 0 else -1) * np.array([1, 1]);
    if N[ax] < 0: Q = P[:, [v, u]]
    idx = list(range(n)); out = []; guard = 0
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    while len(idx) > 3 and guard < 10 * n:
        guard += 1; m = len(idx); done = False
        for k in range(m):
            a, b, c = idx[k - 1], idx[k], idx[(k + 1) % m]
            if cross(Q[a], Q[b], Q[c]) <= 1e-14: continue
            ok = True
            for j in idx:
                if j in (a, b, c): continue
                p = Q[j]
                if cross(Q[a], Q[b], p) >= 0 and cross(Q[b], Q[c], p) >= 0 and cross(Q[c], Q[a], p) >= 0: ok = False; break
            if ok: out.append((a, b, c)); idx.pop(k); done = True; break
        if not done: break
    if len(idx) > 3: out += [(idx[0], idx[a], idx[a + 1]) for a in range(1, len(idx) - 1)]
    else: out.append(tuple(idx))
    return out

def flatten(root, mats, base_dir, cfg, xform, out, path=()):
    """walk objects; append triangles to out[key] lists"""
    excl = cfg.get('exclude', []); keep_only = cfg.get('only')
    def walk(o, M, t, names):
        R = M @ o.rot.T if False else M
        # AC: child vertices are in parent space offset by loc (rot is applied to the object's verts)
        t2 = t + M @ o.loc
        M2 = M @ o.rot.T
        nm = o.name; names2 = names + (nm,)
        full = '/'.join(names2)
        if any(re.search(p, nm, re.I) for p in excl): return
        if o.verts is not None and len(o.surfs) and not o.hidden:
            if keep_only is None or any(re.search(p, full, re.I) for p in keep_only):
                emit(o, M2, t2, full)
        for k in o.kids: walk(k, M2, t2, names2)
    def part_of(full):
        for p, rx in cfg.get('parts', {}).items():
            if any(re.search(r, full, re.I) for r in rx): return p
        return 'body'
    def emit(o, M, t, full):
        V = (o.verts @ M.T) + t
        V = V @ xform.T
        part = part_of(full)
        tex = None
        if o.tex:
            tn = cfg.get('retex', {}).get(o.tex, o.tex)
            for d in [base_dir] + [os.path.join(cfg['root'], x) for x in cfg.get('texdirs', [])]:
                p = os.path.normpath(os.path.join(d, tn))
                if os.path.exists(p): tex = p; break
                alt = [p[:-4] + e for e in ('.png', '.jpg', '.rgb', '.dds', '.PNG')]
                hit = [a for a in alt if os.path.exists(a)]
                if hit: tex = hit[0]; break
            if tex is None: print('  missing texture', o.tex, 'for', full)
        if tex:
            for tp, rx in cfg.get('texparts', {}).items():
                if any(re.search(r, os.path.basename(tex), re.I) for r in rx) and part == 'body': part = tp
        cr = math.cos(math.radians(min(o.crease, 89.9)))
        tris = []  # (positions 3x3, uv 3x2, mat, smooth, twosided)
        for fl, mi, refs in o.surfs:
            if len(refs) < 3: continue
            ids = [r[0] for r in refs]
            if max(ids) >= len(V): continue
            if (fl & 0xF) == 4:   # Speed Dreams .acc: triangle strip
                tl = [(j, j + 1, j + 2) if j % 2 == 0 else (j + 1, j, j + 2) for j in range(len(ids) - 2) if len({ids[j], ids[j + 1], ids[j + 2]}) == 3]
            elif fl & 0xF: continue  # lines
            else: tl = earclip(V[ids])
            for a, b, c in tl:
                tris.append((ids[a], ids[b], ids[c], refs[a][1:], refs[b][1:], refs[c][1:], mi, bool(fl & 0x10), bool(fl & 0x20)))
        if not tris: return
        # face normals
        F = np.array([[t_[0], t_[1], t_[2]] for t_ in tris])
        FN = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ar = np.linalg.norm(FN, axis=1); FN = FN / np.maximum(ar, 1e-20)[:, None]
        # vertex -> faces
        vf = [[] for _ in range(len(V))]
        for fi, f in enumerate(F):
            for v in f: vf[v].append(fi)
        for fi, tr in enumerate(tris):
            a, b, c, ua, ub, uc, mi, sm, two = tr
            m = mats[mi] if mi < len(mats) else mats[0]
            trans = m['trans']; glass = trans > 0.05 or part == 'glass'
            key = (part, tex if part != 'glass' or tex else None, 'blend' if glass else 'opaque', 1 if sum(m['emis']) > 1.2 else 0)
            ns = []
            for v in (a, b, c):
                if sm:
                    fs = vf[v]; nn = np.zeros(3)
                    for g in fs:
                        if np.dot(FN[g], FN[fi]) >= cr: nn += FN[g] * ar[g]
                    l = np.linalg.norm(nn); ns.append(nn / l if l > 0 else FN[fi])
                else: ns.append(FN[fi])
            col = m['rgb'] + [1 - trans]
            uvs = [((u * o.texrep[0] + o.texoff[0]), (vv * o.texrep[1] + o.texoff[1])) for (u, vv) in (ua, ub, uc)]
            spec = sum(m['spec']) / 3; rough = max(.18, min(.95, 1 - (m['shi'] / 128) ** .5 * .9 - spec * .2))
            out.setdefault(key, []).append((V[[a, b, c]], ns, uvs, col, two, rough))
    walk(root, np.eye(3), np.zeros(3), ())


def read_glb(path, cfg, X, out, tmpdir):
    """glTF 2.0 binary input (already assembled models): same triangle records as flatten()"""
    import base64
    d = open(path, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + jl]); bin_ = d[20 + jl + 8:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; ct = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5120: np.int8, 5122: np.int16}[a['componentType']]
        nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        st = v.get('byteStride', 0); isz = np.dtype(ct).itemsize * nc
        if st and st != isz:
            raw = np.frombuffer(bin_, np.uint8, a['count'] * st, off).reshape(a['count'], st)[:, :isz].copy()
            arr = raw.view(ct).reshape(a['count'], nc)
        else: arr = np.frombuffer(bin_, ct, a['count'] * nc, off).reshape(a['count'], nc)
        if a.get('normalized'): arr = arr.astype(np.float32) / np.iinfo(ct).max
        return arr.astype(np.float64) if ct == np.float32 else arr
    imgp = {}
    for ii, im in enumerate(J.get('images', [])):
        v = J['bufferViews'][im['bufferView']]; b = bin_[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        p = os.path.join(tmpdir, os.path.basename(path) + '_%d' % ii + ('.png' if 'png' in im.get('mimeType', '') else '.jpg')); open(p, 'wb').write(b); imgp[ii] = p
    excl = cfg.get('exclude', [])
    def part_of(full):
        for p, rx in cfg.get('parts', {}).items():
            if any(re.search(r, full, re.I) for r in rx): return p
        return 'body'
    def mat4(n):
        if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
        T = np.eye(4); t = n.get('translation', [0, 0, 0]); q = n.get('rotation', [0, 0, 0, 1]); s_ = n.get('scale', [1, 1, 1])
        x, y, z, w = q; R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        T[:3, :3] = R * np.array(s_); T[:3, 3] = t; return T
    def walk(ni, M, names):
        n = J['nodes'][ni]; M2 = M @ mat4(n); nm = n.get('name', ''); full = '/'.join(names + (nm,))
        if any(re.search(p, nm, re.I) for p in excl): return
        if 'mesh' in n:
            mesh = J['meshes'][n['mesh']]; full2 = full + '/' + mesh.get('name', '')
            part = part_of(full2)
            for pr in mesh['primitives']:
                if pr.get('mode', 4) != 4: continue
                P = acc(pr['attributes']['POSITION'])[:, :3]; P = (np.c_[P, np.ones(len(P))] @ M2.T)[:, :3] @ X.T
                Nn = acc(pr['attributes']['NORMAL'])[:, :3] if 'NORMAL' in pr['attributes'] else None
                if Nn is not None:
                    Nn = Nn @ np.linalg.inv(M2[:3, :3]) @ X.T; Nn /= np.maximum(np.linalg.norm(Nn, axis=1), 1e-9)[:, None]
                UV = acc(pr['attributes']['TEXCOORD_0'])[:, :2].astype(np.float64) if 'TEXCOORD_0' in pr['attributes'] else np.zeros((len(P), 2))
                CV = acc(pr['attributes']['COLOR_0']) if 'COLOR_0' in pr['attributes'] else None
                I = acc(pr['indices']).reshape(-1) if 'indices' in pr else np.arange(len(P))
                m = J['materials'][pr['material']] if 'material' in pr else {}
                pb = m.get('pbrMetallicRoughness', {}); bc = pb.get('baseColorFactor', [1, 1, 1, 1]); tex = None
                if 'baseColorTexture' in pb: tex = imgp.get(J['textures'][pb['baseColorTexture']['index']]['source'])
                blend = m.get('alphaMode') == 'BLEND' or bc[3] < .95
                emis = 1 if sum(m.get('emissiveFactor', [0, 0, 0])) > 1.2 else 0
                key = (part, tex, 'blend' if blend or part == 'glass' else 'opaque', emis)
                rough = pb.get('roughnessFactor', .5); two = m.get('doubleSided', False)
                for t in range(0, len(I) - 2, 3):
                    a, b, c = I[t], I[t + 1], I[t + 2]; tri = P[[a, b, c]]
                    if Nn is None:
                        fn = np.cross(tri[1] - tri[0], tri[2] - tri[0]); fn /= max(np.linalg.norm(fn), 1e-12); ns = [fn, fn, fn]
                    else: ns = [Nn[a], Nn[b], Nn[c]]
                    col = list(bc)
                    if CV is not None: cc = CV[a]; col = [bc[0] * cc[0], bc[1] * cc[1], bc[2] * cc[2], bc[3] * (cc[3] if len(cc) > 3 else 1)]
                    out.setdefault(key, []).append((tri, ns, [(UV[a][0], 1 - UV[a][1]), (UV[b][0], 1 - UV[b][1]), (UV[c][0], 1 - UV[c][1])], col, two, rough))
        for k in n.get('children', []): walk(k, M2, names + (nm,))
    sc = J['scenes'][J.get('scene', 0)]
    for ni in sc['nodes']: walk(ni, np.eye(4), ())


# ---------------- VDrift cars (.car + .joe meshes, GPL): x right, y forward, z up, metres
def read_joe(p):
    d = open(p, 'rb').read(); mg, ver, nf, nfr = struct.unpack('<4i', d[:16]); o = 16
    F = np.frombuffer(d, np.int16, nf * 9, o).reshape(nf, 9).astype(np.int64); o += nf * 18
    nv, nt, nn = struct.unpack('<3i', d[o:o + 12]); o += 12
    V = np.frombuffer(d, np.float32, nv * 3, o).reshape(nv, 3).astype(np.float64); o += nv * 12
    N = np.frombuffer(d, np.float32, nn * 3, o).reshape(nn, 3).astype(np.float64); o += nn * 12
    T = np.frombuffer(d, np.float32, nt * 2, o).reshape(nt, 2).astype(np.float64)
    return F, V, N, T
def read_carini(p):
    S = {}; cur = None
    for l in open(p, encoding='latin-1'):
        l = l.split('#')[0].strip()
        if not l: continue
        if l.startswith('['): cur = l.strip('[]').strip(); S[cur] = {}; continue
        if '=' in l and cur is not None: k, v = l.split('=', 1); S[cur][k.strip()] = v.strip()
    return S
VDX = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float)   # vdrift (x right, y fwd, z up) -> game (x left, y up, z fwd)
def rotxyz(r):
    ax, ay, az = [math.radians(float(v)) for v in r]
    Rx = np.array([[1, 0, 0], [0, math.cos(ax), -math.sin(ax)], [0, math.sin(ax), math.cos(ax)]])
    Ry = np.array([[math.cos(ay), 0, math.sin(ay)], [0, 1, 0], [-math.sin(ay), 0, math.cos(ay)]])
    Rz = np.array([[math.cos(az), -math.sin(az), 0], [math.sin(az), math.cos(az), 0], [0, 0, 1]])
    return Rz @ Ry @ Rx
def read_vdrift(path, cfg, out, extras):
    d = os.path.dirname(path); S = read_carini(path)
    vec = lambda s: np.array([float(x) for x in s.split(',')])
    def tex_of(sec):
        t = S[sec].get('texture', '').split(',')[0].strip()
        for base in (d, os.path.join(d, '..', '..', 'carparts'), os.path.join(d, '..', '..', 'textures'), os.path.join(d, '..')):
            p = os.path.join(base, t)
            if t and os.path.exists(p): return p
        return None
    def add(meshfile, part, tex, M=np.eye(3), t=np.zeros(3), emis=0, blend=False, rough=.5, scl=None):
        p = os.path.join(d, meshfile)
        if not os.path.exists(p): p = os.path.join(d, '..', '..', 'carparts', meshfile)
        if not os.path.exists(p): print('  no mesh', meshfile); return
        F, V, N, T = read_joe(p)
        if scl is not None: V = V * scl; N = N * np.sign(scl)
        Vg = (V @ M.T + t) @ VDX.T; Ng = N @ M.T @ VDX.T
        key = (part, tex, 'blend' if blend else 'opaque', emis); L = out.setdefault(key, [])
        flip = np.linalg.det(np.diag(scl) if scl is not None else np.eye(3)) < 0
        # VDrift meshes come with either winding: orient each mesh outward (signed volume about its centre > 0),
        # then make the stored normals agree with the winding, so front faces are the outside (no see-through bodies)
        Fa = np.array([f[:3] for f in F if max(f[0], f[1], f[2]) < len(Vg)], int)
        if len(Fa):
            if flip: Fa = Fa[:, [0, 2, 1]]
            cen = Vg.mean(0); A0, B0, C0 = Vg[Fa[:, 0]] - cen, Vg[Fa[:, 1]] - cen, Vg[Fa[:, 2]] - cen
            vol = np.einsum('ij,ij->i', A0, np.cross(B0, C0)).sum()
            if vol < 0: flip = not flip
            Fa2 = Fa[:, [0, 2, 1]] if vol < 0 else Fa
            cr = np.cross(Vg[Fa2[:, 1]] - Vg[Fa2[:, 0]], Vg[Fa2[:, 2]] - Vg[Fa2[:, 0]])
            Fn = np.array([f[3] for f in F if max(f[0], f[1], f[2]) < len(Vg)], int)
            okn = Fn < len(Ng)
            if okn.any() and np.einsum('ij,ij->i', cr[okn], Ng[Fn[okn]]).mean() < 0: Ng = -Ng
        for f in F:
            a, b, c = (f[0], f[2], f[1]) if flip else (f[0], f[1], f[2])
            na, nb, nc = (f[3], f[5], f[4]) if flip else (f[3], f[4], f[5])
            ta, tb, tc = (f[6], f[8], f[7]) if flip else (f[6], f[7], f[8])
            if max(a, b, c) >= len(Vg): continue
            uv = [(T[i][0], T[i][1]) if i < len(T) else (0, 0) for i in (ta, tb, tc)]
            ns = [Ng[i] / max(np.linalg.norm(Ng[i]), 1e-9) if i < len(Ng) else np.array([0, 1., 0]) for i in (na, nb, nc)]
            L.append((Vg[[a, b, c]], ns, [(u, 1 - v) for u, v in uv], [1, 1, 1, .35 if blend else 1], blend, rough))
    skip = set(cfg.get('vskip', []))
    for sec, kv in S.items():
        if 'mesh' not in kv or sec.startswith('wheel') or sec.startswith('driver') or sec in skip: continue   # [driver] = a baked-in dummy driver; the game seats its own
        part = {'body': 'body', 'interior': 'int', 'glass': 'glass', 'steering': 'steer'}.get(sec, 'brake' if sec.startswith('light-brake') else 'rev' if sec.startswith('light-rev') else 'body')
        if part == 'rev': continue
        if part == 'brake':   # an additive glow layer: keep it only when its texture is black except the lamps
            bt = tex_of(sec)
            try:
                I_ = np.asarray(Image.open(bt).convert('RGBA')).astype(float) if bt else None
                A_ = I_[..., :3].max(2) * I_[..., 3] / 255 if I_ is not None else None
                if A_ is None or (A_ < 20).mean() < .85: print('  skip brake layer (not a glow mask)', bt); continue
            except Exception: continue
        M = rotxyz(vec(kv['rotation'])) if 'rotation' in kv else np.eye(3)
        t = vec(kv['position']) if 'position' in kv else np.zeros(3)
        if part == 'steer':
            M = rotxyz(vec(kv['rotation'])) if 'rotation' in kv else np.eye(3)
            extras['steer'] = (VDX @ t).tolist(); t = np.zeros(3)   # steering wheel kept at the origin; the game places and turns it
            extras['steerAxis'] = (VDX @ (M @ np.array([0, 0, 1.]))).tolist()
        scl = vec(kv['scale']) if 'scale' in kv else None
        add(kv['mesh'], part, tex_of(sec), M, t, scl=scl, emis=1 if part == 'brake' else 0, blend=(kv.get('draw') == 'transparent' or part == 'glass'), rough=.35 if part == 'body' else .6)
    # wheels: one wheel mesh normalised to radius 1 around its hub, axle along game x; positions per corner
    W = {}
    for c in ('fl', 'fr', 'rl', 'rr'):
        k = 'wheel.' + c
        if k in S and 'position' in S[k]: W[c] = (VDX @ vec(S[k]['position'])).tolist()
    extras['wheels'] = W
    for sec, kv in S.items():
        if sec.startswith('camera') and kv.get('name') == 'driver' and 'position' in kv: extras['eye'] = (VDX @ vec(kv['position'])).tolist()
    wk = S.get('wheel.fl', {})
    wm = wk.get('mesh') or cfg.get('wheelmesh')
    if wm:
        wp = os.path.join(d, wm)
        if not os.path.exists(wp): wp = os.path.join(d, '..', '..', 'carparts', wm)
        F, V, N, T = read_joe(wp); ctr = (V.min(0) + V.max(0)) / 2; ctr[0] = 0
        r = max(np.abs(V[:, 1] - ctr[1]).max(), np.abs(V[:, 2] - ctr[2]).max())
        tw = (tex_of('wheel.fl') if 'texture' in wk else None)
        key = ('wheel', tw, 'opaque', 0); L = out.setdefault(key, [])
        Vg = ((V - ctr) / r) @ VDX.T; Ng = N @ VDX.T
        for f in F:
            uv = [(T[i][0], 1 - T[i][1]) if i < len(T) else (0, 0) for i in f[6:9]]
            ns = [Ng[i] / max(np.linalg.norm(Ng[i]), 1e-9) if i < len(Ng) else np.array([1., 0, 0]) for i in f[3:6]]
            L.append((Vg[f[:3]], ns, uv, [1, 1, 1, 1], False, .6))
        extras['wheelR'] = 1.0
    try:
        tr = S.get('wheel.fl.tire', {}).get('size')
        if tr: w, ar, rim = [float(x) for x in tr.split(',')]; extras['tireR'] = rim * .0254 / 2 + w / 1000 * ar / 100; extras['rimR'] = rim * .0254 / 2; extras['tireW'] = w / 1000
    except Exception: pass


# ---------------- Speed Dreams / TORCS cars (.acc = AC3D, x forward, y left, z up; car data in <name>.xml; GPL / Free Art License)
def read_sd(path, cfg, out, extras):
    d = os.path.dirname(path); mats, obj = parse(path)
    X = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float)   # .acc vertices are AC3D (x fwd, y up, z right) -> game (x left, y up, z fwd); the XML is sd (x fwd, y left, z up)
    # baked-in driver / co-driver figures are dropped: the game seats its own people
    sub = dict(cfg); sub['exclude'] = cfg.get('exclude', []) + ['^DRIVER', '^HEAD', 'HAND', 'SHADOW', 'HELMET', '^PILOT', '^VISAGE', '^C?DRBODY', '^FACEC?DR']
    sub['parts'] = dict({'steer': ['(^|/)STEER', '(^|/)STWHEEL_', '(^|/)VOLANT', 'INTERIEURWH', 'INTERIERURW'],
                         'glass': ['WINDOW', 'GLASS', 'WINDSCREEN', 'WINDSHIELD', 'VITRE', '(^|/)WI(?!PER)']}, **cfg.get('parts', {}))
    sub['texparts'] = dict({'int': ['-int', 'interior']}, **cfg.get('texparts', {}))
    flatten(obj, mats, d, sub, X, out)
    xp = cfg.get('xml') or os.path.join(d, os.path.basename(d) + '.xml')
    A = {}
    try:
        for sec in ET.parse(xp).getroot().iter('section'):
            for a in sec.findall('attnum'): A[(sec.get('name'), a.get('name'))] = float(a.get('val'))
    except Exception as e: print('  xml', e)
    g = lambda s, n, dv: A.get((s, n), dv)
    fx, rx = g('Front Axle', 'xpos', 1.3), g('Rear Axle', 'xpos', -1.3)
    fy, ry = abs(g('Front Right Wheel', 'ypos', .78)), abs(g('Rear Right Wheel', 'ypos', .78))
    rim = g('Front Right Wheel', 'rim diameter', 17) * .0254 / 2; tw = g('Front Right Wheel', 'tire width', 225) / 1000
    tr = rim + tw * g('Front Right Wheel', 'tire height-width ratio', .45); rh = g('Front Right Wheel', 'ride height', 120) / 1000
    allP = np.concatenate([np.array([t[0] for t in L]).reshape(-1, 3) for k, L in out.items() if k[0] == 'body'])
    gy = cfg.get('ground', allP[:, 1].min() - rh * cfg.get('rhk', 1.0)); wy = gy + tr
    extras['wheels'] = {'fl': [fy, wy, fx], 'fr': [-fy, wy, fx], 'rl': [ry, wy, rx], 'rr': [-ry, wy, rx]}
    extras['tireR'] = tr; extras['rimR'] = rim; extras['tireW'] = tw
    if ('Driver', 'xpos') in A: extras['eye'] = [g('Driver', 'ypos', .35), g('Driver', 'zpos', .9) + cfg.get('eyeup', .0), g('Driver', 'xpos', 0)]
    st = [k for k in out if k[0] == 'steer']
    if st:
        P = np.concatenate([np.array([t[0] for t in out[k]]).reshape(-1, 3) for k in st]); c = (P.min(0) + P.max(0)) / 2
        w, v = np.linalg.eigh(np.cov((P - P.mean(0)).T)); ax = v[:, 0]
        if ax[2] > 0: ax = -ax
        extras['steer'] = c.tolist(); extras['steerAxis'] = ax.tolist()


# ---------------- FlightGear model XML: collect sub-models (cockpit, panel, instruments) with their offsets
import xml.etree.ElementTree as ET
def fg_collect(root, xmlrel, inc, exc, base_off=(0, 0, 0), depth=0, out=None, aircraft_dirs=None):
    out = [] if out is None else out
    p = os.path.join(root, xmlrel)
    if depth > 6 or not os.path.exists(p): return out
    try: T = ET.parse(p).getroot()
    except Exception as e: print('  xml', p, e); return out
    here = os.path.dirname(p)
    def resolve(path):
        path = path.strip()
        if path.startswith('Aircraft/'):
            parts = path.split('/', 2)
            for a in (aircraft_dirs or []):
                q = os.path.join(a, parts[2]) if len(parts) > 2 else None
                if q and os.path.exists(q): return q
            return None
        q = os.path.join(here, path)
        return q if os.path.exists(q) else None
    top = T.find('path')
    if top is not None and top.text and top.text.strip().endswith('.ac') and depth > 0:
        q = resolve(top.text)
        if q: out.append((q, base_off))
    for m in T.iter('model'):
        pe = m.find('path')
        if pe is None or not pe.text: continue
        o = m.find('offsets'); off = list(base_off)
        if o is not None:
            for i, k in enumerate(('x-m', 'y-m', 'z-m')):
                e = o.find(k)
                if e is not None and e.text: off[i] += float(e.text)
        q = resolve(pe.text); name = pe.text
        if not q: continue
        if any(re.search(x, name, re.I) for x in exc): continue
        if q.endswith('.xml'):
            if any(re.search(x, name, re.I) for x in inc) or depth > 0:
                fg_collect(os.path.dirname(q), os.path.basename(q), inc, exc, tuple(off), depth + 1, out, aircraft_dirs)
        elif q.endswith('.ac') and (depth > 0 or any(re.search(x, name, re.I) for x in inc)):
            out.append((q, tuple(off)))
    return out

def load_tex(p, maxs):
    try:
        im = Image.open(p); im.load()
    except Exception as e:
        print('  cannot read', p, e); return None, False
    im = im.convert('RGBA'); a = np.asarray(im)[:, :, 3]
    alpha = a.min() < 250
    s = max(im.size)
    if s > maxs:
        f = maxs / s; im = im.resize((max(1, int(im.size[0] * f)), max(1, int(im.size[1] * f))), Image.LANCZOS)
    # power of two (three r128 + mipmaps + repeat)
    w = 1 << int(round(math.log2(im.size[0]))); h = 1 << int(round(math.log2(im.size[1])))
    if (w, h) != im.size: im = im.resize((min(w, maxs), min(h, maxs)), Image.LANCZOS)
    b = io.BytesIO()
    if alpha: im.save(b, 'PNG', optimize=True); mime = 'image/png'
    else: im.convert('RGB').save(b, 'JPEG', quality=88, optimize=True); mime = 'image/jpeg'
    return (b.getvalue(), mime), alpha

QS = 1024.0
VEXTRA = {}
def build(cfg, name):
    VEXTRA.clear()
    root = cfg['root']; src = ([cfg['ac']] if cfg.get('ac') else []) + cfg.get('extra', [])
    if cfg.get('fgxml'):
        L = fg_collect(root, cfg['fgxml'], cfg.get('fginc', []), cfg.get('fgexc', []), aircraft_dirs=[root, os.path.dirname(root)])
        print('  fgxml', len(L), 'sub-models')
        for q, off in L: src.append({'ac': os.path.relpath(q, root), 'off': list(off), 'only': None})
    # AC (x aft, y up, z left) -> out (x left, y up, z nose)
    X = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float)
    if cfg.get('axes') == 'nose-x': X = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float)
    if cfg.get('axes') == 'glb': X = np.eye(3)
    if 'roty' in cfg:
        a = math.radians(cfg['roty']); X = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]) @ X
    out = {}
    for s in src:
        if isinstance(s, str): s = {'ac': s}
        p = os.path.join(root, s['ac']); print(' parse', p)
        sub = dict(cfg); sub['exclude'] = cfg.get('exclude', []) + s.get('exclude', [])
        if 'only' in s: sub['only'] = s['only']
        tmp = {}
        if p.endswith('.car'):
            read_vdrift(p, sub, tmp, VEXTRA); X = np.eye(3)
        elif p.endswith('.acc'):
            read_sd(p, sub, tmp, VEXTRA); X = np.eye(3)
        elif p.endswith('.glb'):
            td = '/tmp/claude-0/glbtex'; os.makedirs(td, exist_ok=True); read_glb(p, sub, X, tmp, td)
        else:
            mats, obj = parse(p)
            flatten(obj, mats, os.path.dirname(p), sub, X, tmp)
        off = np.array(s.get('off', [0, 0, 0]), float)  # FG offsets: x aft, y right, z up (metres)
        offo = np.array([-off[1], off[2], -off[0]])
        for k, L in tmp.items():
            for tr in L: out.setdefault(k, []).append((tr[0] + offo,) + tr[1:])
    # all positions -> bbox, scale to real length, ground under main wheels
    allP = np.concatenate([np.array([t[0] for t in L]).reshape(-1, 3) for L in out.values()])
    lo, hi = allP.min(0), allP.max(0)
    L0 = hi[2] - lo[2]; sc = cfg.get('length', L0) / L0 if cfg.get('length') else 1.0
    if 'wingspan' in cfg and 'length' not in cfg: sc = cfg['wingspan'] / (hi[0] - lo[0])
    cx = (lo[0] + hi[0]) / 2
    # ground: lowest point of the gear part if any (wheels), else the model bottom
    gp = [t[0] for t in out.get(('gear',) and (), [])]
    gearP = np.concatenate([np.array([t[0] for t in L]).reshape(-1, 3) for k, L in out.items() if k[0] == 'gear'] or [allP])
    gy = gearP[:, 1].min()
    mz = cfg.get('mainz')  # z of main wheels in source units after axis swap, if known; else centre of the low gear points behind the middle
    if mz is None:
        low = gearP[gearP[:, 1] < gy + (hi[1] - lo[1]) * .08]
        mid = (lo[2] + hi[2]) / 2
        back = low[low[:, 2] < mid + (hi[2] - lo[2]) * .1]
        mz = back[:, 2].mean() if len(back) else mid
    org = np.array([cx, gy, mz])
    if cfg.get('frame'):   # use the exterior model's frame so the cockpit lines up with it
        fd = open(os.path.join(cfg['_out'], cfg['frame'] + '.glb'), 'rb').read(); fj = json.loads(fd[20:20 + struct.unpack('<I', fd[12:16])[0]])
        org = np.array(fj['extras']['org']); sc = fj['extras']['sc']
    if VEXTRA.get('wheels'):
        W = np.array(list(VEXTRA['wheels'].values())); tr = VEXTRA.get('tireR', .31)
        org = np.array([0., W[:, 1].mean() - tr, (W[:, 2].max() + W[:, 2].min()) / 2]); sc = 1.0
        VEXTRA['wheels'] = {k: (np.array(v) - org).tolist() for k, v in VEXTRA['wheels'].items()}
        if 'steer' in VEXTRA: VEXTRA['steer'] = (np.array(VEXTRA['steer']) - org).tolist()
        if 'eye' in VEXTRA: VEXTRA['eye'] = (np.array(VEXTRA['eye']) - org).tolist()
    print(' bbox', lo, hi, 'len', L0, 'scale', sc, 'origin', org)
    mabs = float(max(np.abs((lo - org) * sc).max(), np.abs((hi - org) * sc).max()))
    qs = QS if mabs < 31.5 else float(math.floor(32000 / mabs))   # int16 positions: big airliners need a coarser step (still ~2 mm)
    _bp = np.concatenate([np.array([t[0] for t in L]).reshape(-1, 3) for k, L in out.items() if k[0] not in ('wheel', 'steer')] or [allP]); blo_hi = (_bp.min(0), _bp.max(0))
    # pack
    texcache = {}; images = []; textures = []; materials = []; meshes = []; nodes = []; accessors = []; views = []; blob = bytearray()
    def add_view(data, target=None):
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(data); v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(data)}
        if target: v['target'] = target
        views.append(v); return len(views) - 1
    def add_acc(arr, typ, comp, target=None, norm=False, minmax=False):
        vi = add_view(arr.tobytes(), target); a = {'bufferView': vi, 'componentType': comp, 'count': len(arr), 'type': typ}
        if norm: a['normalized'] = True
        if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accessors.append(a); return len(accessors) - 1
    def tex_index(p, maxs):
        if p in texcache: return texcache[p]
        r, alpha = load_tex(p, maxs)
        if r is None: texcache[p] = (None, False); return texcache[p]
        vi = add_view(r[0]); images.append({'bufferView': vi, 'mimeType': r[1]}); textures.append({'source': len(images) - 1, 'sampler': 0})
        texcache[p] = (len(textures) - 1, alpha); return texcache[p]
    main_tex = cfg.get('maintex', [])
    ncell = cfg.get('cells', 5)
    zlo, zhi = (lo[2] - org[2]) * sc, (hi[2] - org[2]) * sc
    tot = 0
    for key in sorted(out.keys(), key=lambda k: (k[0], str(k[1]), k[2], k[3])):
        part, tex, mode, emis = key; L = out[key]
        ti, alpha = (None, False)
        if tex: ti, alpha = tex_index(tex, 2048 if any(m in tex for m in main_tex) else 1024)
        mat = {'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': cfg.get('metal', .25), 'roughnessFactor': float(np.mean([t[5] for t in L]))}, 'name': '%s|%s' % (part, os.path.basename(tex or 'none'))}
        if ti is not None: mat['pbrMetallicRoughness']['baseColorTexture'] = {'index': ti}
        two = any(t[4] for t in L) or mode == 'blend' or alpha
        if two: mat['doubleSided'] = True
        if mode == 'blend': mat['alphaMode'] = 'BLEND'
        elif alpha and cfg.get('paintmask') and part == 'body': mat['name'] += '|paint'   # VDrift: alpha = where the car paint shows
        elif alpha: mat['alphaMode'] = 'MASK'; mat['alphaCutoff'] = .4
        if emis: mat['emissiveFactor'] = [1, 1, 1]
        if emis and ti is not None: mat['emissiveTexture'] = {'index': ti}
        materials.append(mat); mi = len(materials) - 1
        # split body into cells along z and centre/side
        groups = {}
        for t in L:
            if part == 'body':
                c = (t[0].mean(0) - org) * sc
                zc = min(ncell - 1, max(0, int((c[2] - zlo) / (zhi - zlo + 1e-9) * ncell))); sx = 0 if abs(c[0]) < cfg.get('cw', 1.0) else (1 if c[0] > 0 else 2)
                g = (zc, sx)
            else: g = (0, 0)
            groups.setdefault(g, []).append(t)
        for g, T in groups.items():
            n = len(T) * 3; tot += len(T)
            P = np.array([t[0] for t in T], np.float64).reshape(-1, 3); P = ((P - org) * sc).astype(np.float32)
            N = np.array([t[1] for t in T], np.float32).reshape(-1, 3)
            UV = np.array([t[2] for t in T], np.float32).reshape(-1, 2); UV[:, 1] = 1 - UV[:, 1]
            C = np.clip(np.array([[t[3]] * 3 for t in T], np.float32).reshape(-1, 4), 0, 1)
            C8 = (C * 255 + .5).astype(np.uint8)
            # weld identical vertices
            rec = np.concatenate([P.view(np.uint32), N.view(np.uint32), UV.view(np.uint32), C8.astype(np.uint32)], 1)
            u, inv = np.unique(rec, axis=0, return_inverse=True)
            inv = inv.reshape(-1)
            Pu = u[:, 0:3].copy().view(np.float32); Nu = u[:, 3:6].copy().view(np.float32); UVu = u[:, 6:8].copy().view(np.float32); Cu = u[:, 8:12].astype(np.uint8)
            Nq = np.clip(np.round(Nu * 127), -127, 127).astype(np.int8)
            Nq4 = np.zeros((len(Nq), 4), np.int8); Nq4[:, :3] = Nq  # 4-byte alignment
            # KHR_mesh_quantization: int16 positions (1/1024 m, node scale undoes it), int8 normals, both padded to 4-byte strides
            Pq = np.zeros((len(Pu), 4), np.int16); Pq[:, :3] = np.clip(np.round(Pu * qs), -32767, 32767)
            Nq = np.zeros((len(Nu), 4), np.int8); Nq[:, :3] = np.clip(np.round(Nu * 127), -127, 127)
            vp = add_view(Pq.tobytes(), 34962); views[vp]['byteStride'] = 8
            accessors.append({'bufferView': vp, 'componentType': 5122, 'count': len(Pq), 'type': 'VEC3', 'min': Pq[:, :3].min(0).tolist(), 'max': Pq[:, :3].max(0).tolist()})
            pa = len(accessors) - 1
            vn = add_view(Nq.tobytes(), 34962); views[vn]['byteStride'] = 4
            accessors.append({'bufferView': vn, 'componentType': 5120, 'count': len(Nq), 'type': 'VEC3', 'normalized': True}); na = len(accessors) - 1
            attrs = {'POSITION': pa, 'NORMAL': na, 'COLOR_0': add_acc(Cu, 'VEC4', 5121, 34962, norm=True)}
            if ti is not None: attrs['TEXCOORD_0'] = add_acc(UVu, 'VEC2', 5126, 34962)
            idx = inv.astype(np.uint16 if len(u) < 65535 else np.uint32)
            ia = add_acc(idx, 'SCALAR', 5123 if idx.dtype == np.uint16 else 5125, 34963)
            meshes.append({'primitives': [{'attributes': attrs, 'indices': ia, 'material': mi}]})
            nodes.append({'mesh': len(meshes) - 1, 'scale': [1 / qs] * 3, 'name': '%s_%d_%d_%d' % (part, mi, g[0], g[1])})
    gl = {'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'asset': {'version': '2.0', 'generator': 'white-city ac2glb', 'copyright': cfg.get('credit', '')},
          'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes, 'materials': materials,
          'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}],
          'extras': dict({'org': [float(v) for v in org], 'sc': float(sc), 'len': float((hi[2] - lo[2]) * sc), 'span': float((hi[0] - lo[0]) * sc), 'hgt': float((blo_hi[1][1] - blo_hi[0][1]) * sc), 'bb': [float(v) for v in ((blo_hi[0] - org) * sc).tolist() + ((blo_hi[1] - org) * sc).tolist()], 'credit': cfg.get('credit', '')}, **VEXTRA)}
    if images: gl['images'] = images; gl['textures'] = textures
    js = json.dumps(gl, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    while len(blob) % 4: blob.append(0)
    glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
    return glb, tot

if __name__ == '__main__':
    C = json.load(open(sys.argv[1]))
    names = sys.argv[2:] or list(C['models'].keys())
    outdir = C.get('out', '.')
    for nm in names:
        cfg = C['models'][nm]; cfg['_out'] = outdir; print('==', nm)
        glb, tot = build(cfg, nm)
        open(os.path.join(outdir, nm + '.glb'), 'wb').write(glb)
        print('  wrote', nm, '%.2f MB' % (len(glb) / 1e6), tot, 'tris')
