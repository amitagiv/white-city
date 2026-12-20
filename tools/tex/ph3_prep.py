"""v124: real photo-scanned CC0 textures (Poly Haven, 2k sources in data/raw/ph3, never shipped raw) for every Even Yehuda surface.
Each set is tiled so ONE uv repeat of the game mesh covers the scan at its real size, and its colour mean is matched to the
texture it replaces (www/tex/ey/<old>_diff.jpg), so the GovMap colour calibration (__EYCAL, roof/wall vertex colours) still holds:
only the surface itself changes from drawn to photographed. The detail classes of tex118 (det_*) are rebuilt from scans too.
usage: python3 tools/tex/ph3_prep.py [names]
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(R, 'data/raw/ph3'); OUT = os.path.join(R, 'www/tex/ey')
s2l = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
l2s = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 0), 1 / 2.4) - .055)
# name: asset, tiles per uv repeat, px, colour mean from (old texture name | sRGB tuple | None), maps
SETS = {
  'asph3':    ('asphalt_02', 2, 2048, 'asph2', ['diff', 'nor', 'rough', 'disp']),              # 6 m repeat, 3 m scan
  'walk3':    ('herringbone_pavement_02', 1, 1024, 'walk2', ['diff', 'nor', 'rough', 'disp']),  # 2 m, 2 m scan: grey herringbone with red bands
  'paver3':   ('patterned_concrete_pavers', 2, 1024, 'paver2', ['diff', 'nor', 'rough', 'disp']),  # 4 m, 1.8 m scan
  'gpav3':    ('patterned_concrete_pavers', 1, 1024, 'gpav2', ['diff', 'nor', 'rough', 'disp']),   # 2 m garden paths
  'plaster3': ('white_stucco_02', 2, 1024, 'plaster2', ['diff', 'nor', 'rough']),             # 3.4 x 3.05 m storey, 1.8 m scan
  'stone3':   ('sandstone_blocks_08', 1, 1024, 'stone2', ['diff', 'nor', 'rough']),           # 3.4 x 3.05 m, 3 m scan (Jerusalem-stone courses)
  'stonew3':  ('sandstone_blocks_08', 1, 1024, 'stonew2', ['diff', 'nor']),                    # garden walls, triplanar
  'roof3':    ('clay_roof_tiles_03', 1, 1024, 'roof2', ['diff', 'nor', 'rough', 'disp']),     # 2.5 m, 2.6 m scan (red interlocking tiles)
  'dirt3':    ('park_dirt', 2, 1024, 'dirt', ['diff', 'nor', 'rough', 'disp']),               # 6 m, 3 m scan
  'slat3':    ('synthetic_wood', 1, 1024, None, ['diff', 'nor', 'rough']),                    # wood / composite slats
  'shut3':    ('painted_metal_shutter', 1, 1024, None, ['diff', 'nor', 'rough']),             # roller shutters
  't_dry3':   ('withered_grass', 1, 1024, 't_leaf', ['diff', 'nor']),                         # dry summer grass layer of the terrain
}
DET = {  # tex118 detail classes: grey detail (high-passed luminance around .5) + the scan's normal map, 512 px
  'st': 'white_stucco_02', 'cc': 'concrete_floor_01', 'wd': 'synthetic_wood', 'mt': 'metal_plate_02'}
CON = {'stonew3': 1.7, 'dirt3': .62, 't_dry3': .72}
MF = {'diff': 'diff', 'nor': 'nor', 'rough': 'rough', 'disp': 'disp'}
def load(asset, m):
    im = Image.open(os.path.join(SRC, f'{asset}_{m}.jpg'))
    return np.asarray(im.convert('L' if m in ('rough', 'disp') else 'RGB')).astype(np.float32) / 255
def mean_of(name):
    fn = os.path.join(OUT, f'{name}_diff.jpg')
    if not os.path.exists(fn): fn = os.path.join(R, 'data/raw/old_tex', f'{name}_diff.jpg')  # the replaced v113/v117 set (moved out of www in v124)
    a = np.asarray(Image.open(fn).convert('RGB')).astype(np.float32) / 255
    return s2l(a).reshape(-1, 3).mean(0)
def save(a, fn, q):
    o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); return o
ONLY = sys.argv[1:]
for name, (asset, t, px, tgt, maps) in SETS.items():
    if ONLY and name not in ONLY: continue
    for m in maps:
        a = load(asset, m)
        if m == 'diff' and tgt:
            lin = s2l(a); cur = lin.reshape(-1, 3).mean(0); g = mean_of(tgt) if isinstance(tgt, str) else s2l(np.array(tgt, np.float32) / 255)
            # match the brightness exactly, keep a third of the scan's own hue (the old palettes were tuned to the photo)
            gl = g.mean(); cl = cur.mean(); hue = (cur / cl) ** .66 * (g / gl) ** .34
            a = l2s(np.clip(lin * (gl / cl) * hue / (cur / cl), 0, 1))
        if m == 'diff' and name in CON:  # contrast about the mean: stone garden walls stronger (colour only), soil and dry grass calmer
            lin = s2l(a); mu = lin.reshape(-1, 3).mean(0); a = l2s(np.clip(mu + (lin - mu) * CON[name], 0, 1))
        if m == 'disp':
            lo, hi = np.percentile(a, 1), np.percentile(a, 99.5); a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1)
        if t > 1: a = np.tile(a, (t, t, 1) if a.ndim == 3 else (t, t))
        o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
        pm = px if m in ('diff', 'nor') else min(px, 1024)
        if o.size[0] != pm: o = o.resize((pm, pm), Image.LANCZOS)
        o.save(os.path.join(OUT, f'{name}_{m}.jpg'), quality=86 if m == 'diff' else 82, optimize=True, progressive=True)
    print(name, 'done')
if not ONLY or 'det' in ONLY:
    for k, asset in DET.items():
        d = load(asset, 'diff').mean(2); hp = d - ndimage.gaussian_filter(d, 40, mode='wrap'); hp = .5 + hp / max(4 * hp.std(), 1e-3) * .5
        Image.fromarray((np.clip(hp, 0, 1) * 255 + .5).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, f'det_{k}_d.jpg'), quality=85)
        Image.open(os.path.join(SRC, f'{asset}_nor.jpg')).convert('RGB').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, f'det_{k}_n.jpg'), quality=85)
        print('det', k)
