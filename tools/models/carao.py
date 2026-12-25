# v178: contact shading of the street cars.  python3 tools/models/carao.py www/models/car_c_*.glb www/models/car_il_*.glb   (the last step: after carlod.mjs; running it again replaces the old one)
# For every point of the body, the wheels and the lamps: how much of the sky it can NOT see (0 open .. 255 closed in), measured by looking at the car from 160 directions with
# a depth picture (road underneath, wheels in place, glass is see-through). One byte a point, attribute _AO, read by realcars.js: dark sills, wheel arches, grille slots, gaps.
import sys, os, json, struct, math; import numpy as np
from numba import njit
NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4); CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
@njit(cache=True)
def zbuf(A, T, n, Z):
    for t in range(len(T)):
        a, b, c = T[t]; x0, y0, z0 = A[a]; x1, y1, z1 = A[b]; x2, y2, z2 = A[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        X0 = max(0, int(math.floor(min(x0, x1, x2)))); X1 = min(n - 1, int(math.ceil(max(x0, x1, x2)))); Y0 = max(0, int(math.floor(min(y0, y1, y2)))); Y1 = min(n - 1, int(math.ceil(max(y0, y1, y2))))
        for y in range(Y0, Y1 + 1):
            for x in range(X0, X1 + 1):
                u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / d; v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / d
                if u >= -.02 and v >= -.02 and u + v <= 1.02:
                    z = z0 + u * (z1 - z0) + v * (z2 - z0)
                    if z > Z[y, x]: Z[y, x] = z
def occl(P, N, AP, AT, nd=160, n=620, bias=.012, ground=0.):
    """share of the hemisphere round each point that is closed, weighted by the angle to its normal; the road gives back a quarter"""
    k = np.arange(nd) + .5; y = 1 - k / nd * 1.12; r = np.sqrt(np.maximum(0, 1 - y * y)); a = np.pi * (1 + 5 ** .5) * k; D = np.c_[np.cos(a) * r, y, np.sin(a) * r]; D = D[y > .03]
    c = (AP.min(0) + AP.max(0)) / 2; R = np.linalg.norm(AP - c, axis=1).max() * 1.02; s = n / 2 / R; got = np.zeros(len(P)); N = N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)
    for d in D:
        u = np.cross(d, [0, 1, .013]); u /= np.linalg.norm(u); v = np.cross(d, u); M = np.c_[u, v]; X = (AP - c) @ M * s + n / 2; Z = np.full((n, n), -1e9)
        zbuf(np.c_[X, (AP - c) @ d], AT, n, Z); q = P + N * .008; x = (q - c) @ M * s + n / 2; i = np.clip(np.rint(x).astype(int), 0, n - 1); w = np.maximum(0, N @ d); got += w * (((q - c) @ d) > Z[i[:, 1], i[:, 0]] - bias)
    full = np.zeros(len(P))
    for d in D: full += np.maximum(0, N @ d)
    dn = np.clip(-N[:, 1], 0, 1); tot = np.maximum(full, len(D) * .5 * .5); h = np.clip((P[:, 1] - ground) / .9, 0, 1)
    # what faces the road sees lit road: more the higher it is
    low = np.maximum(0, len(D) * .5 - full) / (len(D) * .5); return np.clip(1 - (got / tot + low * (.12 + .4 * h) * np.clip(got / np.maximum(full, 1e-6) + .25 * dn, 0, 1)), 0, 1)
def main(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = bytearray(b[28 + n:28 + n + j['buffers'][0]['byteLength']]); E = j['extras']; ext = E
    if E.get('aoN'):
        na, nv, nb = E['aoN']; j['accessors'] = j['accessors'][:na]; j['bufferViews'] = j['bufferViews'][:nv]; bn = bn[:nb]
        for m in j['meshes']: m['primitives'][0]['attributes'].pop('_AO', None)
    base = [len(j['accessors']), len(j['bufferViews']), len(bn)]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = NC[a['type']]; t = np.dtype(CT[a['componentType']]); st = v.get('byteStride') or t.itemsize * k; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        if st == t.itemsize * k: return np.frombuffer(bn, t, a['count'] * k, o).reshape(-1, k).astype(float)
        return np.stack([np.frombuffer(bn, t, k, o + e * st) for e in range(a['count'])]).astype(float)
    M = []
    for nd in j['nodes']:
        if 'mesh' not in nd or nd['name'].startswith('far_'): continue
        p = j['meshes'][nd['mesh']]['primitives'][0]; P = acc(p['attributes']['POSITION']) * nd.get('scale', [1, 1, 1]) + nd.get('translation', [0, 0, 0]); N = acc(p['attributes']['NORMAL']) / nd.get('scale', [1, 1, 1]) if 'NORMAL' in p['attributes'] else None
        M.append((nd['name'], p, P, N, acc(p['indices']).astype(np.int64).reshape(-1, 3)))
    W = E['wheels']; tr = E['tireR']; k_ = tr if E.get('tyre') else E['rimR']; AP = []; AT = []; o = 0
    def add(P, T):
        nonlocal o
        AP.append(P); AT.append(T + o); o += len(P)
    for nm, p, P, N, T in M:
        a = nm.split('_')[0]
        if a in ('body', 'int') and 'lampx' not in nm: add(P, T)
        if a == 'wheel':
            for w in W.values(): add(P * [k_ if w[0] > 0 else -k_, k_, k_] + w, T)
    AP_, AT_ = np.concatenate(AP), np.concatenate(AT); wP = [(P, T) for nm, p, P, N, T in M if nm.startswith('wheel')]; q = 0; WP = []; WT = []
    for P, T in wP: WP.append(P * k_); WT.append(T + q); q += len(P)
    bv = lambda B: (j['bufferViews'].append(dict(buffer=0, byteOffset=len(bn), byteLength=len(B), target=34962)), bn.extend(B), bn.extend(b'\0' * (-len(bn) % 4)))
    by = {}; rep = []; use = lambda nm, N: nm.split('_')[0] in ('body', 'wheel') and N is not None and 'lampx' not in nm and 'siren' not in nm
    L = [m for m in M if use(m[0], m[3])]; B = [m for m in L if m[0].startswith('body')]; H = [m for m in L if m[0].startswith('wheel')]; OC = {}   # all parts of the body in one go
    cut = lambda L_, O: [OC.__setitem__(id(m[1]), q_) for m, q_ in zip(L_, np.split(O, np.cumsum([len(m[2]) for m in L_])[:-1]))]
    cut(B, occl(np.concatenate([m[2] for m in B]), np.concatenate([m[3] for m in B]), AP_, AT_))
    P = np.concatenate([m[2] for m in H]) * k_; N = np.concatenate([m[3] for m in H]); x = [1, 0, 2]   # a wheel turns: only what its own spokes and tyre close in
    cut(H, np.clip(occl(P[:, x], N[:, x], np.concatenate(WP)[:, x], np.concatenate(WT), nd=110, n=420, bias=.006, ground=-9) * .85 + .1, 0, 1))
    for nm, p, P, N, T in M:
        a = nm.split('_')[0]
        if not use(nm, N): continue
        O = OC[id(p)]
        # points on one spot share the value (no seams between parts)
        key = np.unique(np.round(P * 700).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1); c = np.bincount(key); O = .5 * O + .5 * (np.bincount(key, O) / c)[key]
        bv(np.rint(O * 255).astype(np.uint8).tobytes()); j['accessors'].append(dict(bufferView=len(j['bufferViews']) - 1, componentType=5121, normalized=True, count=len(O), type='SCALAR')); p['attributes']['_AO'] = len(j['accessors']) - 1; by[nm] = p['attributes']['_AO']; rep.append((nm[:14], round(float(O.mean()), 2)))
    for nd in j['nodes']:
        if nd.get('name', '').startswith('far_') and nd['name'][4:] in by: j['meshes'][nd['mesh']]['primitives'][0]['attributes']['_AO'] = by[nd['name'][4:]]
    E['aoN'] = base; j['buffers'][0]['byteLength'] = len(bn); js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); L = 28 + len(js) + len(bn)
    open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, L) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bn), 0x004E4942) + bytes(bn)); print(os.path.basename(f), rep, '+KB', (len(bn) - base[2]) >> 10, flush=True)
if __name__ == '__main__':
    for f in sys.argv[1:]: main(f)
