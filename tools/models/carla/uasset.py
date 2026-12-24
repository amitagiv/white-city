# Reads UE4 editor packages (.uasset, UE 4.2x) far enough for car models: tables, skeletal mesh LOD0 (soft vertices), source textures.
import struct, numpy as np, zlib
class Pkg:
    def __init__(s, path):
        s.d = d = open(path, 'rb').read(); s.o = 0
        tag, leg, ue3, s.ver, lic, nc = s.u('<Iiiiii'); assert tag == 0x9E2A83C1
        s.cv = {}
        for _ in range(nc): g = d[s.o:s.o + 16].hex(); s.o += 16; s.cv[g] = s.i()
        s.hdr = s.i(); s.str(); s.flags = s.i(); nn, no = s.u('<ii')
        if s.ver >= 516: s.str()
        s.u('<ii'); en, eo, im, io = s.u('<iiii')
        s.o = no; s.names = []
        for _ in range(nn): s.names.append(s.str()); s.o += 4
        s.o = io; s.imp = []; isz = 36 if s.ver >= 520 else 28
        for k in range(im): s.o = io + k * isz; cp, cn = s.nm(), s.nm(); out = s.i(); s.imp.append((cn, s.nm(), out))
        s.o = eo; s.exp = []
        for k in range(en):
            p = s.o; ci, si, ti, oi = s.u('<iiii'); n = s.nm(); fl = s.i(); sz, of = s.u('<qq'); s.exp.append(dict(cls=s.ref(ci), name=n, size=sz, off=of)); s.o = p + (104 if s.ver >= 507 else 100)
    def u(s, f): r = struct.unpack_from(f, s.d, s.o); s.o += struct.calcsize(f); return r
    def i(s): return s.u('<i')[0]
    def str(s):
        n = s.i()
        if n == 0: return ''
        if n < 0: r = s.d[s.o:s.o - 2 * n - 2].decode('utf-16le'); s.o -= 2 * n; return r
        r = s.d[s.o:s.o + n - 1].decode('latin1'); s.o += n; return r
    def nm(s):
        a, b = s.u('<ii'); return s.names[a] + ('_%d' % (b - 1) if b else '') if 0 <= a < len(s.names) else '?%d' % a
    def ref(s, i): return s.imp[-i - 1][1] if i < 0 else s.exp[i - 1]['name'] if i > 0 and i <= len(s.exp) and hasattr(s, 'exp') else None
    def props(s, off):
        """tagged properties -> {name: (type, offset, size, extra)}; leaves s.o after them"""
        s.o = off; P = {}
        while True:
            n = s.nm()
            if n == 'None': break
            t = s.nm(); sz, ix = s.u('<ii'); ex = None
            if t == 'StructProperty': ex = s.nm(); s.o += 16
            elif t == 'BoolProperty': ex = s.d[s.o]; s.o += 1
            elif t in ('ByteProperty', 'EnumProperty', 'ArrayProperty', 'SetProperty'): ex = s.nm()
            elif t == 'MapProperty': ex = (s.nm(), s.nm())
            if s.d[s.o]: s.o += 17
            else: s.o += 1
            P.setdefault(n, (t, s.o, sz, ex)); s.o += sz
        return P
def skel(path):
    p = Pkg(path); e = [x for x in p.exp if x['cls'] == 'SkeletalMesh'][0]; P = p.props(e['off'])
    if p.i(): p.o += 16        # object guid
    p.o += 2 + 28; n = p.i(); mats = []
    for _ in range(n): r = p.i(); sl = p.nm(); f = p.i(); im = p.nm() if f else ''; p.o += 24; mats.append((p.ref(r), sl))
    bones = []
    for _ in range(p.i()): bn = p.nm(); pa = p.i(); p.str(); bones.append([bn, pa])
    for k in range(p.i()): bones[k].append(p.u('<10f'))
    p.start = p.o
    return p, e, mats, bones
VT = np.dtype([('p', '<f4', 3), ('tx', '<f4', 3), ('ty', '<f4', 3), ('n', '<f4', 4), ('uv', '<f4', (4, 2)), ('c', 'u1', 4), ('b', '<u2', 12), ('w', 'u1', 12)])
def lod0(path):
    """-> list of (material, slot, P (m, game frame), N, UV, bone index per vertex, triangles), bones"""
    p, e, mats, bones = skel(path); n = p.i(); p.o += 12 * n; p.o += 2; p.i(); p.o += 2; ns = p.i(); S = []
    for _ in range(ns):
        p.o += 2; m = p.u('<H')[0]; b, nt = p.u('<ii'); p.o += 13; n = p.i(); v = np.frombuffer(p.d, VT, n, p.o); p.o += n * VT.itemsize + 4
        k = p.i(); bm = np.frombuffer(p.d, '<u2', k, p.o); p.o += 2 * k; nv = p.i(); p.i(); k = p.i(); assert k == 0, 'cloth'; p.o += 22
        for _ in range(p.i()): p.i(); k = p.i(); p.o += 4 * k
        p.o += 16; S.append([m, b, nt, v, bm]); assert nv == n, (nv, n)
    p.o = p.d.index(struct.pack('<i', 3 * sum(a[2] for a in S)), p.o)   # skip the per-section user settings
    ni = p.i(); I = np.frombuffer(p.d, '<u4', ni, p.o).astype(np.int64); out = []; base = 0
    for m, b, nt, v, bm in S:
        t = I[b:b + 3 * nt].reshape(-1, 3) - base; assert t.min() >= 0 and t.max() < len(v), (t.min(), t.max(), len(v)); base += len(v)
        # Unreal: x forward, y right, z up, cm -> game: +z nose, +y up, +x left
        g = lambda a: np.c_[-a[:, 1], a[:, 2], a[:, 0]].astype(float); bi = bm[v['b'][np.arange(len(v)), v['w'].argmax(1)]]
        P = g(v['p']) / 100; N = g(v['n'][:, :3]); u = v['uv'].astype(float); q = t[:, [1, 2, 0]]   # a few stray triangles in the files join unrelated pieces: drop them
        L = np.linalg.norm(P[t] - P[q], axis=2).max(1); U = np.linalg.norm(u[t, 0] - u[q, 0], axis=2).max(1); n = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; dn = np.einsum('ijk,ik->ij', N[t], n).min(1)
        bad = (bi[t].min(1) != bi[t].max(1)) | (L > .2) & (U > .1) & (dn < .25) | (L > .5) & (U > .3) & (dn < .7)
        if nt < 100: bad[:] = False
        out.append((*mats[m], P, N, u, bi, t[~bad]))
    return out, [(x[0], x[1], x[2]) for x in bones]
MAGIC = b'\xc1\x83*\x9e\0\0\0\0'
def unz(d, o):
    q = struct.unpack_from('<4q', d, o); n = -(-q[3] // q[1]); t = [struct.unpack_from('<2q', d, o + 32 + 16 * i) for i in range(n)]; o += 32 + 16 * n; r = []
    for c, u in t: r.append(zlib.decompress(d[o:o + c])); o += c
    return b''.join(r)
def static(path):
    """static mesh source (MeshDescription) -> list of (slot, slot, P, N, UV, None, triangles)"""
    d = open(path, 'rb').read(); r = unz(d, d.index(MAGIC)); o = 0
    def I(n): nonlocal o; a = np.frombuffer(r, '<i4', n, o); o += 4 * n; return a
    def bits(): nonlocal o; n = int(I(1)[0]); b = I((n + 31) // 32); return n
    nv = bits(); ni = bits(); vi = I(ni); ne = bits(); I(2 * ne); np_ = bits(); pg = I(2 * np_)[1::2]
    def attr(name, dt, c, n):
        k = r.index(name.encode() + b'\0')
        while True:
            k += 1; a, ch, e, m = struct.unpack_from('<4i', r, k)
            if a == n and m == n and e == 4 * c and 0 < ch < 9: k += 16; break
        return np.frombuffer(r, dt, n * c, k).reshape(n, c).astype(float)
    P = attr('Position ' if b'Position \0' in r else 'Position', '<f4', 3, nv); N = attr('Normal', '<f4', 3, ni); UV = attr('TextureCoordinate', '<f4', 2, ni)
    k = r.index(b'ImportedMaterialSlotName\0') + 25; k += 4; n = struct.unpack_from('<3i', r, k); k += 12; slots = []; k += 4 if False else 0
    ng = n[0]; k -= 0
    for _ in range(ng): L = struct.unpack_from('<i', r, k)[0]; slots.append(r[k + 4:k + 3 + L].decode('latin1')); k += 4 + L
    assert ni == 3 * np_, (ni, np_); T = np.arange(ni).reshape(-1, 3); g = lambda a: np.c_[-a[:, 1], a[:, 2], a[:, 0]]
    W = g(P[vi]) / 100; out = []
    for q in range(ng):
        t = T[pg == q]
        if len(t): u = t.reshape(-1); out.append((slots[q], slots[q], W[u], g(N)[u], UV[u], None, np.arange(len(u)).reshape(-1, 3)))
    return out
def tex(path, size=None):
    """source picture of a Texture2D -> PIL image"""
    import io; from PIL import Image
    d = open(path, 'rb').read(); r = unz(d, d.rindex(MAGIC + b'\0\0\2\0'[:0], 0, len(d)) if 0 else d.index(MAGIC))
    if r[:4] == b'\x89PNG': im = Image.open(io.BytesIO(r)); im = Image.merge('RGB', im.convert('RGB').split()[::-1]) if im.mode in ('RGB', 'RGBA') else im   # the engine stores blue first
    else:
        n = int(round((len(r) / 4 * .75) ** .5)); n = next((q for q in (256, 512, 1024, 2048, 4096) if len(r) in (q * q * 4, (4 ** 13 - 0) and sum(4 * (q >> k) ** 2 for k in range(14) if q >> k))), n); im = Image.frombuffer('RGBA', (n, n), r[:n * n * 4], 'raw', 'BGRA', 0, 1)
    im = im.convert('RGB'); return im.resize((size, size), Image.LANCZOS) if size else im
if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        try:
            S, B = lod0(f); a = np.vstack([x[2] for x in S]); print(f.split('/')[-1], 'tris', sum(len(x[6]) for x in S), 'size', np.round(a.min(0), 2), np.round(a.max(0), 2)); print('  bones', [b[0] for b in B])
            for x in S: print('  ', x[1], x[0], len(x[6]), 'bones', np.unique(x[5]), np.round(x[2].min(0), 2), np.round(x[2].max(0), 2))
        except Exception as q: P = Pkg(f); print(f, 'ERR', repr(q), [(x['cls'], x['size']) for x in P.exp])
