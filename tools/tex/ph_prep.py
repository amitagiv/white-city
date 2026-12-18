"""Prepare Poly Haven CC0 PBR textures for Even Yehuda (phase 2).
Input: data/raw/ph/<asset>_{diff,nor,rough,disp}.jpg (1k, downloaded from api.polyhaven.com, CC0).
Output: www/tex/ey/<name>_{diff,nor,rough[,disp]}.jpg, tiled so that ONE uv repeat of the game's mesh uv covers the right real size,
and the colour map rescaled so its mean (linear) matches the game's old procedural texture (the vertex colours were tuned against it).
usage: python3 tools/tex/ph_prep.py [means.json]   means.json: {name:[r,g,b] linear mean of the old texture}
"""
import json, sys, os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(R, 'data/raw/ph'); OUT = os.path.join(R, 'www/tex/ey'); os.makedirs(OUT, exist_ok=True)
# name: (asset, tiles per uv repeat (x,y), output px, maps)
SETS = {
  'plaster': ('white_stucco_02', (2, 2), 1024, ['diff', 'nor', 'rough']),          # wall uv: 1 repeat = 3.4 m bay x 3.05 m floor; texture 1.8 m
  'stone':   ('white_sandstone_blocks_02', (2, 2), 1024, ['diff', 'nor', 'rough']), # 2 m texture
  'plasterw': ('white_stucco_02', (1, 1), 512, ['diff']),                           # garden walls (world triplanar, 2 m per repeat)
  'stonew':  ('white_sandstone_blocks_02', (1, 1), 1024, ['diff', 'nor']),
  'roof':    ('clay_roof_tiles_02', (1, 1), 1024, ['diff', 'nor', 'rough', 'disp']),  # roof uv rescaled in the builder: 1 repeat = 2.5 m
}
means = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
s2l = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
l2s = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 0), 1 / 2.4) - .055)
for name, (asset, (tx, ty), px, maps) in SETS.items():
    for m in maps:
        f = os.path.join(SRC, f'{asset}_{m}.jpg')
        im = Image.open(f).convert('L' if m in ('rough', 'disp') else 'RGB')
        a = np.asarray(im).astype(np.float32) / 255
        a = np.tile(a, (ty, tx, 1) if a.ndim == 3 else (ty, tx))
        if m == 'diff' and name in means:
            lin = s2l(a); cur = lin.reshape(-1, 3).mean(0); tgt = np.array(means[name], np.float32)
            lin = np.clip(lin * (tgt / cur), 0, 1); a = l2s(lin)
        o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
        if o.size[0] != px: o = o.resize((px, px), Image.LANCZOS)
        o.save(os.path.join(OUT, f'{name}_{m}.jpg'), quality=86 if m == 'diff' else 82, optimize=True, progressive=True)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
