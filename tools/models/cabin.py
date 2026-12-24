"""Modelled car cabins: dashboard, dials, screens, steering wheel, seats, door cards, console, headliner - fitted to the measured body and different for every car.
   build(ext, glass, style, wheels...) -> parts for glbx.write. Own work, CC0. All text on screens is Hebrew, no brand names."""
import io, os, math, numpy as np
A = 1024
TILE = dict(cluster=(0, 0, 512, 256), screen=(512, 0, 1024, 320), climate=(0, 256, 512, 352), btn=(0, 352, 256, 416), switch=(256, 352, 512, 416), seatf=(0, 416, 256, 928), seatr=(256, 416, 512, 928), leather=(512, 320, 768, 576), door=(768, 320, 1024, 576),
            soft=(512, 576, 640, 704), hard=(640, 576, 768, 704), carpet=(768, 576, 896, 704), head=(896, 576, 1024, 704), trim=(512, 704, 1024, 768), speaker=(512, 768, 640, 896), vent=(640, 768, 896, 832), chrome=(640, 832, 704, 896), gloss=(704, 832, 768, 896), belt=(768, 832, 896, 896),
            red=(896, 768, 960, 832), mirror=(960, 768, 1024, 832), rubber=(896, 832, 960, 896), wood=(960, 832, 1024, 896), low=(512, 896, 640, 1024), knob=(640, 896, 768, 1024), airbag=(768, 896, 896, 1024), carpet2=(896, 896, 1024, 1024), pocket=(0, 928, 256, 1024), radio=(256, 928, 512, 1024))
BR = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mul(h, k): return tuple(int(min(255, v * k)) for v in (rgb(h) if isinstance(h, str) else h))
# ---------------------------------------------------------------- pictures
def atlas(S):
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    R = np.random.RandomState(S['seed']); im = Image.new('RGB', (A, A), (30, 30, 32)); D = ImageDraw.Draw(im); rough = Image.new('L', (A, A), 170); RD = ImageDraw.Draw(rough); metal = Image.new('L', (A, A), 0); MD = ImageDraw.Draw(metal)
    F = lambda s: ImageFont.truetype(BR, s)
    def surf(t, col, noise, r, sm=1., m=0):
        x0, y0, x1, y1 = TILE[t]; n = R.randn(y1 - y0, x1 - x0); g = np.asarray(Image.fromarray(((n * 40 + 128).clip(0, 255)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(sm))).astype(float) - 128; g /= g.std() + 1e-6
        a = np.array(rgb(col) if isinstance(col, str) else col, float)[None, None] * (1 + noise * g[..., None]); im.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (x0, y0)); RD.rectangle([x0, y0, x1 - 1, y1 - 1], fill=int(r * 255)); MD.rectangle([x0, y0, x1 - 1, y1 - 1], fill=int(m * 255))
    def txt(x, y, s, size, col, anchor='mm'): D.text((x, y), s, font=F(size), fill=col, anchor=anchor)
    s1, s2, st = S['seat'], S['seat2'], S['stitch']
    surf('leather', s1, .014, .55, .8); surf('door', S['doorc'], .014, .6, .8); surf('soft', S['dash'], .03, .82, .7); surf('hard', S['low'], .03, .75, .6); surf('carpet', S['carpet'], .13, .97, .6); surf('carpet2', mul(S['carpet'], .7), .13, .97, .6); surf('head', S['headl'], .012, .95, .6); surf('low', S['low2'], .016, .78, .7)
    surf('chrome', '#b9bdc1', .01, .22, 3, .9); surf('gloss', '#0b0c0e', .02, .12, 3); surf('rubber', '#1b1b1c', .08, .9, 1); surf('red', '#c41d1d', .03, .4, 2); surf('belt', '#26272a', .05, .85, .6); surf('knob', '#17181a', .05, .5, 1); surf('airbag', mul(S['dash'], .95), .02, .72, 1); surf('mirror', '#8fa0ac', .01, .06, 9, .9)
    for i in range(768, 896, 6): D.line([(i, 832), (i, 895)], fill=(20, 21, 23))
    # decor strip
    k = S['trim']; x0, y0, x1, y1 = TILE['trim']
    for t in ('trim', 'wood'):
        a = TILE[t]; w, h = a[2] - a[0], a[3] - a[1]; X, Y = np.meshgrid(np.arange(w), np.arange(h))
        if k == 'wood': g = np.sin(Y * .35 + 3 * np.sin(X * .012 + R.rand() * 6) + 1.2 * np.sin(X * .045)) * .5 + .5; c = np.array([92, 56, 30])[None, None] * (.62 + .5 * g[..., None]) * (1 + .06 * R.randn(h, w, 1)); r, m = .28, 0
        elif k == 'alu': c = np.array([158, 161, 165])[None, None] * (1 + .07 * np.repeat(R.randn(h, 1, 1), w, 1) + .015 * R.randn(h, w, 1)); r, m = .38, .85
        elif k == 'carbon': c = np.array([38, 40, 43])[None, None] * (1 + .55 * (((X // 6 + Y // 6) % 2)[..., None] - .5) * (1 + .4 * np.sin(X + Y))[..., None]); r, m = .2, .1
        elif k == 'body': c = np.ones((h, w, 1)) * np.array(rgb(S['trimc']), float); r, m = .3, .1
        else: c = np.ones((h, w, 1)) * np.array([15, 16, 18.]); r, m = .1, 0
        im.paste(Image.fromarray(c.clip(0, 255).astype(np.uint8)), a[:2]); RD.rectangle([a[0], a[1], a[2] - 1, a[3] - 1], fill=int(r * 255)); MD.rectangle([a[0], a[1], a[2] - 1, a[3] - 1], fill=int(m * 255))
    # seats: centre panel with pleats, holes or cloth, bolsters, piping
    for t, z in (('seatf', 1), ('seatr', 0)):
        surf(t, s1, .014, .55, .8); x0, y0, x1, y1 = TILE[t]; w, h = x1 - x0, y1 - y0; a, b = x0 + int(w * .24), x1 - int(w * .24)
        L = [(a, b)] if z else [(x0 + 18, x0 + 92), (x0 + 100, x0 + 156), (x0 + 164, x1 - 18)]
        for a, b in L:
            n = R.randn(h - 24, b - a, 1); q = np.array(rgb(s2), float)[None, None] * (1 + (.12 if S['seatk'] == 'cloth' else .025) * n); Y, X = np.mgrid[0:h - 24, 0:b - a]
            if S['seatk'] == 'cloth': q *= (1 + .1 * np.sin(X * 1.05)[..., None] * np.sin(Y * 1.05)[..., None]) * np.where(((X // 8 + Y // 8) % 4 == 0)[..., None], S.get('pat', 1.15), 1)
            if S['seatk'] == 'holes': q *= np.where(((X % 6 < 2) & (Y % 6 < 2))[..., None], .5, 1)
            if S['seatk'] == 'diamond': q *= np.where((((X + Y) % 34 < 2) | ((X - Y) % 34 < 2))[..., None], .6, 1) * (1 + .1 * np.sin((X + Y) * .185) * np.sin((X - Y) * .185))[..., None]
            if S['seatk'] in ('pleat', 'holes') and S.get('pl', 46): p = S.get('pl', 46); q *= (.86 + .2 * np.abs(np.sin(Y * np.pi / p)) ** .5)[..., None]
            im.paste(Image.fromarray(q.clip(0, 255).astype(np.uint8)), (a, y0 + 12))
            if S['seatk'] == 'cloth': RD.rectangle([a, y0 + 12, b, y1 - 12], fill=240)
            for x in (a, b):
                D.line([(x, y0), (x, y1)], fill=mul(s1, .4), width=3)
                for y in range(y0, y1, 7): D.line([(x - 5, y), (x - 5, y + 4)], fill=rgb(st), width=2); D.line([(x + 5, y), (x + 5, y + 4)], fill=rgb(st), width=2)
        D.line([(x0, y0 + 256), (x1, y0 + 256)], fill=mul(s1, .5), width=3)
    x0, y0, x1, y1 = TILE['door']
    for i in range(x0, x1, 8): D.line([(i, y0 + 46), (i + 5, y0 + 46)], fill=rgb(st), width=2); D.line([(i, y1 - 46), (i + 5, y1 - 46)], fill=rgb(st), width=2)
    D.line([(x0, y0 + 40), (x1, y0 + 40)], fill=mul(S['doorc'], .5), width=2)
    x0, y0, x1, y1 = TILE['speaker']; surf('speaker', '#17181a', .04, .6, 1)
    for y in range(y0 + 3, y1, 5):
        for x in range(x0 + 3 + (y // 5 % 2) * 2, x1, 5): D.ellipse([x - 1, y - 1, x + 1, y + 1], fill=(52, 54, 57))
    x0, y0, x1, y1 = TILE['vent']; D.rectangle([x0, y0, x1, y1], fill=(9, 9, 10))
    # dials
    x0, y0, x1, y1 = TILE['cluster']; D.rectangle([x0, y0, x1, y1], fill=(7, 8, 11)); RD.rectangle([x0, y0, x1, y1], fill=60); ac = rgb(S['accent']); ck = S['cluster']
    def dial(cx, cy, r, mx, step, val, lab, red=None):
        if ck == 'digital':
            for q in range(18): D.ellipse([cx - r + q, cy - r + q, cx + r - q, cy + r - q], outline=mul(ac, .5 - q * .028))
        else: D.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 17, 20), outline=(150, 154, 160), width=4)
        n = int(mx / step)
        for i in range(n * 2 + 1):
            a = math.radians(135 + 270 * i / (n * 2)); q = i / (n * 2) * mx; c = (230, 40, 34) if red and q >= red else (235, 238, 242); l = 16 if i % 2 == 0 else 9; D.line([(cx + (r - 8) * math.cos(a), cy + (r - 8) * math.sin(a)), (cx + (r - 8 - l) * math.cos(a), cy + (r - 8 - l) * math.sin(a))], fill=c, width=3 if i % 2 == 0 else 1)
            if i % 2 == 0 and (n <= 9 or i % 4 == 0): txt(cx + (r - 38) * math.cos(a), cy + (r - 38) * math.sin(a), '%d' % round(q), 14, c)
        a = math.radians(135 + 270 * val / mx); D.line([(cx, cy), (cx + (r - 20) * math.cos(a), cy + (r - 20) * math.sin(a))], fill=(255, 70, 40) if ck != 'digital' else ac, width=5); D.ellipse([cx - 13, cy - 13, cx + 13, cy + 13], fill=(28, 29, 32)); txt(cx, cy + r * .45, lab, 12, (170, 175, 182))
    if ck in ('analog', 'digital'):
        dial(122, 134, 108, 8, 1, .9, 'סל״ד x1000', 6.5); dial(390, 134, 108, 220, 20, 0, 'קמ״ש'); D.rounded_rectangle([212, 60, 300, 206], 8, fill=(12, 16, 24)); txt(256, 84, S.get('gear', 'P'), 26, ac); txt(256, 116, '24°', 17, (235, 238, 242)); txt(256, 146, 'טווח', 12, (150, 158, 170)); txt(256, 164, '%d ק״מ' % S.get('range', 540), 14, (235, 238, 242)); txt(256, 192, '%d' % (12000 + R.randint(60000)), 13, (190, 196, 204))
    elif ck == 'bar':   # wide flat screen of an electric car
        txt(110, 118, '0', 92, (240, 243, 247)); txt(110, 184, 'קמ״ש', 18, (150, 158, 170)); D.rounded_rectangle([210, 40, 356, 214], 10, fill=(16, 22, 32)); D.polygon([(236, 206), (268, 70), (298, 70), (330, 206)], fill=(52, 58, 68)); D.rectangle([270, 130, 296, 170], fill=ac); txt(436, 84, '%d%%' % (62 + R.randint(35)), 38, ac); D.rounded_rectangle([386, 118, 486, 138], 6, outline=(200, 205, 212), width=2); D.rectangle([390, 122, 456, 134], fill=ac); txt(436, 172, '%d ק״מ' % S.get('range', 390), 20, (235, 238, 242))
    # middle screen: map, music, car or a plain radio
    x0, y0, x1, y1 = TILE['screen']; D.rectangle([x0, y0, x1, y1], fill=(14, 17, 23)); RD.rectangle([x0, y0, x1, y1], fill=50); k = S['screen']
    keep = im.crop((0, 0, x0, 1024))
    if k in ('map', 'split'):
        mx = x1 if k == 'map' else x0 + 330; day = S.get('day', 1); D.rectangle([x0, y0, mx, y1 - 44], fill=(232, 228, 218) if day else (28, 34, 44))
        for _ in range(9): a, b = x0 + R.randint(mx - x0 - 60), y0 + 20 + R.randint(200); D.rectangle([a, b, a + 30 + R.randint(50), b + 20 + R.randint(40)], fill=(205, 224, 190) if day else (32, 52, 46))
        for w, c in ((11, (196, 192, 184) if day else (60, 68, 82)), (7, (255, 255, 255) if day else (84, 94, 112))):
            q = np.random.RandomState(S['seed'] + 1)
            for _ in range(8): a = q.randint(-80, 400); D.line([(x0 + a, y0), (min(mx, x0 + a + q.randint(-60, 160)), y1 - 46)], fill=c, width=w)
            for _ in range(5): a = q.randint(20, 250); D.line([(x0, y0 + a), (mx, y0 + a + q.randint(-40, 40))], fill=c, width=w)
        D.rectangle([x0 - 260, y0, x0 - 1, y1], fill=(7, 8, 11)); keep and im.paste(keep, (0, 0)); D.line([(x0 + 90, y1 - 46), (x0 + 130, y0 + 170), (x0 + 210, y0 + 150), (x0 + 250, y0 + 20)], fill=(48, 120, 246), width=12, joint='curve'); D.polygon([(x0 + 130, y0 + 150), (x0 + 118, y0 + 184), (x0 + 130, y0 + 176), (x0 + 142, y0 + 184)], fill=(30, 90, 220)); D.rounded_rectangle([x0 + 12, y0 + 12, x0 + 196, y0 + 62], 8, fill=(26, 110, 84)); txt(x0 + 104, y0 + 37, S.get('street', 'רחוב הרצל'), 19, (255, 255, 255)); D.rectangle([mx, y0, x1, y1], fill=(14, 17, 23)); D.rectangle([x0, y1 - 44, x1, y1], fill=(14, 17, 23)); txt(x0 + 70, y1 - 22, '14:32', 22, (240, 243, 247)); txt(x0 + 200, y1 - 22, '24°', 20, (240, 243, 247))
        for i in range(4): D.rounded_rectangle([x1 - 210 + i * 50, y1 - 38, x1 - 174 + i * 50, y1 - 6], 7, fill=[(48, 120, 246), (52, 178, 90), (240, 140, 40), (210, 60, 80)][i])
    if k in ('split', 'media'):
        a = x0 + 344 if k == 'split' else x0 + 20; g = [mul(ac, 1 - i / 160) for i in range(130)]
        for i in range(130): D.line([(a, y0 + 24 + i), (a + 130, y0 + 24 + i)], fill=g[i])
        txt(a + 65, y0 + 178, 'גלגלצ', 22, (240, 243, 247)); txt(a + 65, y0 + 206, '91.8 FM', 16, (160, 168, 180)); D.rectangle([a, y0 + 232, a + 130, y0 + 236], fill=(70, 76, 88)); D.rectangle([a, y0 + 232, a + 60, y0 + 236], fill=ac)
    if k == 'media':
        for i, s in enumerate(('רדיו', 'טלפון', 'ניווט', 'מוזיקה', 'רכב', 'הגדרות')): a, b = x0 + 180 + (i % 3) * 108, y0 + 24 + (i // 3) * 122; D.rounded_rectangle([a, b, a + 96, b + 104], 12, fill=(32, 38, 50)); D.ellipse([a + 30, b + 16, a + 66, b + 52], fill=mul(ac, .6 + .1 * i)); txt(a + 48, b + 78, s, 16, (225, 230, 238))
        txt(x0 + 256, y1 - 26, '14:32     24°', 20, (240, 243, 247))
    if k == 'car':
        D.rectangle([x0, y0, x1, y1], fill=(236, 238, 241)); D.rounded_rectangle([x0 + 30, y0 + 60, x0 + 150, y0 + 270], 46, fill=(250, 251, 252), outline=(150, 155, 162), width=3); D.rounded_rectangle([x0 + 46, y0 + 110, x0 + 134, y0 + 230], 20, fill=(60, 66, 74)); txt(x0 + 90, y0 + 32, '%d%%' % (70 + R.randint(25)), 24, (40, 150, 80)); D.rectangle([x0 + 180, y0, x1, y1 - 40], fill=(224, 230, 220))
        for a in range(5): D.line([(x0 + 180, y0 + 40 + a * 56), (x1, y0 + 10 + a * 60)], fill=(255, 255, 255), width=9); D.line([(x0 + 200 + a * 70, y0), (x0 + 230 + a * 62, y1 - 40)], fill=(255, 255, 255), width=9)
        D.line([(x0 + 330, y1 - 42), (x0 + 340, y0 + 150), (x0 + 440, y0 + 60)], fill=(48, 120, 246), width=10); txt(x0 + 100, y1 - 18, '14:32', 18, (40, 44, 50)); txt(x0 + 340, y1 - 18, '22°   רדיו   ניווט   אקלים', 16, (40, 44, 50))
    # climate panel, radio, wheel buttons, window switches
    x0, y0, x1, y1 = TILE['climate']; surf('climate', '#15161a', .03, .35, 1)
    for i in range(8): a = x0 + 100 + i * 40; D.rounded_rectangle([a, y0 + 30, a + 32, y0 + 66], 5, fill=(34, 36, 41), outline=(66, 70, 76)); D.rectangle([a + 11, y0 + 42, a + 21, y0 + 45], fill=(215, 220, 226)); D.ellipse([a + 13, y0 + 50, a + 19, y0 + 56], outline=(215, 220, 226))
    for a, s in ((50, '22°'), (462, '22°')): D.rounded_rectangle([a - 36, y0 + 22, a + 36, y0 + 74], 8, fill=(8, 10, 14)); txt(a, y0 + 48, s, 24, ac)
    x0, y0, x1, y1 = TILE['radio']; surf('radio', '#17181b', .03, .4, 1); D.rounded_rectangle([x0 + 50, y0 + 10, x1 - 50, y0 + 48], 4, fill=(10, 22, 18)); txt(x0 + 128, y0 + 29, '91.8  גלגלצ', 18, (120, 235, 170))
    for i in range(6): D.rounded_rectangle([x0 + 52 + i * 26, y0 + 58, x0 + 74 + i * 26, y0 + 80], 3, fill=(38, 40, 45)); txt(x0 + 63 + i * 26, y0 + 69, str(i + 1), 11, (220, 224, 230))
    for a in (x0 + 26, x1 - 26): D.ellipse([a - 16, y0 + 24, a + 16, y0 + 56], fill=(44, 46, 51), outline=(130, 134, 140), width=2)
    for t in ('btn', 'switch'):
        surf(t, '#17181b', .03, .45, 1); x0, y0, x1, y1 = TILE[t]
        for i in range(4):
            a = x0 + 12 + i * 60; D.rounded_rectangle([a, y0 + 10, a + 50, y1 - 10], 7, fill=(38, 40, 45), outline=(72, 76, 82)); c = (222, 226, 232)
            if t == 'btn': [lambda: (D.polygon([(a + 18, y0 + 22), (a + 18, y0 + 42), (a + 34, y0 + 32)], fill=c)), lambda: (D.line([(a + 16, y0 + 32), (a + 34, y0 + 32)], fill=c, width=3), D.line([(a + 25, y0 + 23), (a + 25, y0 + 41)], fill=c, width=3)), lambda: D.arc([a + 15, y0 + 22, a + 35, y0 + 42], 200, 520, fill=(90, 220, 120), width=4), lambda: D.line([(a + 16, y0 + 32), (a + 34, y0 + 32)], fill=c, width=3)][i]()
            else: D.rectangle([a + 14, y0 + 22, a + 36, y0 + 40], outline=c, width=2); D.line([(a + 14, y0 + 31), (a + 36, y0 + 31)], fill=c)
    x0, y0, x1, y1 = TILE['pocket']; surf('pocket', S['low'], .06, .75, .7); D.rounded_rectangle([x0 + 14, y0 + 10, x1 - 14, y1 - 14], 8, outline=(10, 10, 11), width=3); D.rounded_rectangle([x0 + 108, y0 + 16, x0 + 148, y0 + 28], 4, fill=(120, 124, 130))
    x0, y0, x1, y1 = TILE['knob']; D.ellipse([x0 + 8, y0 + 8, x1 - 8, y1 - 8], fill=(36, 38, 42)); D.line([(x0 + 64, y0 + 14), (x0 + 64, y0 + 40)], fill=(240, 242, 245), width=5)
    j = lambda i, q: (lambda b: (i.save(b, 'JPEG', quality=q, subsampling=0), b.getvalue())[1])(io.BytesIO())
    orm = Image.merge('RGB', (Image.new('L', (A, A), 255), rough, metal)); em = Image.new('RGB', (A, A)); 
    for t in ('cluster', 'screen'): em.paste(im.crop(TILE[t]), TILE[t][:2])
    return im, orm, j
# ---------------------------------------------------------------- geometry
class Geo:
    def __init__(s): s.L = []
    def add(s, P, N, UV, T): s.L.append((np.asarray(P, float), np.asarray(N, float), np.asarray(UV, float), np.asarray(T, int)))
    def out(s):
        o = 0; r = [[], [], [], []]
        for P, N, UV, T in s.L:
            for a, b in zip(r, (P, N, UV, T + o)): a.append(b)
            o += len(P)
        return tuple(np.concatenate(a) for a in r)
def uvin(t, u, v):
    x0, y0, x1, y1 = TILE[t]; e = 1.5; return np.stack([(x0 + e + (x1 - x0 - 2 * e) * np.clip(u, 0, 1)) / A, (y0 + e + (y1 - y0 - 2 * e) * np.clip(v, 0, 1)) / A], -1)
def fold(a): a = np.abs(a) % 2; return np.where(a > 1, 2 - a, a)
def grid(g, P, tile, uv=None, wrap=False, scale=.45):
    """surface through a (m, n, 3) array of points"""
    P = np.asarray(P, float); m, n = P.shape[:2]; Q = np.concatenate([P[:, -2:-1], P, P[:, 1:2]], 1) if wrap else P; du = np.gradient(Q, axis=1); du = du[:, 1:-1] if wrap else du; dv = np.gradient(P, axis=0); N = np.cross(du, dv); l = np.linalg.norm(N, axis=2, keepdims=True); N = N / np.maximum(l, 1e-9)
    bad = l[..., 0] < 1e-9
    if bad.any() and not bad.all(): k = P.reshape(-1, 3)[~bad.reshape(-1)].mean(0); D = P - k; D /= np.linalg.norm(D, axis=2, keepdims=True) + 1e-9; s = np.sign((N * D).sum(2)[~bad].mean()) or 1; N[bad] = D[bad] * s
    if uv is None:
        a = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[m // 2], axis=0), axis=1))]); b = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, n // 2], axis=0), axis=1))]); U, V = np.meshgrid(fold(a / scale), fold(b / scale))
    elif isinstance(uv, tuple): U, V = uv
    else: U, V = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m))
    i = np.arange(m * n).reshape(m, n); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel(); g.add(P.reshape(-1, 3), N.reshape(-1, 3), uvin(tile, U, V).reshape(-1, 2), np.r_[np.c_[a, b, c], np.c_[a, c, d]])
def rot(ax, ay=0, az=0):
    c, s = math.cos, math.sin; X = np.array([[1, 0, 0], [0, c(ax), -s(ax)], [0, s(ax), c(ax)]]); Y = np.array([[c(ay), 0, s(ay)], [0, 1, 0], [-s(ay), 0, c(ay)]]); Z = np.array([[c(az), -s(az), 0], [s(az), c(az), 0], [0, 0, 1]]); return Y @ X @ Z
def rbox(g, c, s, r, tile, M=None, full=None, faces=None, k=None, scale=.45, warp=None):
    """rounded box; `full` = {face: tile} paints a whole tile on one face (+x -x +y -y +z -z = 0..5)"""
    k = k or (2 if min(s) > .055 and r > .015 else 1); h = np.asarray(s, float) / 2; r = min(r, h.min() * .98); M = np.eye(3) if M is None else M
    def ax(i): e = np.sin(np.linspace(0, np.pi / 4, k + 1))[1:] / np.sin(np.pi / 4) * .999; q = h[i] - r; o = q + r * np.tan(np.linspace(0, np.pi / 4, k + 1))[1:]; mid = np.linspace(-q, q, 2 if q * 2 < .25 or warp is None else 6); return np.r_[-o[::-1], mid, o]
    for f in range(6):
        if faces and f not in faces: continue
        d, sg = f // 2, 1 - 2 * (f % 2); u, v = [(2, 1), (0, 2), (0, 1)][d]; a, b = ax(u), ax(v); a = a if sg * (1 if d == 2 else -1 if d == 0 else -1) > 0 else a[::-1]; b = b[::-1]; q = np.zeros((len(b), len(a), 3)); q[..., u] = a[None]; q[..., v] = b[:, None]; q[..., d] = sg * h[d]
        inn = np.clip(q, -(h - r), h - r); n = q - inn; n /= np.linalg.norm(n, axis=2, keepdims=True); p = inn + r * n
        t = (full or {}).get(f); L = np.linspace; U = (q[..., u] - a[0]) / (a[-1] - a[0]); V = (q[..., v] - b[0]) / (b[-1] - b[0])
        if not t: U, V = fold((q[..., u] + .1) / scale), fold((q[..., v] + .1) / scale)
        if warp: p = warp(p)
        p = p @ M.T + c; n = n @ M.T; m_, n_ = p.shape[:2]; i = np.arange(m_ * n_).reshape(m_, n_); A_, B_, C_, D_ = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel(); T = np.r_[np.c_[A_, B_, C_], np.c_[A_, C_, D_]]; P = p.reshape(-1, 3); N = n.reshape(-1, 3)
        if warp: dN = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0)); dN /= np.linalg.norm(dN, axis=2, keepdims=True) + 1e-9; N = (dN * np.sign((dN * n).sum(2, keepdims=True))).reshape(-1, 3)
        fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); fl = (fn * N[T[:, 0]]).sum(1) < 0; T[fl] = T[fl][:, ::-1]; g.add(P, N, uvin(t or tile, U, V).reshape(-1, 2), T)
def tube(g, path, r, tile, k=8, closed=False, scale=.2, flat=1.):
    P = np.asarray(path, float); n = len(P); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); up = np.array([0, 1, 0.]) if abs(T[0][1]) < .9 else np.array([1, 0, 0.]); S = []
    for t in T: s = np.cross(t, up); s /= np.linalg.norm(s) + 1e-9; up = np.cross(s, t); S.append((s, up))
    a = np.linspace(0, 2 * np.pi, k + 1); rr = np.broadcast_to(r, n); Q = np.array([[P[i] + rr[i] * (math.cos(b) * S[i][0] + flat * math.sin(b) * S[i][1]) for b in a] for i in range(n)])
    if closed: Q = np.concatenate([Q, Q[:1]])
    grid(g, Q, tile, wrap=True, scale=scale)
def lathe(g, prof, c, M, tile, k=20, full=False):
    a = np.linspace(0, 2 * np.pi, k + 1); q = np.array([[(r * math.cos(t), h, r * math.sin(t)) for t in a] for r, h in prof]); R = max(p[0] for p in prof); uv = ((q[..., 0] / R / 2 + .5), (q[..., 2] / R / 2 + .5)) if full else None; grid(g, q @ M.T + c, tile, uv, wrap=True, scale=.3)
def quad(g, c, w, h, M, tile): grid(g, np.array([[(-w / 2, h / 2, 0), (w / 2, h / 2, 0)], [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0)]]) @ M.T + c, tile, 'full')
# ---------------------------------------------------------------- the body measured from the inside
class Env:
    def __init__(s, P, T, GP, GT, ex, o):
        from scipy.ndimage import gaussian_filter, distance_transform_edt
        R = np.random.RandomState(1); C = P[T]; ar = np.linalg.norm(np.cross(C[:, 1] - C[:, 0], C[:, 2] - C[:, 0]), axis=1); i = R.choice(len(T), 260000, p=ar / ar.sum()); a, b = R.rand(2, len(i)); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]; q = C[i, 0] + a[:, None] * (C[i, 1] - C[i, 0]) + b[:, None] * (C[i, 2] - C[i, 0]); n = np.cross(C[i, 1] - C[i, 0], C[i, 2] - C[i, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
        G = GP[GT]; gc = G.mean(1); gn = np.cross(G[:, 1] - G[:, 0], G[:, 2] - G[:, 0]); gn /= np.linalg.norm(gn, axis=1)[:, None] + 1e-12; s.hgt = P[:, 1].max(); w = ex['wheels']; s.zf, s.zr = w['fl'][2], w['rl'][2]
        side = np.abs(gn[:, 0]) > .72; V = G[side].reshape(-1, 3); V = V[np.abs(V[:, 0]) > .4]; zc = np.arange(s.zr - .4, s.zf + .2, .1); lo = [(z, np.percentile(V[np.abs(V[:, 2] - z) < .08][:, 1], 3)) for z in zc if (np.abs(V[:, 2] - z) < .08).sum() > 8]; zz, yy = np.array(lo).T; m = (zz < s.zf - .55) & (zz > s.zr + .1); s.bp = np.polyfit(zz[m], yy[m], 1) if m.sum() > 3 else np.array([0, np.median(yy)]); s.bp = np.array([0, o['belt']]) if 'belt' in o else s.bp
        ws = (np.abs(gn[:, 0]) < .6) & (np.abs(gn[:, 1]) > .15) & (gc[:, 2] > 0) & (gc[:, 1] > np.polyval(s.bp, 0) - .25); g_ = G[ws]; lab = s.parts(g_); keep = np.zeros(len(g_), bool)
        for l in np.unique(lab): v = g_[lab == l].reshape(-1, 3); keep[lab == l] = v[:, 0].min() < -.3 and v[:, 0].max() > .3   # the windscreen reaches across the car, lamp covers do not
        g_ = g_[keep] if keep.any() else g_; a, b = R.rand(2, 24, len(g_)); f = a + b > 1; a[f], b[f] = 1 - a[f], 1 - b[f]; W = np.concatenate([g_.reshape(-1, 3), (g_[None, :, 0] + a[..., None] * (g_[None, :, 1] - g_[None, :, 0]) + b[..., None] * (g_[None, :, 2] - g_[None, :, 0])).reshape(-1, 3)]); X = np.linspace(-.62, .62, 9); r = []
        for x in X: k = W[np.abs(W[:, 0] - x) < .1]; j = np.argmax(k[:, 2]) if len(k) else None; r.append((x, k[j, 1], k[j, 2])) if j is not None else None
        r = np.array(r); md = np.median(r[:, 1:], axis=0); r = r[(np.abs(r[:, 1] - md[0]) < .12) & (np.abs(r[:, 2] - md[1]) < .22)]; s.wy = np.polyfit(np.abs(r[:, 0]) ** 2, r[:, 1], 1); s.wz = np.polyfit(np.abs(r[:, 0]) ** 2, r[:, 2], 1); k = W[np.abs(W[:, 0]) < .3]; j = np.argmax(k[:, 1]); s.wt = k[j, 1:]
        s.d = .04; s.y0 = 0; s.z0 = s.zr - .9; ny, nz = int(s.hgt / s.d) + 2, int((s.zf + 1.2 - s.z0) / s.d) + 2; H = np.zeros((ny, nz)); np.maximum.at(H, ((q[:, 1] / s.d).astype(int).clip(0, ny - 1), ((q[:, 2] - s.z0) / s.d).astype(int).clip(0, nz - 1)), np.where((np.abs(q[:, 0]) < ex['span'] / 2 - .01) & (np.abs(n[:, 0]) > .5), np.abs(q[:, 0]), 0)); s.side = s.fil(H, H > .45, 1.6)
        nx = 34; O = np.full((nx, nz), 9.); k = (n[:, 1] > .55) & (q[:, 1] > np.polyval(s.bp, q[:, 2]) + .28); np.minimum.at(O, ((np.abs(q[k, 0]) / s.d).astype(int).clip(0, nx - 1), ((q[k, 2] - s.z0) / s.d).astype(int).clip(0, nz - 1)), q[k, 1]); s.rok = O < 9; s.roof = s.fil(np.where(s.rok, O, 0), s.rok, 1.2)
        b = q[(np.abs(q[:, 0]) < .5) & (np.abs(q[:, 2]) < .6) & (n[:, 1] < -.6) & (q[:, 1] < .6)]; s.floor = o.get('floor', (np.percentile(b[:, 1], 30) + .06) if len(b) > 50 else .28)
    def parts(s, g):
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        _, i = np.unique(np.round(g.reshape(-1, 3) / .002).astype(int), axis=0, return_inverse=True); i = i.reshape(-1, 3); n = i.max() + 1; m = coo_matrix((np.ones(len(i) * 2), (np.r_[i[:, 0], i[:, 1]], np.r_[i[:, 1], i[:, 2]])), (n, n)); return connected_components(m, directed=False)[1][i[:, 0]]
    def fil(s, H, ok, g):
        from scipy.ndimage import gaussian_filter, distance_transform_edt
        i = distance_transform_edt(~ok, return_distances=False, return_indices=True); return gaussian_filter(H[tuple(i)], g)
    def _s(s, M, a, b):
        a = np.clip(a, 0, M.shape[0] - 1.01); b = np.clip(b, 0, M.shape[1] - 1.01); i, j = a.astype(int), b.astype(int); u, v = a - i, b - j; return M[i, j] * (1 - u) * (1 - v) + M[i + 1, j] * u * (1 - v) + M[i, j + 1] * (1 - u) * v + M[i + 1, j + 1] * u * v
    def X(s, y, z): y, z = np.broadcast_arrays(np.asarray(y, float), np.asarray(z, float)); return s._s(s.side, y / s.d - .5, (z - s.z0) / s.d - .5)
    def Y(s, x, z): x, z = np.broadcast_arrays(np.abs(np.asarray(x, float)), np.asarray(z, float)); return s._s(s.roof, x / s.d - .5, (z - s.z0) / s.d - .5)
    def belt(s, z): return np.polyval(s.bp, z)
# ---------------------------------------------------------------- the pieces
def seat(g, x, z, y, S, w=.50, rec=.36, hr=True, tile='seatf', bench=False):
    """cushion + backrest + headrest; (x, y, z) = where one sits"""
    n = 22; th = np.linspace(0, 2 * np.pi, n * 2 + 1); bol = 0 if bench else S.get('bol', .045)
    def sec(hw, t, b):   # closed cross-section: x across, d = towards the person
        c, s = np.cos(th), np.sin(th); X = hw * np.sign(c) * np.abs(c) ** .45; D = t * np.sign(s) * np.abs(s) ** .5; D = D + (s > 0) * (b * np.clip((np.abs(X) / hw - .5) / .5, 0, 1) ** 1.6 - .012 * (1 - np.clip(np.abs(X) / hw / .5, 0, 1) ** 2)); return X, D, np.where(s >= 0, .5 - X / hw / 2, .02)
    def shell(L, f, v0, v1):
        P = []; U = []; V = []
        for t, hw, th_, b in L: X, D, u = sec(hw, th_, b); P.append(f(t, X, D)); U.append(u); V.append(np.full(len(X), v0 + (v1 - v0) * min(max(t, 0), 1)))
        grid(g, np.array(P), tile, (np.array(U), np.array(V)), wrap=True)
    h = w / 2; cap = lambda k: [(.0, .30, .25), (.012, .72, .7), (.05, .95, .95)]
    L = [(0, h * .55, .015, 0), (.01, h * .88, .05, bol * .3), (.05, h * .98, .066, bol * .7), (.2, h, .072, bol), (.5, h, .07, bol), (.8, h * .99, .066, bol * .9), (.95, h * .96, .055, bol * .5), (.99, h * .86, .035, 0), (1, h * .5, .012, 0)]
    dep = .52; shell(L, lambda t, X, D: np.c_[x + X, y - .075 + D + .035 * t - .02 * (t > .93), np.full(len(X), z - .22 + dep * t)], .98, .52)
    bh = S.get('bh', .60) if not bench else .56; c, s_ = math.cos(rec), math.sin(rec); o = np.array([x, y - .05, z - .17])
    L = [(0, h * .6, .02, 0), (.015, h * .9, .05, bol * .4), (.08, h * .97, .062, bol), (.35, h, .062, bol * 1.15), (.65, h * .97, .056, bol), (.85, h * .84, .048, bol * .5), (.96, h * .70, .036, 0), (.995, h * .55, .022, 0), (1, h * .3, .008, 0)]
    def bk(t, X, D): lum = .018 * math.sin(np.pi * min(1, t * 1.6)); a = bh * t; d = D + lum; return np.c_[x + X, o[1] + a * c + d * s_, o[2] - a * s_ + d * c]
    shell(L, bk, .50, .02)
    if hr:
        for q in ((0,) if not bench else (-w * .3, w * .3)):
            t = bh + (.10 if not S.get('fixhr') else .05); M = rot(-rec * .8); rbox(g, (x + q, o[1] + t * c + .01, o[2] - t * s_ + .012), (.27 if not bench else .24, .17 if not bench else .12, .095), .045, 'leather', M, k=3)
            for d in (-.055, .055): tube(g, [(x + q + d, o[1] + (bh - .05) * c, o[2] - (bh - .05) * s_), (x + q + d, o[1] + (t - .02) * c, o[2] - (t - .02) * s_)], .006, 'chrome', 6)
    if not bench:
        for d in (-1, 1): rbox(g, (x + d * (h - .005), y - .12, z - .03), (.035, .085, .42), .012, 'hard')
        rbox(g, (x, y - .17, z + .02), (w * .8, .05, .4), .01, 'rubber'); rbox(g, (x + (1 if x < 0 else -1) * -(h - .02), y - .03, z - .17), (.05, .09, .09), .02, 'hard'); rbox(g, (x - math.copysign(h + .012, x), y + .02, z - .2), (.022, .075, .035), .006, 'red' if S.get('redbuckle', 1) else 'hard')
def wheel(c, ax, S):
    """steering wheel in its own frame: +z towards the driver"""
    g = Geo(); R, r = S.get('wr', .182), .0165; a = np.linspace(0, 2 * np.pi, 41)[:-1]; fl = S.get('dcut', 0); y = np.sin(a) * R; y = np.maximum(y, -R * (1 - .16 * fl)) if fl else y; tube(g, np.c_[np.cos(a) * R, y, 0 * a], r, 'leather', 9, True, .25)
    k = S.get('wheel', 'three'); hub = (.15, .125, .055); sp = dict(three=[(0,), (np.pi,), (-np.pi / 2,)], four=[(.12,), (np.pi - .12,), (-np.pi / 2 - .5,), (-np.pi / 2 + .5,)], two=[(0,), (np.pi,)], six=[(-.05,), (np.pi + .05,), (-np.pi / 2 - .22,), (-np.pi / 2 + .22,)])[k]
    for (t,) in sp:
        d = np.array([math.cos(t), math.sin(t)]); M = rot(0, 0, t); L = R - .055; rbox(g, (d[0] * (.05 + L / 2), d[1] * (.05 + L / 2), -.012), (L, .034 if k != 'six' else .02, .016), .007, S.get('spoke', 'chrome') if abs(d[1]) > .5 or k in ('two', 'six') else 'hard', M)
    for d in (-1, 1): rbox(g, (d * .112, .004, .004), (.07, .042, .018), .008, 'hard', full={4: 'btn'})
    if k == 'classic': pass
    lathe(g, [(.001, .036), (.03, .036), (.055, .03), (.068, .014), (.07, -.02), (.05, -.05)], np.zeros(3), rot(np.pi / 2), 'airbag', 26) if S.get('hub', 'round') == 'round' else rbox(g, (0, -.004, .008), hub, .03, 'airbag', k=3)
    lathe(g, [(.001, .0375), (.013, .0375), (.015, .035)], np.array([0, 0, 0.]), rot(np.pi / 2), 'chrome', 16)
    P, N, UV, T = g.out(); z = np.asarray(ax, float); z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x); M = np.c_[x, y, z]; return P @ M.T + c, N @ M.T, UV, T
def lining_uv(P, E):
    """light headlining above the windows' lower edge, dark plastic below"""
    a = P[:, 1] > E.belt(P[:, 2]) - .03; return np.where(a[:, None], uvin('head', .4, .4), uvin('hard', .4, .4))
def lining(P, N, T, E, z0, z1):
    """inner skin: the outer panels round the cabin once more, 2 cm in and turned round"""
    C = P[T].mean(1); m = (C[:, 2] > z0) & (C[:, 2] < z1) & (C[:, 1] > E.floor + .05) & (np.abs(C[:, 0]) < .95) & ~((C[:, 1] > E.belt(C[:, 2]) + .25) & (np.abs(C[:, 0]) < .5) & (N[T].mean(1)[:, 1] > .6)); u, i = np.unique(T[m], return_inverse=True); p = P[u] - N[u] * .035; return p, -N[u], lining_uv(p, E), i.reshape(-1, 3)[:, ::-1]
def build(P, T, GP, GT, ex, S):
    """-> (interior part, steering wheel part, eye, steering centre, axis)"""
    E = Env(P, T, GP, GT, ex, S); g = Geo(); sc = Geo(); zb = lambda x: np.polyval(E.wz, np.abs(x) ** 2); yb = lambda x: np.polyval(E.wy, np.abs(x) ** 2); fl = E.floor
    ty = yb(0) + S.get('dy', .0); dz = S.get('dz', None); xd = S.get('xd', min(.40, float(E.X(E.belt(0) - .1, 0.)) - .36)); face = zb(0) - S.get('deep', np.clip(zb(0) - .52, .26, .62)); wz = face - .16; eye = np.array([xd, 0, wz - S.get('reach', .50)]); eye[1] = min(float(E.Y(xd, eye[2])) - .155, fl + S.get('eh', 1.0)); wc = np.array([xd, min(eye[1] - .30, ty - .05), wz]); tilt = S.get('tilt', .42); ax = np.array([0, math.sin(tilt), -math.cos(tilt)]); sy = eye[1] - .70; ins = S.get('ins', 0); W = lambda y, z, m=.045: E.X(y, z) - m - ins
    # dashboard: one profile swept across, wrapped around at the doors
    X = np.linspace(-1, 1, 41); prof = [(1.0, .0, 0), (.92, .012, 0), (.55, .03, 0), (.2, .032, 0), (.04, .02, 0), (0, -.005, 0), (-.012, -.035, 0), (.02, -.075, 1), (.03, -.10, 1), (.032, -.165, 2), (.025, -.175, 3), (.01, -.20, 3), (.0, -.28, 3), (.05, -.36, 3), (.3, -.40, 3)]
    hw = float(W(ty - .1, face + .1)); xs = X * hw; dep = lambda x: np.maximum(zb(x) - face + .03, .12)
    hood = lambda x: .02 * np.exp(-((x - xd) / .19) ** 4) if S.get('hood', 1) else 0 * x; st = S.get('stack', .03); cur = lambda x: .05 * (np.abs(x) / hw) ** 3 - st * np.exp(-(x / .17) ** 4)
    rows = []
    for d, h, k in prof:
        zz = face + d * dep(xs) + (cur(xs) if d < .9 else 0); yy = ty + h + (hood(xs) * np.clip(1.15 - d * 1.6, 0, 1) if h > -.04 else 0) + (yb(xs) - yb(0)) * d; rows.append(np.c_[xs, yy, zz])
    rows = np.array(rows); grid(g, rows[:8], 'soft', scale=.5); grid(g, rows[7:9], 'chrome', scale=.6); U, V = np.meshgrid(np.linspace(0, 1, len(xs)), [0, .5, 1]); r9 = np.array([rows[8], (rows[8] + rows[9]) / 2, rows[9]]); grid(g, r9, 'trim', (U, V)); grid(g, rows[9:], 'low' if S.get('two') else 'hard', scale=.5)
    f = lambda x: face + float(cur(np.array(x)))   # face of the dash at x
    # dials behind the wheel
    if S['cluster'] != 'none':
        cw = S.get('cw', .30); M = rot(-.18); cy = ty + S.get('cy', .042); z = f(xd) - .03; rbox(g, (xd, cy - .055, z + .085), (cw + .05, .15, .19), .035, 'soft', M, k=3); quad(sc, (xd, cy - .05, z - .022), cw, cw * .42, rot(-.18) @ rot(0, np.pi), 'cluster')
        for q in (((0, .5),) if S['cluster'] != 'analog' else ((-.25, .22), (.27, .22))): pass
        tube(g, [(xd + cw / 2 * 1.08 * math.cos(t), cy - .05 + (cw * .25) * (abs(math.sin(t)) ** .7) * (1 if math.sin(t) > 0 else -1), z - .024) for t in np.linspace(0, 2 * np.pi, 33)[:-1]], .006, 'gloss', 6, True)
        rbox(g, (xd, cy + .024, z + .012), (cw + .07, .02, .12), .008, 'soft', M)
    # middle: screen, vents, climate, knobs
    sw, sh, sy_ = S.get('sw', .22), S.get('sh', .14), S.get('sy', .0); z = f(0); Mb = rot(-.12) @ rot(0, np.pi)
    if S['screen'] != 'none':
        if S.get('tablet', 1): rbox(g, (0, ty + sy_, z - .025), (sw + .02, sh + .02, .018), .007, 'gloss', rot(-.12), k=2); quad(sc, (0, ty + sy_ + .0012, z - .0349), sw, sh, Mb, 'screen')
        else: rbox(g, (0, ty + sy_ - .03, z + .01), (sw + .03, sh + .03, .05), .012, 'gloss', rot(-.08)); quad(sc, (0, ty + sy_ - .0295, z - .0163), sw, sh, rot(-.08) @ rot(0, np.pi), 'screen')
    else: rbox(g, (0, ty - .125, z + .02), (.2, .075, .05), .006, 'hard', full={5: 'radio'})
    def vent(x, y, z, w, h, rnd, yaw=0):
        M = rot(0, yaw)
        if rnd:
            lathe(g, [(h * .5, 0), (h * .56, .004), (h * .6, 0), (h * .6, -.02)], np.array([x, y, z]), M @ rot(-np.pi / 2), 'chrome', 22); lathe(g, [(.001, -.012), (h * .52, -.012)], np.array([x, y, z]), M @ rot(-np.pi / 2), 'vent', 16)
            for i in (-1, 0, 1): rbox(g, np.array([x, y + i * h * .26, z - .002]), (h * (.95 if i == 0 else .78), .004, .016), .002, 'hard', M @ rot(.3), k=1)
            rbox(g, np.array([x, y, z - .008]), (.012, .018, .012), .004, 'chrome', M, k=1)
        else:
            rbox(g, np.array([x, y, z + .012]), (w + .016, h + .016, .03), .008, 'chrome' if S.get('ventc', 1) else 'gloss', M); rbox(g, np.array([x, y, z - .0035]), (w, h, .004), .001, 'vent', M, k=1); m = max(3, int(h / .014))
            for i in range(m): rbox(g, np.array([x, y + (i - (m - 1) / 2) * h / m, z - .008]), (w * .96, .0035, .014), .0015, 'hard', M @ rot(.35), k=1)
            rbox(g, np.array([x, y, z - .016]), (.02, .012, .012), .004, 'chrome', M, k=1)
    vk = S.get('vent', 'rect'); vy = ty - S.get('vy', .115)
    for d in (-1, 1): x = d * (hw - .115); vent(x, vy + .02, f(x) + .012, .12, .062, vk == 'round', -d * .18)
    if vk == 'round': [vent(x, vy, f(x) + .004, 0, .066, True) for x in ((-.09, 0, .09) if S.get('v3') else (-.07, .07))]
    elif vk == 'slim': pass
    else: [vent(x, vy, f(x) + .004, .10, .055, False) for x in (-.062, .062)]
    if vk != 'slim' or S.get('clim', 1): rbox(g, (0, ty - .20, z + .018), (.26, .055, .05), .008, 'hard', rot(.12), full={5: 'climate'})
    if S.get('knobs', 1): [lathe(g, [(.001, .024), (.017, .024), (.021, .018), (.022, 0)], np.array([x, ty - .255, z + .0]), rot(-np.pi / 2 + .12), 'knob', 20, True) for x in (-.075, 0, .075)[:S.get('kn', 3)]]
    rbox(g, (-.40 * hw / .7, ty - .25, f(-.4) + .035), (.40, .16, .05), .018, 'hard', rot(.1), full={5: 'pocket'})   # glove box
    rbox(g, (xd, ty - .27, f(xd) + .05), (.40, .14, .06), .03, 'low' if S.get('two') else 'hard', rot(.2)); lathe(g, [(.012, .0), (.016, .002), (.017, -.01)], np.array([xd - .235, ty - .2, f(xd) + .0]), rot(-np.pi / 2), 'chrome', 14); [rbox(g, (x, ty + .036, zb(0) - .22), (.10, .004, .03), .002, 'vent', k=1) for x in (-.35, 0, .35)]
    wl = np.linspace(-1, 1, 13); zf_ = face + .46; grid(g, [[(u * float(W(max(y, fl + .1), min(zf_, E.zf - .5), .05)), y, zf_ - .05 * (1 - (y - fl) / (ty - fl))) for u in wl] for y in np.linspace(fl - .02, ty - .06, 5)], 'carpet2', scale=.5)   # bulkhead
    for d in (-1, 1): grid(g, [[(d * (float(E.X(y, zq)) - .055), y, zq) for zq in np.linspace(face - .02, zf_, 5)] for y in np.linspace(fl - .02, ty - .06, 6)], 'hard', scale=.5)
    # column, stalks, pedals
    ax_ = ax / np.linalg.norm(ax); tube(g, [wc - ax_ * .02, wc - ax_ * .13, wc - ax_ * .24], [.034, .045, .055], 'hard', 14)
    for d in (-1, 1): b = wc - ax_ * .055; tube(g, [b + np.array([d * .03, 0, 0]), b + np.array([d * .12, .012, .0]), b + np.array([d * .175, .02, .004])], [.008, .009, .011], 'hard', 8)
    pz = face + .30
    for x, w_, h_ in ((xd - .13, .05, .13), (xd - .02, .085, .06)) + (((xd + .10, .06, .06),) if S.get('manual') else ()): rbox(g, (x, fl + .12, pz), (w_, h_, .012), .004, 'chrome' if S.get('sport') else 'rubber', rot(.5)); tube(g, [(x, fl + .12, pz + .01), (x, fl + .25, pz + .06)], .007, 'hard', 6)
    # floor, tunnel, console, lever
    z1, z2 = E.zr + S.get('rend', .35), face + .42; zs = np.linspace(z1, z2, 14); xs2 = np.linspace(-1, 1, 15); tun = S.get('tun', .11); grid(g, [[(u * min(hw, .72), fl + tun * math.exp(-(u * .72 / .13) ** 4) + max(0, z - face - .12) * .7, z) for u in xs2] for z in zs], 'carpet', scale=.5)
    for x in (-xd, xd): rbox(g, (x, fl + .012, face + .02), (.42, .012, .5), .006, 'carpet2'); rbox(g, (x, fl + .012, eye[2] - .55), (.40, .012, .3), .006, 'carpet2')
    ch = fl + S.get('ch', .27); cz0, cz1 = eye[2] - .28, f(0) + .03
    if S.get('cons', 1):
        cl = cz1 - cz0; rbox(g, (0, (fl + ch) / 2, (cz0 + cz1) / 2), (.20, ch - fl, cl), .02, 'hard', full={}); rbox(g, (0, ch + .002, cz0 + .17), (.19, .075, .32), .028, 'leather', k=3); q = ch + .004; rbox(g, (0, q, cz1 - .22), (.165, .012, .40), .005, 'gloss' if S['trim'] in ('gloss', 'body') else 'trim')
        for d in (-.042, .042): lathe(g, [(.001, -.05), (.034, -.05), (.036, .0), (.041, .003), (.042, -.002)], np.array([d, q + .008, cz0 + .40]), np.eye(3), 'gloss', 18)
        lz = cz1 - .26; k = S.get('gearl', 'auto')
        if k in ('auto', 'manual'): lathe(g, [(.05, 0), (.045, .02), (.024, .05), (.012, .075)], np.array([0, q + .004, lz]), rot(-.15), 'leather', 16); tube(g, [(0, q + .06, lz - .008), (0, q + .13, lz - .02)], .007, 'chrome', 8); rbox(g, (0, q + .155, lz - .022), (.045, .06, .05) if k == 'manual' else (.05, .075, .06), .021, 'leather', k=3); rbox(g, (0, q + .003, lz), (.115, .008, .14), .004, 'chrome')
        elif k == 'dial': lathe(g, [(.001, .034), (.03, .034), (.035, .028), (.036, .0), (.046, .0), (.047, -.004)], np.array([0, q + .006, lz]), np.eye(3), 'chrome', 26); lathe(g, [(.001, .0345), (.028, .0345)], np.array([0, q + .006, lz]), np.eye(3), 'knob', 20, True)
        elif k == 'toggle': rbox(g, (0, q + .016, lz), (.035, .03, .05), .012, 'chrome', rot(-.2), k=3); rbox(g, (0, q + .003, lz - .07), (.10, .008, .035), .003, 'hard', full={2: 'btn'})
        if S.get('hbrake'): tube(g, [(-.055, q + .01, cz0 + .30), (-.055, q + .04, cz0 + .42), (-.055, q + .07, cz0 + .52)], [.012, .014, .016], 'leather', 10); tube(g, [(-.055, q + .07, cz0 + .52), (-.055, q + .073, cz0 + .535)], .009, 'chrome', 8)
        rbox(g, (0, q - .02, cz1 - .06), (.15, .03, .10), .008, 'rubber')
    elif S.get('gearl') in ('auto', 'manual'):
        rbox(g, (0, ty - .33, z - .02), (.16, .06, .12), .02, 'hard'); tube(g, [(0, ty - .30, z - .03), (0, ty - .21, z - .07)], .008, 'chrome', 8); rbox(g, (0, ty - .185, z - .08), (.05, .06, .05), .021, 'leather', k=3)
    # seats
    rz = eye[2] - S.get('row', .86); rr = S.get('rows', 1)
    for x in (-xd, xd): seat(g, x, eye[2] + .13, sy, S, rec=S.get('rec', .38))
    if S.get('bench3'): seat(g, -.03, eye[2] + .13, sy, S, w=.40, hr=True)
    if rr: w2 = float(W(sy + .1, rz + .1, .10)); seat(g, 0, rz + .12, sy + .02, S, w=min(1.36, w2 * 2), rec=.42, tile='seatr', bench=True); rbox(g, (0, sy + .60, rz - .36), (min(1.2, w2 * 1.75), .02, .28), .008, 'hard') if S.get('shelf', 1) else None
    if S.get('bulk'): zz = eye[2] - .42; ys = np.linspace(fl, E.Y(0, zz) - .05, 8); grid(g, [[(u * float(W(min(y, E.belt(zz)), zz, .05) if y < E.belt(zz) + .05 else W(E.belt(zz), zz, .05) - (y - E.belt(zz)) * .28), y, zz) for u in np.linspace(-1, 1, 11)] for y in ys], 'hard')
    # doors, headliner, pillars, belts
    ze = z1 if not S.get('bulk') else eye[2] - .42; zz = np.linspace(ze, face + .16, 24)
    for d in (-1, 1):
        rows = []; H = [0, .12, .30, .42, .55, .62, .70, .88, .97, 1.0]; I = [.10, .08, .06, .05, .045, .062, .06, .05, .04, .02]
        for h, i in zip(H, I): y = fl + .02 + (E.belt(zz) - .012 - fl - .02) * h; rows.append(np.c_[d * (E.X(y, zz) - i - ins), y, zz])
        rows = np.array(rows); grid(g, rows[:4], 'low' if S.get('two') else 'hard', scale=.5); grid(g, rows[3:6], 'door', (np.meshgrid(fold(zz * 1.1), [0, .5, 1])[0], np.meshgrid(zz, [.1, .5, .9])[1])); grid(g, rows[5:7], 'trim', np.meshgrid(fold(zz * .9), [0, 1])[::1] if 0 else (np.meshgrid(fold(zz * .9), [0, 1])[0], np.meshgrid(zz, [0., 1.])[1])); grid(g, rows[6:], 'soft', scale=.5)
        for za in ((eye[2] + .18,) + ((rz + .22,) if rr and not S.get('two_door') else ())):
            y = fl + .02 + (E.belt(za) - fl) * .52; x = d * (float(E.X(y, za)) - .085 - ins); rbox(g, (x, y, za), (.075, .055, .44), .022, 'leather', k=3); rbox(g, (x, y + .029, za + .15), (.05, .008, .11), .003, 'hard', full={2: 'switch'}); yh = fl + .02 + (E.belt(za) - fl) * .76; xh = d * (float(E.X(yh, za + .24)) - .066 - ins); rbox(g, (xh, yh, za + .24), (.016, .028, .12), .007, 'chrome'); rbox(g, (xh + d * .008, yh, za + .24), (.012, .05, .15), .005, 'gloss')
            ys = fl + .14; xs_ = d * (float(E.X(ys, za + .30)) - .105 - ins); lathe(g, [(.001, .004), (.06, .004), (.066, .008), (.075, .004), (.077, -.01)], np.array([xs_, ys + .02, za + .30]), rot(0, 0, d * np.pi / 2), 'speaker', 24, True); rbox(g, (d * (float(E.X(ys, za)) - .115 - ins), ys, za - .02), (.03, .09, .36), .012, 'hard')
        zp = eye[2] - .20; ytop = float(E.Y(.45, zp)) - .10; xb = float(E.X(E.belt(zp), zp)); L = [(d * (xb - .055), E.belt(zp) - .04, zp), (d * (xb - .05), E.belt(zp), zp), (d * (xb - .10), (E.belt(zp) + ytop) / 2 + .05, zp - .01), (d * (float(xb) - .19), ytop, zp - .03)]; q = np.array(L)
        if not S.get('nopil'): Q = np.array([np.linspace(a, b, 5) for a, b in zip(q[:-1], q[1:])]).reshape(-1, 3); grid(g, [[p + np.array([-d * .012 * (1 - u * u), 0, u * .055]) for u in np.linspace(-1, 1, 7)] for p in Q], 'head'); b0 = q[2] + np.array([-d * .03, .08, .02]); rbox(g, b0, (.022, .05, .035), .008, 'hard'); grid(g, [[b0 + (np.array([d * (xb - .13), sy - .02, eye[2] + .0]) - b0) * t + np.array([-d * .02 * math.sin(np.pi * t), 0, u * .024]) for u in (-1, 1)] for t in np.linspace(0, 1, 7)], 'belt', scale=.3)
    X_ = np.linspace(-1, 1, 15); zt = np.linspace(E.zr + S.get('rtop', .25), S.get('ztop', max(eye[2] + .3, E.wt[1] - .01)), 14); ok = lambda x, z: 1; rx = S.get('rx', .52); H = np.array([[(u * rx, float(E.Y(u * rx, z)) - .035 - .02 * abs(u) ** 6, z) for u in X_] for z in zt]); S.get('noroof') or grid(g, H, 'head', scale=.6)
    for d in (-1, 1): x = d * xd; z_ = zt[-1] - .03; y = min(float(E.Y(x, z_)), E.wt[0]) - .036; rbox(g, (x, y, z_ - .05), (.34, .012, .10), .006, 'head', rot(.12)); tube(g, [(d * (rx - .02), float(E.Y(rx - .02, zz_)) - .075 - .02 * math.sin(np.pi * t), zz_) for t, zz_ in zip(np.linspace(0, 1, 7), np.linspace(eye[2] - .1, eye[2] + .12, 7))], .008, 'head', 7)
    zm = zt[-1] + S.get('mz', .03); ym = E.wt[0] - S.get('my', .10); tube(g, [(0, ym + .10, zm + .04), (0, ym + .03, zm + .02), (0, ym, zm)], .008, 'hard', 8); rbox(g, (0, ym, zm - .01), (.235, .062, .026), .012, 'gloss', rot(.12, .12), k=3); quad(g, np.array([0, ym, zm - .0245]), .215, .046, rot(.12, .12) @ rot(0, np.pi), 'mirror'); rbox(g, (0, float(E.Y(0, zt[-1] - .06)) - .05, zt[-1] - .05), (.13, .02, .12), .008, 'head', full={3: 'switch'})
    if not S.get('nopas'): [S['more'](g, sc, locals())] if 'more' in S else None
    L = []
    for P_, N_, U_, T_ in g.L: b = P_[:, 1] < E.belt(P_[:, 2]) - .02; m = E.X(P_[:, 1], P_[:, 2]) - S.get('gap', .012); P_ = P_.copy(); P_[b, 0] = np.clip(P_[b, 0], -m[b], m[b]); q = (P_[:, 2] > zb(P_[:, 0]) - .3) & (P_[:, 1] < yb(P_[:, 0]) + .16); P_[q, 1] = np.minimum(P_[q, 1], yb(P_[q, 0]) + .01 + np.maximum(0, zb(P_[q, 0]) - .06 - P_[q, 2]) * .5); L.append((P_, N_, U_, T_))   # nothing may poke through the body
    g.L = L; return dict(int=g.out(), scr=sc.out(), steer=wheel(wc, ax_, S), eye=eye, c=wc, ax=ax_, E=E, box=(z1, z2, fl))
