#!/usr/bin/env python3
"""v117: the Even Yehuda texture set, rewritten from scratch as procedural PBR (no scans).

Every map is generated here (numpy, seamless by construction: wrap-around filters and rects drawn
with wrap), so the look is designed instead of photographed: soft creamy colours with low
high-frequency colour noise, and strong height/normal/AO so every brick, paver, tile, stone block and
stucco splotch stands out in 3D.

Output: www/tex/ey/<name>2_{diff,nor,rough,disp}.jpg (one uv repeat of the game mesh each):
  asph2  6 m      aggregate asphalt (stones proud of a dark binder)
  walk2  2 m      pillowed herringbone sidewalk pavers, sand / cream / warm grey / soft terracotta
  paver2 4 m      pillowed running-bond footway blocks, warm light grey
  gpav2  5x5      pillowed square garden pavers, travertine cream
  plaster2 3.4 x 3.05 m   skip-trowel stucco (raised soft splotches)
  stone2   3.4 x 3.05 m   Jerusalem stone courses with chiselled pillow faces and recessed joints
  stonew2  2 m    the same stone for garden walls (colour only, triplanar)
  roof2    2.5 m  barrel clay tiles, 8 x 8 per repeat (same layout as the v100 relief)
Run: python3 tools/tex/gen117.py
"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as ND

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'www', 'tex', 'ey')
R = np.random.default_rng(117)

def blur(a, s): return ND.gaussian_filter(a, s, mode='wrap')
def noise(S, s, sy=None):
    a = blur(R.standard_normal((S, S)), (sy or s, s)); a -= a.min(); return a / max(a.max(), 1e-6)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255

def normal(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * k
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * k
    n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5

def ao(h, r, k):
    return np.clip(1 - k * np.maximum(blur(h, r) - h, 0), 0, 1)

def rects(S, RS, bev, dome=.12, SY=None):
    """RS: list of (x0,y0,w,h) in px (float). Returns height (0 joint .. 1 top) and id map (-1 joint)."""
    SY = SY or S
    H = np.zeros((SY, S), np.float32); ID = -np.ones((SY, S), np.int32)
    for i, (x0, y0, w, hh) in enumerate(RS):
        x0 %= S; y0 %= SY
        for ox in (0, -S):
            for oy in (0, -SY):
                ax, ay = x0 + ox, y0 + oy
                ix0, iy0 = max(int(np.floor(ax)), 0), max(int(np.floor(ay)), 0)
                ix1, iy1 = min(int(np.ceil(ax + w)), S), min(int(np.ceil(ay + hh)), SY)
                if ix1 <= ix0 or iy1 <= iy0: continue
                xs = np.arange(ix0, ix1) + .5; ys = np.arange(iy0, iy1) + .5
                X, Y = np.meshgrid(xs, ys)
                d = np.minimum(np.minimum(X - ax, ax + w - X), np.minimum(Y - ay, ay + hh - Y))
                if (d <= 0).all(): continue
                e = np.sqrt(sstep(0, bev, d))  # rounded edge
                cx, cy = ax + w / 2, ay + hh / 2
                dm = 1 - dome * (((X - cx) / (w / 2)) ** 2 + ((Y - cy) / (hh / 2)) ** 2) * .5
                v = np.where(d > 0, e * dm, 0)
                sub = H[iy0:iy1, ix0:ix1]; m = v > sub
                sub[m] = v[m]; ID[iy0:iy1, ix0:ix1][m] = i
    return H, ID

def save(name, diff=None, nor=None, rough=None, disp=None):
    def w(a, m, q):
        a = np.clip(a, 0, 1)
        Image.fromarray((a * 255 + .5).astype(np.uint8), 'L' if a.ndim == 2 else 'RGB').save(
            os.path.join(OUT, f'{name}_{m}.jpg'), quality=q, optimize=True, progressive=True)
    if diff is not None: w(diff ** (1 / 2.2), 'diff', 88)   # diff is built in linear, saved sRGB
    if nor is not None: w(nor, 'nor', 86)
    if rough is not None: w(rough, 'rough', 80)
    if disp is not None: w(disp, 'disp', 86)
    print(name, 'ok')

def lin(hx): return hexc(hx) ** 2.2

def paved(name, S, RS, bev, pal, wts, joint, ns, tone=.07, dome=.14):
    H, ID = rects(S, RS, bev, dome)
    n = len(RS); pick = R.choice(len(pal), n, p=np.array(wts) / sum(wts))
    cols = np.array([lin(pal[k]) for k in pick]) * (1 + R.uniform(-tone, tone, (n, 1)))
    C = np.where(ID[..., None] >= 0, cols[np.maximum(ID, 0)], lin(joint))
    soft = noise(S, S / 40) * .5 + noise(S, S / 160) * .5          # creamy, low-frequency mottling only
    C *= (.94 + .1 * soft)[..., None]
    grain = noise(S, 1.2) * .04                                    # a little stone grain in the height only
    Hh = H * (1 - grain) + (ID < 0) * noise(S, 1.5) * .12           # joint sand
    A = ao(Hh, S / 160, 2.2) * (.55 + .45 * np.sqrt(np.clip(H, 0, 1)))
    C *= A[..., None]
    rough = np.clip(.82 + .1 * (1 - H) + noise(S, 3) * .06, 0, 1)
    save(name, C, normal(Hh, ns), rough, Hh)

def herring(S, u):
    N = int(round(S / u)); RS = []; seen = set(); g = u * .055
    for i in range(N):
        for j in range(-N // 4 - 2, N // 4 + 3):
            for a, b, w, h in ((i + 4 * j, i, 2, 1), (i + 4 * j + 2, i - 1, 1, 2)):
                k = (a % N, b % N, w)
                if k in seen: continue
                seen.add(k); RS.append(((a % N) * u + g, (b % N) * u + g, w * u - 2 * g, h * u - 2 * g))
    return RS

def main():
    os.makedirs(OUT, exist_ok=True)
    # sidewalk: herringbone 20 x 10 cm (2 m repeat, 1024 px -> u = 51.2 px)
    paved('walk2', 1024, herring(1024, 51.2), 9, ['#d8c4a2', '#cdb894', '#bdb3a6', '#c98f6e', '#e2d3b6'], [30, 22, 18, 16, 14],
          '#8f8370', 26)
    # footway: running bond 20 x 10 cm (4 m repeat -> 51.2 x 25.6 px)
    RS = []; g = 1.8
    for r in range(40):
        for c in range(21):
            RS.append((c * 51.2 + (25.6 if r % 2 else 0) + g, r * 25.6 + g, 51.2 - 2 * g, 25.6 - 2 * g))
    paved('paver2', 1024, RS, 5, ['#c9c3b8', '#bfb8ac', '#d3cdc1', '#b4ab9d'], [35, 30, 20, 15], '#7d776d', 22)
    # garden path: 5 x 5 square pavers per repeat
    RS = [(i * 204.8 + 5, j * 204.8 + 5, 194.8, 194.8) for i in range(5) for j in range(5)]
    paved('gpav2', 1024, RS, 22, ['#efe5d2', '#e6dac4', '#f3ebdb', '#ddd0b8'], [30, 30, 25, 15], '#9a8f7c', 30, dome=.22)

    # asphalt: 6 m repeat, 2048 px; aggregate stones proud of a dark binder
    S = 2048
    agg = sstep(.55, .68, noise(S, 2.2)) * .7 + sstep(.6, .76, noise(S, 4.5)) * .7
    H = np.clip(agg, 0, 1) + noise(S, 40) * .15
    stone = np.clip(agg, 0, 1)
    C = lin('#4d4a46') * (1 - stone[..., None]) + lin('#8f8a82') * (.85 + .3 * noise(S, 2.5))[..., None] * stone[..., None]
    C *= (.9 + .18 * noise(S, 220) + .06 * noise(S, 60))[..., None]          # broad soft tone drift
    track = sstep(.45, .7, noise(S, 160, 600))                              # faint lighter worn bands
    C *= (1 + .06 * track)[..., None]
    C *= ao(H, 3, 1.5)[..., None]
    save('asph2', C, normal(H, 9), np.clip(.93 - .2 * stone + noise(S, 4) * .05, 0, 1), H)

    # plaster: skip-trowel stucco, raised soft splotches
    S = 1024
    n1 = noise(S, 9); n2 = noise(S, 26); n3 = noise(S, 3)
    spl = sstep(.5, .62, n1 * .6 + n2 * .4)
    H = spl * .7 + n3 * .18 + noise(S, 1) * .05
    H = blur(H, .8)
    C = np.ones((S, S, 3)) * lin('#f3ebdc')
    C *= (.95 + .06 * spl + .04 * noise(S, 90))[..., None]
    C *= ao(H, 4, 1.4)[..., None]
    save('plaster2', C, normal(H, 14), np.clip(.9 - .06 * spl, 0, 1), H)

    # Jerusalem stone: 11 courses over 3.05 m, blocks 0.4 - 0.8 m over 3.4 m
    def stone(name, S, wm, hm, rows, gj, ns, nor=True):
        RS = []; px, py = S / wm, S / hm
        for r in range(rows):
            w = R.uniform(.4, .85, 12); cs = np.cumsum(w); k = np.searchsorted(cs, wm) + 1; w = w[:k] * wm / cs[k - 1]
            x = R.uniform(0, wm); y = r * hm / rows
            for ww in w:
                RS.append((x * px + gj, y * py + gj, ww * px - 2 * gj, hm / rows * py - 2 * gj)); x += ww
        H, ID = rects(S, RS, S * .02, .25)
        chis = noise(S, 6) * .55 + noise(S, 2) * .3 + noise(S, 16) * .45
        Hh = np.where(ID >= 0, H * (.72 + .28 * chis), noise(S, 1.5) * .08)
        pal = ['#e9d6b0', '#dfc69c', '#efe2c6', '#d8bf95', '#e4cfa6']
        cols = np.array([lin(pal[R.integers(len(pal))]) for _ in RS]) * (1 + R.uniform(-.06, .06, (len(RS), 1)))
        C = np.where(ID[..., None] >= 0, cols[np.maximum(ID, 0)], lin('#c9bfae'))
        C *= (.93 + .1 * noise(S, 30) + .04 * chis)[..., None]
        C *= ao(Hh, S / 120, 2.4)[..., None]
        save(name, C, normal(Hh, ns) if nor else None, np.clip(.86 + .08 * (1 - Hh), 0, 1) if nor else None)
    stone('stone2', 1024, 3.4, 3.05, 11, 2.2, 22)
    stone('stonew2', 1024, 2.0, 2.0, 8, 2.5, 22, nor=True)

    # roof: 8 rows x 8 barrel tiles per 2.5 m repeat (row 128 px), lower lip rounded, rows overlap
    S = 1024; T = 128
    Y, X = np.mgrid[0:S, 0:S] + .5
    r = (Y // T).astype(int); fy = (Y % T) / T
    xo = (X + (r % 2) * T / 2) % S; c = (xo // T).astype(int); fx = (xo % T) / T
    tid = r * 8 + c
    lipW = .5 - .5 * np.sqrt(np.clip(1 - ((fy - .82) / .18) ** 2, 0, 1)) * (fy > .82)
    inside = np.abs(fx - .5) < .5 - .02 - np.where(fy > .82, (fy - .82) * 1.2, 0)
    barrel = np.sqrt(np.clip(1 - ((fx - .5) / .5) ** 2, 0, 1))
    H = np.where(inside, (.25 + .75 * fy ** .8) * (.55 + .45 * barrel), .05)
    H = blur(H, 1.2)
    pal = np.array([lin(h) for h in ('#c06a44', '#b45f3c', '#c9784f', '#a9573a', '#cf825a')])
    tc = pal[R.integers(len(pal), size=64)] * (1 + R.uniform(-.07, .07, (64, 1)))
    C = tc[tid % 64] * (.9 + .12 * noise(S, 30))[..., None]
    C *= ao(H, 6, 2.2)[..., None]
    save('roof2', C, normal(H, 16), np.clip(.78 + .12 * (1 - H), 0, 1), H)

if __name__ == '__main__': main()
