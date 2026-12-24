#!/usr/bin/env python3
"""v158: parks, playgrounds, courts, dog parks and lawns of Even Yehuda from OpenStreetMap (through Overture Maps, ODbL).
Input: data/raw/osm/{land_use,infrastructure,land}.parquet (fetch_overture.py theme=base/type=..., release 2026-11-18). Reference only: the cached
GovMap orthophoto (--sheet dir: one aerial crop per place, never shipped).  Run from the repo root."""
import sys, json, math
import numpy as np, pyarrow.parquet as pq, shapely
from shapely import wkb
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
exec(open('tools/evenyehuda/gm_fp.py').read().split("src = open(FN")[0])
src = open('src/ext/eydata.js', encoding='utf-8').read()
D = json.loads(src[src.index('const EYD=') + 10:src.rindex('}') + 1]); BX = D['box']; Q = 10
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k + 1]; o.append((BX[0] + x / Q, BX[2] + z / Q))
    return o
EY = shapely.Polygon(dec(D['EY'][0][0])).buffer(15)
def proj(g): return shapely.transform(g, lambda a: np.column_stack([XC + (a[:, 0] - LON0) * KX, ZC - (a[:, 1] - LAT0) * KZ]))
KIND = {'park', 'playground', 'pitch', 'dog_park', 'track', 'recreation_ground', 'garden', 'grass', 'village_green'}
L = []
for r in pq.read_table('data/raw/osm/land_use.parquet').to_pylist():
    if r['class'] not in KIND: continue
    g = proj(wkb.loads(r['geometry']))
    if not EY.contains(g.centroid): continue
    t = dict(r['source_tags'] or [])
    for p in (g.geoms if g.geom_type.startswith('Multi') else [g]):
        if p.geom_type != 'Polygon': continue
        L.append({'c': r['class'], 'n': (r['names'] or {}).get('primary') or '', 's': t.get('sport', ''), 'A': p.area, 'g': p})
L.sort(key=lambda q: (q['c'], -q['A']))
for i, q in enumerate(L): q['i'] = i
if __name__ == '__main__':
    for q in L: print(q['i'], q['c'], q['s'], q['n'], round(q['A']), round(q['g'].centroid.x), round(q['g'].centroid.y))
    if '--sheet' in sys.argv:
        out = sys.argv[sys.argv.index('--sheet') + 1]; want = sys.argv[sys.argv.index('--sheet') + 2].split(',') if len(sys.argv) > sys.argv.index('--sheet') + 2 else None
        A = Image.open(IMG).convert('RGB'); sel = [q for q in L if (str(q['i']) in want if want else q['c'] == 'playground')]
        S = 420; ns = len(sel); nc = 5; sh = Image.new("RGB", (S * nc, S * ((ns + nc - 1) // nc)))
        for k, q in enumerate(sel):
            x0, z0, x1, z1 = q['g'].bounds; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; h = max(22, max(x1 - x0, z1 - z0) / 2 + 8)
            a = g2p(cx - h, cz - h); b = g2p(cx + h, cz + h); im = A.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))).resize((S, S), Image.LANCZOS); d = ImageDraw.Draw(im)
            pts = [((x - cx + h) / (2 * h) * S, (z - cz + h) / (2 * h) * S) for x, z in q['g'].exterior.coords]; d.line(pts, fill=(255, 40, 40), width=1); d.text((6, 6), f"{q['i']} {q['c']} {2*h:.0f}m", fill=(255, 255, 0)); sh.paste(im, (S * (k % nc), S * (k // nc)))
        sh.save(out, quality=88)
