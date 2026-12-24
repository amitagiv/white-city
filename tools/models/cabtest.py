"""put a cabin into an existing GLB for a look: python3 cabtest.py car_il_hatch ... -> $OUT"""
import sys, os, json, struct, numpy as np; sys.path[:0] = [os.path.dirname(__file__), os.path.join(os.path.dirname(__file__), 'carla')]
from glbx import write; import cabin; from cabins import CAB
def read(f):
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; DT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(DT[a['componentType']]); c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or t.itemsize * c; r = np.lib.stride_tricks.as_strided(np.frombuffer(b, t, offset=o, count=((a['count'] - 1) * s) // t.itemsize + c), (a['count'], c), (s, t.itemsize)).astype(float); m = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}; return r / m[a['componentType']] if a.get('normalized') else r
    out = []
    for q in j['nodes']:
        if 'mesh' not in q: continue
        for p in j['meshes'][q['mesh']]['primitives']: t = p['attributes']; P = ac(t['POSITION']) * np.array(q.get('scale', [1, 1, 1])) + np.array(q.get('translation', [0, 0, 0])); N = ac(t['NORMAL']); U = ac(t['TEXCOORD_0']) if 'TEXCOORD_0' in t else None; out.append((q['name'], j['materials'][p['material']], P, N, U, ac(p['indices']).astype(int).reshape(-1, 3)))
    return out, j['extras']
def body(L):
    o = 0; P = []; T = []
    for x in L: P.append(x[2]); T.append(x[5] + o); o += len(x[2])
    return np.concatenate(P), np.concatenate(T)
if __name__ == '__main__':
    for k in sys.argv[1:]:
        L, ex = read(os.path.join(os.path.dirname(__file__), '../../www/models', k + '.glb')); B = body([x for x in L if x[0].startswith('body')]); G = body([x for x in L if x[0].startswith('glass')]); S = CAB[k[4:]]; C = cabin.build(*B, *G, ex, S); im, orm, jp = cabin.atlas(S); im.save('/tmp/cv/at_%s.png' % k)
        M = {}; pts = []
        for i, x in enumerate(L):
            if x[0].split('_')[0] in ('int', 'steer') and x[0] != 'int_lining': continue
            m = x[1]; q = m['pbrMetallicRoughness']; c = q.get('baseColorFactor', [1, 1, 1, 1])[:3]; M[m['name']] = dict(name=m['name'], col='#%02x%02x%02x' % tuple(int(round(255 * (12.92 * v if v < .0031308 else 1.055 * v ** (1 / 2.4) - .055))) for v in c), r=q.get('roughnessFactor', 1), m=q.get('metallicFactor', 1)); pts.append((x[0], m['name'], *x[2:]))
        M['txcab'] = dict(d=jp(im, 86), o=jp(orm.resize((512, 512)), 84)); M['scr'] = dict(d=M['txcab']['d'], r=.2); pts += [('int_cab', 'txcab', *C['int']), ('int_scr', 'scr', *C['scr']), ('steer_cab', 'txcab', *C['steer'])]; ex['eye'] = (C['eye'] + [0, .12, 0]).tolist(); ex['steer'] = C['c'].tolist(); ex['steerAxis'] = C['ax'].tolist()
        E = C['E']; print(k, write(os.path.join(os.environ.get('OUT', '/tmp/cv'), k + '.glb'), pts, M, ex, 'cabin.py'), 'KB', 'cabin tris', len(C['int'][3]), len(C['steer'][3]), 'eye', np.round(C['eye'], 2), 'wheel', np.round(C['c'], 2), 'floor', round(E.floor, 2), 'belt', np.round(E.bp, 2), 'ws', np.round(E.wy, 2), np.round(E.wz, 2), 'roof', round(float(E.Y(0, C['eye'][2])), 2))
