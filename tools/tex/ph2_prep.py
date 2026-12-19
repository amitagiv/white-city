"""v113: scanned CC0 ground textures for Even Yehuda (Poly Haven, 2k sources in data/raw/ph2, never shipped raw).
Output www/tex/ey/<name>_{diff,nor,rough,disp}.jpg tiled so ONE uv repeat of the game mesh covers the right real size.
The sidewalk set (herringbone interlocking pavers) is recoloured per paver: red-brown with ~25 % grey and a few dark ones,
like the streets of Even Yehuda, keeping the scan's own shading inside each paver.
usage: python3 tools/tex/ph2_prep.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
R = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(R, 'data/raw/ph2'); OUT = os.path.join(R, 'www/tex/ey'); os.makedirs(OUT, exist_ok=True)
s2l = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
l2s = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 0), 1 / 2.4) - .055)
MAPK = {'diff': 'Diffuse', 'nor': 'nor_gl', 'rough': 'Rough', 'disp': 'Displacement', 'ao': 'AO'}
# name: asset, tiles per uv repeat, output px, target sRGB mean of the colour map (None = keep), maps
SETS = {
  'asph':  ('asphalt_02', 2, 2048, (92, 92, 94), ['diff', 'nor', 'rough', 'disp']),            # uv 6 m per repeat, 3 m scan
  'walk':  ('herringbone_brick_02', 1, 1024, None, ['diff', 'nor', 'rough', 'disp']),           # uv 2 m, 1.84 m scan
  'paver': ('concrete_pavers', 2, 1024, (172, 168, 160), ['diff', 'nor', 'rough', 'disp']),     # uv 4 m, 1.92 m scan
  'gpav':  ('concrete_pavers', 1, 1024, (168, 164, 156), ['diff', 'nor', 'rough', 'disp']),     # garden paths, uv 2 m
  'dirt':  ('dirt', 3, 1024, (140, 119, 92), ['diff', 'nor', 'rough', 'disp']),                 # uv 6 m, 2 m scan
  'curb':  ('granular_concrete', 1, 1024, (214, 212, 206), ['diff', 'nor']),                    # triplanar 2 m
  'roofc': ('concrete_floor_worn_001', 1, 1024, None, ['diff', 'nor', 'rough']),                # flat roofs (tinted in game)
  # terrain splat layers (world uv, see terrain shader): lawn, dry straw, soil, sand, red soil
  't_lawn': ('grass_ground', 1, 1024, None, ['diff', 'nor', 'disp']),
  't_leaf': ('leafy_grass', 1, 1024, None, ['diff', 'nor', 'disp']),
  't_dry':  ('dry_ground_01', 1, 1024, None, ['diff', 'nor', 'disp']),
  't_sand': ('dense_sand', 1, 1024, None, ['diff', 'nor', 'disp']),
  't_red':  ('cracked_red_ground', 1, 1024, None, ['diff', 'nor', 'disp']),
}
def load(asset, m):
    im = Image.open(os.path.join(SRC, f'{asset}_{MAPK[m]}.jpg'))
    return np.asarray(im.convert('L' if m in ('rough', 'disp', 'ao') else 'RGB')).astype(np.float32) / 255

def recolour_walk(diff, disp):
    """label every paver from the high-passed height and give it a street colour"""
    h = disp - ndimage.gaussian_filter(disp, 25)
    joint = h < -.012
    lab, n = ndimage.label(~ndimage.binary_dilation(joint, iterations=2))
    sz = ndimage.sum(np.ones_like(disp), lab, np.arange(n + 1)); big = sz > 1500; big[0] = False
    # every pixel that is not inside a big paver takes the nearest big paver's label: no stray blobs, joints drawn thin below
    _, (iy, ix) = ndimage.distance_transform_edt(~big[lab], return_indices=True); lab = lab[iy, ix]
    rng = np.random.default_rng(113)
    RED = np.array([[146, 114, 103], [138, 106, 97], [151, 122, 110], [134, 106, 98], [156, 126, 114], [131, 104, 95], [145, 116, 105]], np.float32) / 255
    GRY = np.array([[143, 138, 130], [154, 148, 139], [133, 128, 122]], np.float32) / 255
    DK = np.array([[106, 70, 61], [95, 64, 56]], np.float32) / 255
    pal = np.zeros((n + 1, 3), np.float32)
    for i in range(1, n + 1):
        r = rng.random()
        pal[i] = (DK[rng.integers(2)] if r < .1 else GRY[rng.integers(3)] if r < .36 else RED[rng.integers(7)]) * (.86 + rng.random() * .12)
    lum = diff.mean(2)
    mean_l = ndimage.mean(lum, lab, np.arange(n + 1)); mean_l[0] = 1
    k = (lum / np.maximum(mean_l[lab], 1e-3))[..., None]
    out = s2l(pal[lab]) * np.clip(k, .72, 1.3) ** 1.0
    jc = s2l(np.array([118, 108, 94], np.float32) / 255) * (lum / max(lum[joint].mean(), 1e-3))[..., None] if joint.any() else 0
    jm = joint
    out = np.where(jm[..., None], jc, out)
    out = ndimage.gaussian_filter(out, (.7, .7, 0))   # soften the paver/joint edge (no hard aliasing)
    return l2s(np.clip(out, 0, 1))

import sys
ONLY = sys.argv[1:]
for name, (asset, t, px, tgt, maps) in SETS.items():
    if ONLY and name not in ONLY: continue
    data = {m: load(asset, m) for m in maps}
    if name == 'walk': data['diff'] = recolour_walk(data['diff'], data['disp'])
    for m, a in data.items():
        if m == 'diff' and tgt:
            lin = s2l(a); cur = lin.reshape(-1, 3).mean(0); g = s2l(np.array(tgt, np.float32) / 255)
            a = l2s(np.clip(lin * (g / cur), 0, 1))
        if m == 'disp':  # stretch to the full range so the relief depth parameter is the real depth
            lo, hi = np.percentile(a, 1), np.percentile(a, 99.5); a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1)
        if t > 1: a = np.tile(a, (t, t, 1) if a.ndim == 3 else (t, t))
        o = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
        if o.size[0] != px: o = o.resize((px, px), Image.LANCZOS)
        o.save(os.path.join(OUT, f'{name}_{m}.jpg'), quality=86 if m == 'diff' else 80, optimize=True, progressive=True)
    print(name, 'done')
tot = 0
for f in sorted(os.listdir(OUT)): s = os.path.getsize(os.path.join(OUT, f)); tot += s; print(f, s // 1024, 'KB')
print('total', tot // 1024, 'KB')
