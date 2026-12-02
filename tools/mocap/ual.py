"""Quaternius Universal Animation Library (CC0) -> White City clips (same format as mocap.py / moves.py).

usage: python3 ual.py <AnimationLibrary_Godot_Standard.gltf> <bones.json> <repo>/src/ext
source: github.com/J-Ponzo/gltf-universal-animation-library (CC0 1.0, by Quaternius)

The glTF skeleton is sampled with forward kinematics; every joint gets a world rotation relative to its rest pose and a world
position, which is exactly what mocap.py's retarget() expects from a BVH (rest pose = identity, offsets in world space).
The clips are in-place loops, so the stride per cycle is measured from the planted foot speed.
"""
import sys, os, json, base64, re
import numpy as np
GL, BONESF, OUT = sys.argv[1:4]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mocap.py')).read()
pre = src.split('res={}')[0].replace("BONES=json.load(open('/home/claude/ext/bones.json'))", "BONES=json.load(open(BONESF))")
pre = pre.replace("    if win:fw=G[win[0]:win[1],0][:,:,2].mean(0);yaw=np.arctan2(fw[0],fw[2])",
                  "    if win:fw=G[win[0]:win[1],0][:,:,2].mean(0);yaw=np.arctan2(fw[0],fw[2])\n    if FORCEYAW is not None:yaw=FORCEYAW")
FORCEYAW = None
exec(pre)
LEGFIX = True

# ---------------- glTF
J = json.load(open(GL)); BIN = open(os.path.join(os.path.dirname(GL), J['buffers'][0]['uri']), 'rb').read()
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    ct = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a['componentType']]
    return np.frombuffer(BIN, ct, a['count'] * nc, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], nc).astype(np.float64)
NODES = J['nodes']; NAME = {n.get('name'): i for i, n in enumerate(NODES)}
PARENT = [-1] * len(NODES)
for i, n in enumerate(NODES):
    for c in n.get('children', []): PARENT[c] = i
def q2m(q):
    x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def slerp(a, b, u):
    d = np.dot(a, b)
    if d < 0: b = -b; d = -d
    if d > .9995: r = a + (b - a) * u; return r / np.linalg.norm(r)
    th = np.arccos(d); return (np.sin((1-u)*th)*a + np.sin(u*th)*b) / np.sin(th)
REST = [(np.array(n.get('translation', [0, 0, 0]), float), np.array(n.get('rotation', [0, 0, 0, 1]), float), np.array(n.get('scale', [1, 1, 1]), float)) for n in NODES]
def world(local):
    """local: list of (t, q, s) per node -> world rotation (3x3, scale removed) and position"""
    Wm = [None] * len(NODES)
    def get(i):
        if Wm[i] is not None: return Wm[i]
        t, q, s = local[i]; M = np.eye(4); M[:3, :3] = q2m(q) * s; M[:3, 3] = t
        Wm[i] = M if PARENT[i] < 0 else get(PARENT[i]) @ M; return Wm[i]
    for i in range(len(NODES)): get(i)
    R = []; P = []
    for M in Wm:
        A = M[:3, :3]; U, _, Vt = np.linalg.svd(A); R.append(U @ Vt); P.append(M[:3, 3].copy())
    return R, P
def sample(anim, fps=30):
    A = next(a for a in J['animations'] if a['name'] == anim); ch = []
    tmax = 0
    for c in A['channels']:
        s = A['samplers'][c['sampler']]; t = acc(s['input'])[:, 0]; v = acc(s['output']); tmax = max(tmax, t[-1]); ch.append((c['target']['node'], c['target']['path'], t, v))
    n = max(2, int(round(tmax * fps)) + 1); frames = []
    for f in range(n):
        tt = f / fps; loc = [list(r) for r in REST]
        for node, path, t, v in ch:
            k = np.searchsorted(t, tt); k0 = max(0, min(k - 1, len(t) - 1)); k1 = min(k, len(t) - 1)
            u = 0 if k1 == k0 else (tt - t[k0]) / (t[k1] - t[k0]); u = min(max(u, 0), 1)
            if path == 'rotation': loc[node][1] = slerp(v[k0], v[k1], u)
            elif path == 'translation': loc[node][0] = v[k0] * (1 - u) + v[k1] * u
            elif path == 'scale': loc[node][2] = v[k0] * (1 - u) + v[k1] * u
        frames.append(world(loc))
    return frames, tmax
CMU = {  # pseudo-BVH joint -> glTF node (spine chain hips -> spine.001 -> .002 -> .003 -> neck -> head)
 'Hips': 'DEF-hips', 'LowerBack': 'DEF-spine.001', 'Spine': 'DEF-spine.002', 'Spine1': 'DEF-spine.003', 'Neck1': 'DEF-neck', 'Head': 'DEF-head',
 'LeftArm': 'DEF-upper_arm.L', 'LeftForeArm': 'DEF-forearm.L', 'LeftHand': 'DEF-hand.L', 'LeftHandIndex1': 'DEF-f_middle.01.L',
 'RightArm': 'DEF-upper_arm.R', 'RightForeArm': 'DEF-forearm.R', 'RightHand': 'DEF-hand.R', 'RightHandIndex1': 'DEF-f_middle.01.R',
 'LeftUpLeg': 'DEF-thigh.L', 'LeftLeg': 'DEF-shin.L', 'LeftFoot': 'DEF-foot.L', 'LeftToeBase': 'DEF-toe.L',
 'RightUpLeg': 'DEF-thigh.R', 'RightLeg': 'DEF-shin.R', 'RightFoot': 'DEF-foot.R', 'RightToeBase': 'DEF-toe.R'}
CPAR = {'Hips': None, 'LowerBack': 'Hips', 'Spine': 'LowerBack', 'Spine1': 'Spine', 'Neck1': 'Spine1', 'Head': 'Neck1',
        'LeftArm': 'Spine1', 'LeftForeArm': 'LeftArm', 'LeftHand': 'LeftForeArm', 'LeftHandIndex1': 'LeftHand',
        'RightArm': 'Spine1', 'RightForeArm': 'RightArm', 'RightHand': 'RightForeArm', 'RightHandIndex1': 'RightHand',
        'LeftUpLeg': 'Hips', 'LeftLeg': 'LeftUpLeg', 'LeftFoot': 'LeftLeg', 'LeftToeBase': 'LeftFoot',
        'RightUpLeg': 'Hips', 'RightLeg': 'RightUpLeg', 'RightFoot': 'RightLeg', 'RightToeBase': 'RightFoot'}
CN = list(CMU.keys())
# rest pose in world space (the library's T/A pose); the mannequin's facing decides a yaw so the result faces +z with +x = left
RR, RP = world(REST)
def rp(n): return RP[NAME[CMU[n]]]
toe = rp('LeftToeBase') - rp('LeftFoot'); FACE = np.arctan2(toe[0], toe[2])  # feet point forward
lat = rp('LeftUpLeg') - rp('RightUpLeg')
Ry0 = R('Y', -FACE)
print('rest facing deg', round(np.degrees(FACE), 1), 'left side x after yaw', np.round(Ry0 @ lat, 3))
MIRX = (Ry0 @ lat)[0] < 0   # game convention: +x = left
def build(anim):
    frames, tmax = sample(anim); nf = len(frames)
    joints = [{'name': n, 'parent': CN.index(CPAR[n]) if CPAR[n] else -1, 'off': (Ry0 @ (rp(n) - rp(CPAR[n]))) if CPAR[n] else Ry0 @ rp(n), 'ch': [], 'end': None} for n in CN]
    G = np.zeros((nf, len(CN), 3, 3)); P = np.zeros((nf, len(CN), 3))
    for f, (Rw, Pw) in enumerate(frames):
        for k, n in enumerate(CN):
            i = NAME[CMU[n]]; G[f, k] = Ry0 @ Rw[i] @ RR[i].T @ Ry0.T; P[f, k] = Ry0 @ Pw[i]
    if MIRX:
        Mx = np.diag([-1., 1, 1]); G = np.einsum('ij,fkjl,lm->fkim', Mx, G, Mx); P = P * np.array([-1., 1, 1])
        for j in joints: j['off'] = j['off'] * np.array([-1., 1, 1])
    return joints, G, P, tmax / (nf - 1), nf
ARMIN = {}   # anim -> lateral squeeze of elbows/hands towards the shoulder (Quaternius jog/sprint hold the elbows far out)
def run(anim, kind='walk', yaw=0.):
    global parse, fk, FORCEYAW
    joints, G, P, ft, nf = build(anim)
    if anim in ARMIN:
        k = ARMIN[anim]; ix = {n: i for i, n in enumerate(CN)}
        for S in ('Left', 'Right'):
            sh = P[:, ix[S + 'Arm'], 0:1]
            for j in ('ForeArm', 'Hand', 'HandIndex1'):
                P[:, ix[S + j], 0:1] = sh + (P[:, ix[S + j], 0:1] - sh) * k
    parse = lambda path: (joints, np.zeros((nf, 1)), ft)
    fk = lambda js, vals: (G.copy(), P.copy())
    FORCEYAW = yaw
    Q, hy, fps, speed, P2, ix, sc = retarget('x', kind)
    return Q, hy, fps, P2, ix, sc, nf
def loop32(anim, kind='walk', N=32, yaw=0., startL=True):
    Q, hy, fps, P, ix, sc, nf = run(anim, kind, yaw)
    T = nf - 1  # last key == first key in a loop
    s = int(np.argmax(P[:T, ix['LeftFoot'], 2] - P[:T, 0, 2])) if startL else 0
    idx = [(s + k) % T for k in range(T + 1)]
    q = Q[idx].copy(); h = hy[idx].copy()
    for k in range(1, T + 1):
        if np.dot(q[k].ravel(), q[k - 1].ravel()) < 0: pass
    for k in range(T + 1):
        for b in range(16):
            if np.dot(q[k, b], q[0 if k == 0 else k - 1, b]) < 0: q[k, b] *= -1
    q /= np.linalg.norm(q, axis=2, keepdims=True)
    out = np.zeros((N, 16, 4)); oh = np.zeros(N)
    for i in range(N):
        t = i / N * T; a = int(t); u = t - a; b = min(a + 1, T)
        for k in range(16): x = q[a, k] * (1 - u) + q[b, k] * (1 if np.dot(q[a, k], q[b, k]) >= 0 else -1) * u; out[i, k] = x / np.linalg.norm(x)
        oh[i] = h[a] * (1 - u) + h[b] * u
    per = T / fps
    # stride: planted feet slide backwards at walking speed relative to the hips
    v = []
    for foot in ('LeftFoot', 'RightFoot'):
        y = P[:T, ix[foot], 1]; z = P[:T, ix[foot], 2] - P[:T, 0, 2]; dz = np.gradient(z) * fps
        pl = y < y.min() + .02 * (y.max() - y.min()) + 1.0  # within ~1 source unit of the lowest point
        pl = y < np.percentile(y, 35)
        v += list(-dz[pl])
    speed = max(0., float(np.median(v))) * sc
    return out, oh, per, speed * per
def enc(q): return base64.b64encode(np.round(q * 32767).astype(np.int16).tobytes()).decode()
def readjs(p):
    s = open(p).read(); i = s.index('{'); return s[:i], json.loads(s[i:s.rindex('}') + 1]), s[s.rindex('}') + 1:]
pre_m, MO, post_m = readjs(os.path.join(OUT, 'mocap.js'))
ARMIN.update({'Jog_Fwd_Loop': .42, 'Sprint_Loop': .5})
# stride per cycle: matched to the game's speeds (walk 1.5, jog 3.9, sprint 7 m/s) at each clip's own cadence, so feet don't skate
WALKAMP = {'walk': .7, 'walk2': .7}
DIST = {'run': 3.9, 'run2': 3.9, 'sprint': 7.0}
for nm, anim, kind in [('walk', 'Walk_Loop', 'walk'), ('walk2', 'Walk_Formal_Loop', 'walk'), ('run', 'Jog_Fwd_Loop', 'run'), ('run2', 'Jog_Fwd_Loop', 'run'), ('sprint', 'Sprint_Loop', 'run')]:
    q, h, per, dist = loop32(anim, kind)
    if nm in DIST: dist = DIST[nm] * per; h = h * .55
    if nm in WALKAMP:  # shorter steps: legs swing with a fraction of the clip's amplitude around their average pose
        k = WALKAMP[nm]
        for b in range(10, 16):
            m = q[:, b].mean(0); m /= np.linalg.norm(m)
            for i in range(len(q)):
                x = m * (1 - k) + q[i, b] * (1 if np.dot(m, q[i, b]) >= 0 else -1) * k; q[i, b] = x / np.linalg.norm(x)
        hm = h.mean(); h = hm + (h - hm) * k; dist *= .85
        I4 = np.array([0, 0, 0, 1.])
        for b in (5, 8):  # forearms: straighten the elbows halfway so the arms hang instead of being held in front
            for i in range(len(q)):
                x = q[i, b] * .5 + I4 * (1 if q[i, b, 3] >= 0 else -1) * .5; q[i, b] = x / np.linalg.norm(x)
    print(nm, anim, 'per', round(per, 3), 'stride', round(dist, 3), 'speed', round(dist / per, 2), 'h', round(h.min(), 3), round(h.max(), 3), ' (CMU was', MO[nm]['per'], MO[nm]['dist'], ')')
    MO[nm] = {'q': enc(q), 'h': [round(float(x), 4) for x in h], 'per': round(per, 4), 'dist': round(dist, 4)}
q, h, per, dist = loop32('Idle_Loop', 'idle', N=48, startL=False)
print('idle per', round(per, 3), 'h', round(h.min(), 3), round(h.max(), 3))
MO['idle'] = {'q': enc(q), 'h': [round(float(x), 4) for x in h], 'per': round(per, 3), 'dist': 0}
open(os.path.join(OUT, 'mocap.js'), 'w').write(pre_m + json.dumps(MO, separators=(',', ':')) + post_m)
# swimming: prone crawl + treading water (moves.js loop format)
pre_v, MV, post_v = readjs(os.path.join(OUT, 'moves.js'))
def qm(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return np.array([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz])
def fixorient(q, tu, tf):
    M = np.mean([q2m(q[i, 0]) for i in range(len(q))], 0); U, _, Vt = np.linalg.svd(M); M = U @ Vt
    up = M @ np.array([0, 1., 0]); fw = M @ np.array([0, 0, 1.])
    A = np.stack([up, fw, np.cross(up, fw)], 1); Bm = np.stack([np.array(tu, float), np.array(tf, float), np.cross(tu, tf)], 1); Cm = Bm @ np.linalg.inv(A)
    U, _, Vt = np.linalg.svd(Cm); Cm = U @ Vt; cq = m2q(Cm)
    for i in range(len(q)): q[i, 0] = qm(cq, q[i, 0]); q[i, 0] /= np.linalg.norm(q[i, 0])
    return q
for nm, anim, tu, tf in [('swim', 'Swim_Fwd_Loop', [0, 0, 1], [0, -1, 0]), ('tread', 'Swim_Idle_Loop', None, None)]:
    q, h, per, dist = loop32(anim, 'action', yaw=0., startL=False)
    if tu: q = fixorient(q, tu, tf)
    if nm == 'swim': dist = MV['swim']['dist']; h = h * 0 + MV['swim']['h'][0]
    else: dist = MV['tread']['dist']
    MV[nm] = {'q': enc(q), 'h': [round(float(x), 3) for x in h], 'x': [0] * len(h), 'z': [0] * len(h), 'per': round(per, 3), 'loop': 1, 'dist': round(float(dist), 3)}
    print(nm, anim, 'per', round(per, 2))
open(os.path.join(OUT, 'moves.js'), 'w').write(pre_v + json.dumps(MV, separators=(',', ':')) + post_v)
print('ok')
