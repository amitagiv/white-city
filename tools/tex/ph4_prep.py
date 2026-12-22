#!/usr/bin/env python3
"""v139: the ground layers of Even Yehuda at full scan resolution (Poly Haven CC0, raw in data/raw/ph2 and ph3).
Writes www/tex/ey/hd/<layer>_{c,n}.jpg (1024, phones/tablets) and <layer>_{c,n}2.jpg (2048, PC). One file = one real scan at its real size
(soil 3 m, dry 2 m, lawn 2.51 m, sand 1.8 m, red 2 m). _c = colour, matched to the colour mean of the texture it replaces so the GovMap colour
calibration holds; _n = normal x, normal y (GL) and HEIGHT in the blue channel (percentile normalised), used for the parallax relief."""
import os, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(R, 'www/tex/ey/hd'); os.makedirs(OUT, exist_ok=True)
SETS = {'soil': ('ph3/park_dirt', 'dirt3', .8), 'dry': ('ph3/withered_grass', 't_dry3', .85), 'lawn': ('ph2/grass_ground', 't_lawn', 1), 'sand': ('ph2/dense_sand', 't_sand', 1), 'red': ('ph2/cracked_red_ground', 't_red', 1)}
s2l = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); l2s = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)
def rd(p, m='RGB'): return np.asarray(Image.open(p).convert(m)).astype(np.float32) / 255
for k, (src, old, con) in SETS.items():
    b = os.path.join(R, 'data/raw', src); f = lambda *n: next(b + x for x in n if os.path.exists(b + x))
    c = s2l(rd(f('_diff.jpg', '_Diffuse.jpg'))); tgt = s2l(rd(os.path.join(R, 'www/tex/ey', old + '_diff.jpg'))).reshape(-1, 3).mean(0)
    mu = c.reshape(-1, 3).mean(0); c = l2s(np.clip((mu + (c - mu) * con) * (tgt / mu), 0, 1))
    n = rd(f('_nor.jpg', '_nor_gl.jpg')); h = rd(f('_disp.jpg', '_Displacement.jpg'), 'L'); lo, hi = np.percentile(h, .5), np.percentile(h, 99.7); n[:, :, 2] = np.clip((h - lo) / (hi - lo), 0, 1)
    for a, t, q in ((c, 'c', 86), (n, 'n', 84)):
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
        for px, s in ((2048, '2'), (1024, '')):
            if t == 'n' and k in ('sand', 'red') and s: continue  # fine at 1024
            fn = os.path.join(OUT, f'{k}_{t}{s}.jpg'); (im if im.size[0] == px else im.resize((px, px), Image.LANCZOS)).save(fn, quality=q, subsampling=0 if t == 'n' else 2, optimize=True)
            print(fn[len(R) + 1:], px, os.path.getsize(fn) // 1024, 'kB', 'mean h %.2f' % n[:, :, 2].mean() if t == 'n' else '')
