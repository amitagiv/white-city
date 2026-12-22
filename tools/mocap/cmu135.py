"""v136: new walk/run/sprint loops from real CMU motion capture (free for any use; github.com/una-dinosauria/cmu-mocap).
usage: python3 tools/mocap/cmu135.py <cmu-mocap/data dir> <out mocap.js> [clip=file ...]
Reuses mocap.py's retarget()/cycle() (same 16-bone format, same LEGFIX foot-crossing guard) and writes walk/walk2/run/run2/sprint/sprint2."""
import sys, os, json, base64
import numpy as np
DATA, OUTJS = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'mocap.py')).read()
pre = src.split('res={}')[0].replace("B='/home/claude/ext/cmu/data/'", "B=DATA.rstrip('/')+'/'").replace("BONES=json.load(open('/home/claude/ext/bones.json'))", "BONES=json.load(open(os.path.join(HERE,'bones.json')))")
exec(pre)
CL = {'walk': ('008/08_01.bvh', 'walk', .9, 1.4), 'walk2': ('007/07_01.bvh', 'walk', .9, 1.4),
      'run': ('009/09_01.bvh', 'run', .45, .85), 'run2': ('035/35_22.bvh', 'run', .45, .85),
      'sprint': ('143/143_01.bvh', 'run', .45, .8), 'sprint2': ('127/127_08.bvh', 'run', .45, .8)}
LEGK = .75  # walks: legs swing with 75 % of the clip's amplitude (shorter, calmer steps; stride x.88 so the feet stay planted)
DAMP = {'walk': {4: .7, 7: .7, 5: .45, 8: .45}, 'walk2': {4: .75, 7: .75, 5: .5, 8: .5}}
for _w in ('walk', 'walk2'): DAMP[_w].update({b: LEGK for b in range(10, 16)})
SIG = .9  # circular gaussian smoothing (in samples of the 32-sample loop) against marker jitter
def smooth(q, h):
    N = len(q); k = np.arange(-3, 4); w = np.exp(-.5 * (k / SIG) ** 2); w /= w.sum(); oq = np.zeros_like(q); oh = np.zeros_like(h)
    for i in range(N):
        for b in range(q.shape[1]):
            acc = np.zeros(4)
            for kk, ww in zip(k, w):
                x = q[(i + kk) % N, b]; acc += ww * (x if np.dot(x, q[i, b]) >= 0 else -x)
            oq[i, b] = acc / np.linalg.norm(acc)
        oh[i] = sum(ww * h[(i + kk) % N] for kk, ww in zip(k, w))
    return oq, oh
for a in sys.argv[3:]:
    k, f = a.split('='); CL[k] = (f,) + CL[k][1:]
SRC = open(OUTJS).read(); I0 = SRC.index('{'); J0 = SRC.rindex('}') + 1; MO = json.loads(SRC[I0:J0])
for nm, (f, kind, lo, hi) in CL.items():
    Q, hy, fps, speed, P, ix, sc = retarget(B + f, kind)
    q, h, per, dist = cycle(Q, hy, fps, lo, hi, P, ix, sc)
    q, h = smooth(q, h)
    for b, k in DAMP.get(nm, {}).items():  # calmer arms on the walks: swing scaled around the loop mean
        m = q[:, b].mean(0); m /= np.linalg.norm(m)
        for i in range(len(q)):
            x = m * (1 - k) + q[i, b] * (1 if np.dot(m, q[i, b]) >= 0 else -1) * k; q[i, b] = x / np.linalg.norm(x)
    if nm in ('walk', 'walk2'): dist *= .88; hm = h.mean(); h = hm + (h - hm) * LEGK
    print(nm, f, 'period', round(per, 3), 'stride', round(dist, 3), 'speed', round(dist / per, 2), 'hy', round(h.min(), 3), round(h.max(), 3), '(was', MO[nm]['per'], MO[nm]['dist'], ')')
    MO[nm] = {'q': base64.b64encode(np.round(q * 32767).astype(np.int16).tobytes()).decode(), 'h': [round(float(x), 4) for x in h], 'per': round(per, 4), 'dist': round(dist, 4)}
open(OUTJS, 'w').write(SRC[:I0] + json.dumps(MO, separators=(',', ':')) + SRC[J0:])
