#!/usr/bin/env python3
"""v118: tileable detail maps for every material that used to be a plain colour (src/tex118.js puts them on
world-space triplanar, so no UVs are needed). Each class = det_<k>_d.jpg (grey detail, mean 0.5) + det_<k>_n.jpg
(normal). Classes: st stucco, cc concrete, wd wood grain, mt brushed metal, gr fine grit/plastic, ms marble/terrazzo.
Run: python3 tools/tex/gen118.py
"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as ND
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'www', 'tex', 'ey')
R = np.random.default_rng(118); S = 512
def blur(a, s): return ND.gaussian_filter(a, s, mode='wrap')
def noise(s, sy=None):
    a = blur(R.standard_normal((S, S)), (sy or s, s)); a -= a.min(); return a / max(a.max(), 1e-6)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def normal(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * k
    n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n * .5 + .5
def save(k, d, h, ns):
    d = d - d.mean() + .5
    Image.fromarray((np.clip(d, 0, 1) * 255 + .5).astype(np.uint8), 'L').save(os.path.join(OUT, f'det_{k}_d.jpg'), quality=88)
    Image.fromarray((np.clip(normal(h, ns), 0, 1) * 255 + .5).astype(np.uint8), 'RGB').save(os.path.join(OUT, f'det_{k}_n.jpg'), quality=86)
    print(k, 'ok')
def main():
    # stucco: soft splotches + sand grain
    spl = sstep(.48, .66, noise(7) * .6 + noise(18) * .4); h = blur(spl * .7 + noise(3) * .3, 1.5)
    save('st', .5 + .12 * spl + .12 * noise(40), h, 4)
    # concrete: pores, pitting, cloudy tone, faint formwork lines
    pores = blur((noise(1.2) > .8).astype(float), 1); h = blur(noise(4) * .4 - pores * .4, 1.2)
    form = np.abs(np.sin(np.arange(S) / S * np.pi * 4))[:, None] ** 60 * np.ones((1, S))
    save('cc', .5 + .2 * noise(40) + .1 * noise(8) - .14 * pores - .08 * form, h - form * .3, 4)
    # wood grain along x: stretched noise rings + fine pores
    g = noise(1.2, 14); rings = np.sin(g * 40 + noise(40) * 8) * .5 + .5
    h = blur(rings * .5 + noise(1.5, 8) * .2, 1)
    save('wd', .5 + .25 * rings + .12 * noise(30, 120) - .06 * noise(1.5, 8), h, 3)
    # brushed metal: long fine streaks + faint smudges
    st = noise(1, 40); save('mt', .5 + .2 * st + .1 * noise(50), st * .4, 2)
    # grit / plastic / rubber: fine orange-peel
    h = noise(2.5); save('gr', .5 + .08 * noise(2) + .1 * noise(25), h, 3)
    # terrazzo/marble for floors: chips in a matrix + soft veins
    chips = sstep(.62, .66, noise(1.8)) * (noise(4) > .4); veins = np.exp(-((noise(20) - .5) * 30) ** 2)
    save('ms', .5 + .25 * chips - .15 * veins + .08 * noise(30), blur(chips * .4, 1), 3)
main()
