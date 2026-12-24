# small GLB writer (KHR_mesh_quantization, JPG textures) + mesh helpers for the converted cars
import json, struct, io, numpy as np
def lin(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).tolist()
def weld(P, N, UV, T, tol=2e-4):
    k = np.c_[np.round(P / tol), np.round(N * 40), np.round(UV * 4096)].astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); T = inv.reshape(-1)[T]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])]; return P[i], N[i], UV[i], T
def compact(P, N, UV, T):
    u, inv = np.unique(T, return_inverse=True); return P[u], N[u], UV[u], inv.reshape(-1, 3)
def comps(P, T, tol=1e-4):
    """connected parts by position -> label per triangle"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, inv = np.unique(np.round(P / tol).astype(np.int64), axis=0, return_inverse=True); t = inv.reshape(-1)[T]; n = inv.max() + 1
    return connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(n, n)), directed=False)[1][t[:, 0]]
def simp(L):
    """[(P, N, UV, T, keep 0..1, max error)] -> the same meshes with fewer triangles (tools/models/carla/simp.mjs, meshoptimizer)"""
    import subprocess, tempfile, os
    h = os.path.dirname(os.path.abspath(__file__)); f = tempfile.mktemp(); o = [struct.pack('<I', len(L))]
    for P, N, UV, T, k, e in L: o += [struct.pack('<IIIf', len(P), len(T), max(4, int(len(T) * k)) if k < 1 else len(T), e), P.astype('<f4').tobytes(), np.c_[N, UV].astype('<f4').tobytes(), T.astype('<u4').tobytes()]
    open(f, 'wb').write(b''.join(o)); subprocess.run(['node', os.path.join(h, 'simp.mjs'), f, f + 'o'], check=True); d = open(f + 'o', 'rb').read(); os.remove(f); os.remove(f + 'o'); p = 0; R = []
    for P, N, UV, T, k, e in L: n = struct.unpack_from('<I', d, p)[0]; t = np.frombuffer(d, '<u4', n * 3, p + 4).reshape(-1, 3).astype(np.int64); p += 4 + 12 * n; R.append(compact(P, N, UV, t))
    return R
def write(path, parts, mats, ex, gen='carla/convert.py', cr='CARLA Team, CC BY 4.0'):
    """parts [(name, material key, P, N, UV|None, T)], mats {key: dict(col, r, m, em, d, n, o, name)}; pictures = JPG bytes"""
    blob = bytearray(); bv = []; ac = []; meshes = []; nodes = []; ms = []; mi = {}; im = []; ii = {}
    def raw(b, tgt=None, stride=None):
        while len(blob) % 4: blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b)}
        if tgt: v['target'] = tgt
        if stride: v['byteStride'] = stride
        blob.extend(b); bv.append(v); return len(bv) - 1
    def put(a, comp, typ, tgt, stride=None, norm=False, mm=None):
        d = {'bufferView': raw(a.tobytes(), tgt, stride), 'componentType': comp, 'count': len(a), 'type': typ}
        if norm: d['normalized'] = True
        if mm: d['min'], d['max'] = mm
        ac.append(d); return len(ac) - 1
    def pic(b):
        k = id(b)
        if k not in ii: ii[k] = len(im); im.append({'bufferView': raw(b), 'mimeType': 'image/png' if b[:4] == b'\x89PNG' else 'image/jpeg'})
        return {'index': ii[k]}
    for nm, mk, P, N, UV, T, *col in parts:
        if mk not in mi:
            q = mats[mk]; p = {'baseColorFactor': lin(q.get('col', '#ffffff')) + [1], 'roughnessFactor': q.get('r', .6), 'metallicFactor': q.get('m', 0)}; m = {'name': q.get('name', mk), 'pbrMetallicRoughness': p}
            if q.get('d'): p['baseColorTexture'] = pic(q['d'])
            if q.get('o'): p['metallicRoughnessTexture'] = pic(q['o']); p['roughnessFactor'] = p['metallicFactor'] = 1; m['occlusionTexture'] = pic(q['o'])
            if q.get('n'): m['normalTexture'] = pic(q['n'])
            if q.get('em'): m['emissiveFactor'] = lin(q['em'])
            if q.get('emt'): m['emissiveTexture'] = pic(q['d']); m['emissiveFactor'] = [q['emt']] * 3
            mi[mk] = len(ms); ms.append(m)
        ctr = (P.min(0) + P.max(0)) / 2; ext = max(1e-3, float(np.abs(P - ctr).max())) * 1.0001; q = np.round((P - ctr) / ext * 32767).astype(np.int16)
        at = {'POSITION': put(np.c_[q, np.zeros(len(q), np.int16)].astype(np.int16), 5122, 'VEC3', 34962, 8, mm=(q.min(0).tolist(), q.max(0).tolist()))}
        qn = np.round(np.clip(N, -1, 1) * 127).astype(np.int8); at['NORMAL'] = put(np.c_[qn, np.zeros(len(qn), np.int8)].astype(np.int8), 5120, 'VEC3', 34962, 4, True)
        if UV is not None:
            if UV.min() >= 0 and UV.max() <= 1: at['TEXCOORD_0'] = put(np.round(UV * 65535).astype(np.uint16), 5123, 'VEC2', 34962, None, True)
            else: at['TEXCOORD_0'] = put(UV.astype(np.float32), 5126, 'VEC2', 34962)
        if col and col[0] is not None: c = col[0][:, :3] / 255; at['COLOR_0'] = put(np.c_[np.round(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) * 255), np.full(len(c), 255)].astype(np.uint8), 5121, 'VEC4', 34962, 4, True)
        big = len(P) > 65535; idx = put(np.asarray(T).astype(np.uint32 if big else np.uint16).reshape(-1), 5125 if big else 5123, 'SCALAR', 34963)
        meshes.append({'name': nm, 'primitives': [{'attributes': at, 'indices': idx, 'material': mi[mk]}]}); nodes.append({'name': nm, 'mesh': len(meshes) - 1, 'translation': ctr.tolist(), 'scale': [ext / 32767] * 3})
    while len(blob) % 4: blob.append(0)
    j = {'asset': {'version': '2.0', 'generator': gen, 'copyright': cr}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes, 'materials': ms, 'accessors': ac, 'bufferViews': bv,
         'buffers': [{'byteLength': len(blob)}], 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'extras': ex}
    if im: j['images'] = im; j['samplers'] = [{'wrapS': 10497, 'wrapT': 10497}]; j['textures'] = [{'source': i, 'sampler': 0} for i in range(len(im))]
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); return (len(js) + len(blob)) // 1024
