# Ride height: some models carry their body too low (or high) over their own wheels, so the tyres cut through the wheel arches.
# Moves body, glass and cabin (and every height in the extras) up or down until the axles sit one tyre radius above the road; also the cp_ file.
# Run after carinner.py, before carlod.mjs: python3 tools/models/carride.py www/models/car_c_*.glb   (a second run changes nothing)
import json, os, struct, sys


def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), d[20 + n:]


def save(p, j, rest):
    b = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); b += b' ' * (-len(b) % 4)
    open(p, 'wb').write(struct.pack('<III', 0x46546C67, 2, 20 + len(b) + len(rest)) + struct.pack('<II', len(b), 0x4E4F534A) + b + rest)


def lift(j, dy):
    for n in j['nodes']:
        k = n['name'][4:] if n['name'].startswith('far_') else n['name']
        if k.startswith('wheel_') or 'caliper' in k: continue
        t = n.setdefault('translation', [0, 0, 0]); t[1] += dy


def run(p):
    j, r = load(p); e = j['extras']; dy = e['tireR'] - sum(w[1] for w in e['wheels'].values()) / 4
    if abs(dy) < .003: return
    lift(j, dy)
    for w in e['wheels'].values(): w[1] += dy
    for k in ('eye', 'steer'):
        if k in e: e[k][1] += dy
    e['bb'][1] += dy; e['bb'][4] += dy; e['hgt'] += dy
    for h in e.get('hinge', {}).values(): h[1] += dy
    save(p, j, r); q = os.path.join(os.path.dirname(p), os.path.basename(p).replace('car_', 'cp_', 1))
    if os.path.exists(q): c, r = load(q); lift(c, dy); save(q, c, r)
    print(os.path.basename(p), 'body', round(dy * 100, 1), 'cm')


if __name__ == '__main__':
    for p in sys.argv[1:]: run(p)
