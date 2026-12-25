# CARLA vehicles (CC BY 4.0, https://bitbucket.org/carla-simulator/carla-content) -> game car GLBs.  python3 convert.py [names] [--lite]
import math, sys, os, re, glob, json, io; import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from uasset import lod0, static, tex
RAW = os.path.join(H, '../../../data/raw/carla/Game/Carla/Static'); OUT = os.environ.get('OUT', os.path.join(H, '../../../www/models'))
from glbx import write, simp, comps
from cars import CARS, FLAT
sys.path.append(os.path.join(H, '..')); from cabins import CAB
def g2(v): return np.array([-v[1], v[2], v[0]]) / 100
def load(c):
    """-> list of [material, P, N, UV0, bone, T]"""
    d = os.path.join(RAW, c['dir']); S, B = lod0(os.path.join(d, c['sk'] + '.uasset')); bp = {b[0]: g2(b[2][4:7]) for b in B}; R = []
    for m, sl, P, N, UV, bo, T in S: R.append([m + ' ' + sl, P, N, UV[:, 0], bo, T])
    for f, bn in c.get('st', []):
        for q in sorted(glob.glob(os.path.join(d, f + '.uasset'))):
            for m, sl, P, N, UV, bo, T in static(q): R.append([m, P + (bp[bn] if bn else 0), N, UV, np.zeros(len(P), int), T])
    return R, bp, B
_tex = tex
def tex(p, size=None):   # decoded pictures are kept in data/raw/carla/cache (the 4096 px sources are slow)
    from PIL import Image
    d = os.path.join(RAW, '../../../cache'); os.makedirs(d, exist_ok=True); f = os.path.join(d, re.sub(r'\W', '_', os.path.relpath(p, RAW)) + '.png')
    if not os.path.exists(f): q = '%s~%d.png' % (f, os.getpid()); _tex(p, 2048).save(q, compress_level=1); os.replace(q, f)
    im = Image.open(f).convert('RGB'); return im if size in (None, 2048) else im.resize((size, size), Image.LANCZOS)
def jpg(im, q=86): b = io.BytesIO(); im.save(b, 'JPEG', quality=q, subsampling=0); return b.getvalue()
def stray(P, N, T):
    """long triangles that hang on finely meshed parts by one edge at most: broken data in the source files"""
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; keep = np.where((np.linalg.norm(P[T] - np.roll(P[T], -1, 1), axis=2).max(1) < .9) | (np.einsum('ijk,ik->ij', N[T], n).min(1) > .6))[0]; _, v = np.unique(np.round(P * 2000).astype(np.int64), axis=0, return_inverse=True); v = v.reshape(-1); n = v.max() + 1
    for _ in range(4):
        q = T[keep]; t = v[q]; e = np.sort(np.stack([t, np.roll(t, -1, 1)], 2), 2); h = e[..., 0] * n + e[..., 1]; _, iv, c = np.unique(h, return_inverse=True, return_counts=True); sh = (c[iv.reshape(h.shape)] > 1).sum(1)
        L = np.linalg.norm(P[q] - np.roll(P[q], -1, 1), axis=2).max(1); s = np.zeros(n); k = np.zeros(n); np.add.at(s, t, L[:, None]); np.add.at(k, t, 1); nb = (s[t] - L[:, None]) / np.maximum(k[t] - 1, 1); bad = (sh <= 1) & (L > .3) & (L > 3.2 * np.maximum(nb.max(1), 1e-3))
        if not bad.any(): break
        keep = keep[~bad]
    return T[keep]
def heb(im, box, txt, col, turn):
    """Hebrew lettering into a texture; box in 1/1000 of the picture, turn = degrees the text is turned in the atlas"""
    from PIL import Image, ImageDraw, ImageFont; k = im.size[0] / 1000; x0, y0, x1, y1 = [int(v * k) for v in box]; w, h = x1 - x0, y1 - y0; w, h = (h, w) if turn % 180 else (w, h); t = txt
    F = ImageFont.truetype(FONT, 200); b = F.getbbox(t); L = Image.new('L', (b[2] - b[0] + 8, b[3] - b[1] + 8)); ImageDraw.Draw(L).text((4 - b[0], 4 - b[1]), t, fill=255, font=F); q = min(w / L.size[0], h / L.size[1]); L = L.resize((max(1, int(L.size[0] * q)), max(1, int(L.size[1] * q))), Image.LANCZOS).rotate(turn, expand=True)
    im.paste(Image.new('RGB', L.size, col), ((x0 + x1 - L.size[0]) // 2, (y0 + y1 - L.size[1]) // 2), L)
def fill(im, L, col):
    from PIL import ImageDraw; k = im.size[0] / 1000; D = ImageDraw.Draw(im)
    for b in L: D.rectangle([v * k for v in b], fill=col)
def ambul(im):
    W, R, B = '#cfcdce', '#a80b0b', '#1226bd'
    fill(im, [(255, 333, 350, 418), (575, 718, 670, 806), (850, 597, 884, 630), (822, 811, 860, 842)], W); fill(im, [(367, 345, 383, 460), (544.5, 716, 560, 829), (818, 574, 886, 592), (829, 786, 891, 804), (749, 888, 852, 904), (656, 288, 760, 304), (798, 415, 884, 431)], R)
    heb(im, (288, 336, 326, 416), 'אמבולנס', R, 90); heb(im, (330, 345, 350, 407), '101', B, 90); heb(im, (601, 722, 640, 804), 'אמבולנס', R, 270); heb(im, (577, 733, 597, 795), '101', B, 270); heb(im, (820, 576, 884, 591), 'לנס', '#fff', 0); heb(im, (831, 788, 889, 803), 'אמבו', '#fff', 0); heb(im, (760, 890, 840, 903), '101', '#fff', 0); return im
def firet(im):
    from PIL import Image; T = [((26, 560, 47, 792), 90), ((451, 580, 473, 792), 270), ((199, 328, 213, 450), 270), ((932, 676, 943, 762), 270)]; N = [((7, 286, 23, 318), 90), ((654, 231, 681, 246), 0), ((721, 141, 744, 156), 180)]
    fill(im, [b for b, _ in T + N], '#050505'); x = np.asarray(im).astype(float); mx, mn = x.max(2), x.min(2); body = np.clip(1 - np.maximum(mx - 90, (mx - mn) * 1.5 - 60) / 40, 0, 1)[..., None]; g = np.clip(mx / 255, 0, .5)[..., None]
    x = x * (1 - body) + body * (np.array([172, 14, 12.]) * (1 - .35 * g) + 40 * g); im = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8))
    for b, a in T: heb(im, b, 'כבאות והצלה', '#fff', a)
    for b, a in N: heb(im, b, '102', '#ffc400', a)
    return im
LIVERY = dict(amb=ambul, fire=firet)
FONT = next((p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(p)), None)
def pics(d, base, sd, sn, lift=1., paint=None):
    """colour with the occlusion baked in, GL normal map, roughness/metalness"""
    from PIL import Image; r = {}
    f = lambda *s: next((q for x in s for q in glob.glob(os.path.join(d, base + x + '.uasset'))), None)
    a = f('_d', '_D', ''); n = f('_n', '_N'); o = f('_orm', '_ormh', '_ORM')
    if a: r['di'] = paint(tex(a, 2048)) if paint else tex(a, 2048)
    if n: im = tex(n, sn); R, G, B = im.split(); r['n'] = jpg(Image.merge('RGB', (R, G.point(lambda v: 255 - v), B)), 88)
    if o:
        im = tex(o, 2048); ao = np.asarray(im)[:, :, 0] / 255.; r['o'] = jpg(im.resize((sn, sn), Image.LANCZOS), 84)
        if a: x = np.asarray(r['di']).astype(float); r['di'] = Image.fromarray(np.clip(x * (.45 + .55 * ao)[:, :, None] ** .6, 0, 255).astype(np.uint8))
    if a: x = np.asarray(r['di']).astype(float) / 255; r['di'] = Image.fromarray((np.clip(.035 + .965 * x ** lift if lift != 1 else x, 0, 1) * 255).astype(np.uint8))
    if a: r['d'] = jpg(r['di'].resize((sd, sd), Image.LANCZOS), 86)
    return r
def cat(L):
    o = 0; Q = [[], [], [], []]
    for P, N, UV, T in L:
        for a, b in zip(Q, (P, N, UV, T + o)): a.append(b)
        o += len(P)
    return weld(*compact(*[np.concatenate(a) for a in Q]))
def dark(h): return 'body'
def build(k):
    import vis; from PIL import Image
    c = CARS[k]; R, bp, B = load(c); d = os.path.join(RAW, c['dir']); mats = {}; W = {}; LIV = c.get('livery')
    for b, p in bp.items():
        if 'heel' in b: W[('f' if p[2] > 0 else 'r') + ('l' if p[0] > 0 else 'r')] = p
    wi = [i for i, b in enumerate(B) if 'heel' in b[0]]; w0 = next(i for i, b in enumerate(B) if 'heel' in b[0] and re.search('Front_?Left', b[0]))
    wv = np.concatenate([r[1][r[4] == w0] for r in R]); tireR = float((wv[:, 1].max() - wv[:, 1].min()) / 2); pc = (wv.min(0) + wv.max(0)) / 2; tireW = float(wv[:, 0].max() - wv[:, 0].min())
    ext = np.concatenate([r[1] for r in R]); lo, hi = ext.min(0), ext.max(0); acc = {}
    TX = c.get('texsize', 1024)
    for m, P, N, UV, bo, T in R:
        if len(T) > (20 if c.get('sta') else 3000): T = stray(P, N, T)
        if (c.get('cut') or c.get('roof')) and not re.search('Licen', m):
            l = np.asarray(comps(P, T)); keep = np.ones(len(T), bool)
            for i in np.unique(l):
                q = P[T[l == i]].reshape(-1, 3); a, b_ = q.min(0), q.max(0); m_ = (a + b_) / 2; s_ = b_ - a
                if any(np.abs(m_ - np.array(p)).max() < .06 for p in c.get('cut', ())) and s_[0] < .33 and s_[1] < .14 or c.get('roof') and a[1] > c['roof']: keep &= l != i
            T = T[keep]
            if not len(T): continue
        t = next((x for x in c.get('tex', []) if re.search(x[0], m)), None); isW = np.isin(bo[T[:, 0]], wi); own = bo[T[:, 0]] == w0; key = 'tx' + re.sub(r'\W', '', os.path.basename(t[1])) if t else re.sub(r'\W', '', m)
        if re.search('Licen', m): key = 'plate'; mats[key] = dict(col='#e8c21c', r=.5)
        elif re.search('GlassInt_blue|GlassExt_S|blueGlass|glassExt_sirens', m): key = 'sirB'; mats[key] = dict(col='#1c4fd8', r=.12, em='#0a1c60')
        elif re.search('GlassInt_red|RedGlass', m): key = 'sirR'; mats[key] = dict(col='#d01a1a', r=.12, em='#500808')
        elif re.search('Glass_?Int', m): continue
        elif re.search('[Gg]lass|Window|reflect|tint', m) and (not re.search('Mustang_details', m) or 'CarGlass' in m): 
            C = P[T].mean(1); lens = ((C[:, 2] > hi[2] - .95) | (C[:, 2] < lo[2] + .75)) & (C[:, 1] < c.get('belt', .62) * hi[1])   # lamp covers stay clear
            mats['glass'] = dict(col='#222528', r=.05); mats['lens'] = dict(col='#e8eef0', r=.04); mats['lensR'] = dict(col='#b01216', r=.08); rl = lens & (C[:, 2] < 0); lens &= ~rl
            lens &= ~((C[:, 1] > .95) & (np.linalg.norm(P[T] - np.roll(P[T], 1, 1), axis=2).max(1) > np.where(np.abs(C[:, 0]) < .62, .1, .5)))   # strips of a windscreen painted like lamps
            if c.get('lampf'): mats['lampF'] = dict(col='#c9d0d4', r=.1, m=.35, em='#202222')
            for q, s in (('glass', ~lens & ~rl), ('lens', lens), ('lensR', rl)):
                if s.any(): acc.setdefault(('body', 'lampF') if q == 'lens' and c.get('lampf') else ('glass', q), []).append((P, N, UV, T[s]))
            continue
        elif re.search('[Ss]iren|Emergency', m): key = 'siren'; mats[key] = dict(col='#b01020', r=.2, em='#300000')
        elif re.search('Lights_|_Light_|M_Light|Emissive_|_lights', m) and not t:
            z = P[T].mean(1)[:, 2]; key = 'lampF'; mats['lampF'] = dict(col='#e6ecef', r=.12, em='#2a2c2c'); mats['lampR'] = dict(col='#8c0f12', r=.18, em='#1c0203')
            for q, s in (('lampF', z > 0), ('lampR', z <= 0)):
                if s.any(): acc.setdefault(('body', q), []).append((P, N, UV, T[s]))
            continue
        elif re.search('Bodywork_[Mm]at|[Bb]ody[Ww]o|CarExterior|NissanBodyWork', m) and not LIV:
            if t and c.get('pt'): mats.setdefault(key, dict(name='paint|paint|mul', col='#ffffff', r=.35, **pics(d, t[1], 1024, 512)))
            else: key = 'paint'; mats[key] = dict(name='paint|paint', col='#ffffff', r=.35)
        elif key not in mats:
            if t: mats[key] = dict(name=key, **pics(d, t[1], TX, TX // 2, c.get('lift', .85), LIVERY.get(k) if re.search('[Bb]odywork', t[1]) else None))
            else:
                q = next(iter(glob.glob(os.path.join(d, '*', re.sub(r'_Mat\d*$|_mat$', '', m) + '.uasset'))), None); f = next(f[1] for f in FLAT if re.search(f[0], m)); mats[key] = dict(col=f[0], r=f[1], m=f[2])
                if q:
                    try: mats[key] = dict(d=jpg(tex(q, 512)), r=.4)
                    except Exception as e: print('  tex', m, e)
        blk = np.zeros(len(T), bool)
        if key == 'paint' and c.get('blk') and t:   # black trim painted in the texture becomes its own material
            x = np.asarray(tex(os.path.join(d, t[1] + '_d.uasset'), 1024)).max(2); u = np.floor((UV[T].mean(1) % 1) * 1024).astype(int); blk = x[u[:, 1], u[:, 0]] < 45; mats['trim'] = dict(col='#0c0d0f', r=.22, m=.1)
            if blk.any(): acc.setdefault(('body', 'trim'), []).append((P, N, UV, T[blk & ~isW]))
        for nm, sel in (('body', ~isW & ~blk), ('wheel', own)):
            if sel.any(): acc.setdefault((nm, key), []).append((P, N, UV, T[sel]))
    G = {q: cat(L) for q, L in acc.items()}
    # one big list for the visibility test
    K = [q for q in G if q[0] != 'wheel']; o = 0; AP = []; AT = []; AI = []
    for i, q in enumerate(K): P, N, UV, T = G[q]; AP.append(P); AT.append(T + o); AI.append(np.full(len(T), i)); o += len(P)
    AP = np.concatenate(AP); AT = np.concatenate(AT); AI = np.concatenate(AI); isg = np.isin(AI, [i for i, q in enumerate(K) if q[0] == 'glass'])
    sw = steer(G, K, c, lo, hi); eye = sw['eye'] if sw else np.array(c['eye']) if 'eye' in c else np.array([.37, hi[1] * .78, -.1]); print(k, 'eye', np.round(eye, 2), 'wheel', sw and np.round(sw['c'], 3), sw and np.round(sw['ax'], 2))
    if sw: unlogo(G, dict(sw, lr=c.get('lr', .062)), mats, TX)
    so = vis.outside(AP, AT) > 1; op = ~isg; thru = np.zeros(len(AT), bool); thru[op] = vis.outside(AP, AT[op]) > 0; cams = [eye + np.array(v) for v in ((0, 0, 0), (0, -.12, .05), (-2 * eye[0], 0, 0), (-eye[0], .02, .1), (-eye[0], 0, -.45), (0, -.05, -.85), (-2 * eye[0], -.05, -.85), (-eye[0], -.4, .35), (-eye[0], -.45, -.5))]
    si = np.zeros(len(AT), bool); si[op] = vis.inside(AP, AT[op], cams, 900) > 0; si |= thru; so = vis.grow(AP, AT, so); si = vis.grow(AP, AT, si & ~so) & ~so; parts = []; st = dict(ext=0, int=0, drop=0, steer=0)
    for i, q in enumerate(K):
        P, N, UV, T = G[q]; a = AI == i; s = sw['sel'].get(q) if sw else None; s = np.zeros(len(T), bool) if s is None else s; bd = badge(P, T, lo, hi, q[1], c.get('bs', .24), c.get('text')); O = so[a] & ~bd; I = si[a]
        if q[0] == 'glass': parts.append(('glass_' + dict(glass='win').get(q[1], q[1]), q[1], P, N, UV, T)); st['ext'] += len(T); continue
        for nm, m in (('body', O & ~s), ('int', I & ~s & ~bd), ('steer', s)):
            if m.any(): parts.append((nm + '_' + q[1][:14], q[1], *compact(P, N, UV, T[m])))
        st['ext'] += (O & ~s).sum(); st['int'] += (I & ~s).sum(); st['steer'] += s.sum(); st['drop'] += (~O & ~I & ~s).sum()
    if c.get('mir'):   # one side of the source mesh is broken: use the good one twice
        def mir(p):
            P, N, UV, T = p[2:6]; sg = c['mir']; x = P[T][..., 0] * sg
            if not (x > .05).any() or not (x < -.05).any(): return p   # a part of one side only
            a = T[x.min(1) >= -1e-4]; b = T[(x.min(1) < -1e-4) & (x.max(1) > 1e-4)]; f = np.array([-1, 1, 1]); return (*p[:2], *compact(np.concatenate([P, P * f]), np.concatenate([N, N * f]), np.concatenate([UV, UV]), np.concatenate([a, b, a[:, ::-1] + len(P)])))
        parts = [mir(p) if p[0].split('_')[0] in ('body', 'glass', 'brake') else p for p in parts]
    if c.get('emb'):   # blank round emblem over a maker's sign that is part of the nose
        y, r, tilt = c['emb']; V = np.concatenate([p[2] for p in parts if p[0].startswith('body')]); q = V[(np.abs(V[:, 0]) < .12) & (np.abs(V[:, 1] - y) < .12)]; mats['emb'] = dict(col='#9a9da0', r=.28, m=.9); parts.append(hubcap(parts, dict(c=np.array([0, y, q[:, 2].max()]), ax=[0, math.sin(tilt), math.cos(tilt)]), r, 'body', 'emb', 'body_emb'))
    for i, p in enumerate(parts):   # number plates: the whole plate picture on each one, right way up (canvas textures: v = 1 is the top)
        if p[1] != 'plate': continue
        uv = np.zeros((len(p[2]), 2))
        for sg in (1, -1):
            q = p[2][:, 2] * sg > 0
            if q.any(): a_, b_ = p[2][q].min(0), p[2][q].max(0); u = (p[2][q, 0] - a_[0]) / (b_[0] - a_[0]); uv[q] = np.c_[u if sg > 0 else 1 - u, (p[2][q, 1] - a_[1]) / (b_[1] - a_[1])]
        parts[i] = (*p[:4], uv, *p[5:])
    if c.get('pol'): parts = police(parts, mats, lo, hi, W, c.get('bar'))
    own_cab = 'c_' + k in CAB
    if c.get('cap') and sw: mats['cap'] = dict(col='#1b1c1f', r=.5); parts.append(hubcap(parts, sw, c['cap']))
    if own_cab:   # these models come with a bare interior: a modelled cabin of their own instead (../cabin.py)
        import cabin; parts = [p for p in parts if p[0].split('_')[0] not in ('int', 'steer') and not re.search(c.get('noint', 'nterior|Seat|seat'), p[1])]; S = CAB['c_' + k]; ca = lambda L: (np.concatenate([p[2] for p in L]), np.concatenate([p[5] + n for p, n in zip(L, np.cumsum([0] + [len(p[2]) for p in L]))]))
        bd = [p for p in parts if p[0].startswith('body')]; C = cabin.build(*ca(bd), *ca([p for p in parts if p[0] == 'glass_win']), dict(wheels=W, span=float(hi[0] - lo[0])), S); I = C['int']; E = C['E']; im, orm, jp = cabin.atlas(S); im.save('/tmp/cv/at_%s.png' % k) if os.path.isdir('/tmp/cv') else 0
        def inner(p):   # what is left of the old interior
            C_ = p[2][p[5]]; c_ = C_.mean(1); door = (not p[1].startswith('paint')) & (np.abs(c_[:, 0]) > .5) & (np.abs(c_[:, 0]) < E.X(c_[:, 1], c_[:, 2]) + .012) & (c_[:, 1] > E.floor + .25) & (c_[:, 1] < E.belt(c_[:, 2]) - .06) & (c_[:, 2] < E.zf - .5) & (c_[:, 2] > E.zr + .3); return (door & bool(c.get('dskin'))) | (np.abs(C_[..., 0]).max(1) < np.minimum(.6, E.X(c_[:, 1], c_[:, 2]) - .11)) & (C_[..., 1].min(1) > E.floor + .06) & (c_[:, 1] < E.Y(c_[:, 0], c_[:, 2]) - .1) & (C_[..., 2].max(1) < E.wz[1] - .16) & (C_[..., 2].min(1) > E.zr + .12)
        parts = [p if not p[0].startswith('body') else (*p[:5], p[5][~inner(p)]) for p in parts]; parts = [p if not p[0].startswith('body') else (*p[:2], *compact(*p[2:])) for p in parts if len(p[5])]
        for p in bd:
            if p[1].startswith('paint'): l = cabin.lining(p[2], p[3], p[5], E, C['box'][0] - .1, E.wz[1] + .1); I = tuple(np.concatenate([a, b + (len(I[0]) if i == 3 else 0)]) for i, (a, b) in enumerate(zip(I, l)))
        mats['txcab'] = dict(di=im, d=jp(im, 85), o=jp(orm.resize((512, 512)), 82)); mats['scr'] = dict(di=im, d=mats['txcab']['d'], r=.2, emt=.55); parts += [('int_cab', 'txcab', *I), ('int_scr', 'scr', *C['scr']), ('steer_cab', 'txcab', *C['steer'])]; eye = C['eye']; sw = dict(c=C['c'], ax=C['ax'])
    if c.get('rim'):   # flat black wheels: keep the tyre, put one of our own rims in it
        from cabtest import read; L_, x_ = read(os.path.join(H, '../../../data/raw/cars0/car_il_%s.glb' % c['rim'])); r_ = next(p for p in L_ if p[0].startswith('wheel')); rk = c.get('rk', .68); mats['rim'] = dict(col=c.get('rimc', '#b4b7ba'), r=.3, m=.7); V = r_[2] * [rk * c.get('rx', .8), rk, rk]
        for q in list(G):
            if q[0] == 'wheel': P, N, UV, T = G[q]; rr = np.hypot(P[:, 1] - pc[1], P[:, 2] - pc[2]) / tireR; T = T[(rr[T].max(1) > rk * .97) & (rr[T].min(1) > rk * .55)]; G[q] = compact(P, N, UV, T) if len(T) else None; G = {a: b for a, b in G.items() if b is not None}; xo = max(xo, P[:, 0].max()) if 'xo' in dir() else P[:, 0].max()
        V[:, 0] += (xo - pc[0]) / tireR - V[:, 0].max() - .06; parts.append(('wheel_rim', 'rim', V, r_[3], np.zeros((len(V), 2)), r_[5]))
    if c.get('well'):   # wheel arches the source leaves open: a dark liner (half a drum and its inner wall) round every wheel
        rw = tireR * c['well']; a_ = np.linspace(-.18, np.pi + .18, 15); V = []; F = []; NN = []
        for w in W.values():
            s_ = np.sign(w[0]); xi, xe = abs(w[0]) - tireW * .5 - .12, abs(w[0]) + tireW * .5 + c.get('wo', -.05); b = len(V)
            for a in a_:
                for x, r1, n_ in ((xe, 1, 0), (xi, 1, 0), (xi, 1, 1), (xi, 0, 1)): V.append((s_ * x, w[1] + np.sin(a) * rw * r1, w[2] + np.cos(a) * rw * r1)); NN.append((s_, 0, 0) if n_ else (0, -np.sin(a), -np.cos(a)))
            for i in range(len(a_) - 1):
                for j in (0, 2):
                    q0 = b + i * 4 + j; q = [q0, q0 + 1, q0 + 5, q0 + 4]
                    for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                        A_ = np.array([V[m] for m in t]); F.append(t if np.dot(np.cross(A_[1] - A_[0], A_[2] - A_[0]), NN[t[0]]) >= 0 else (t[0], t[2], t[1]))
        mats['well'] = dict(col='#0d0e0f', r=.95); parts.append(('body_well', 'well', np.array(V, float), np.array(NN, float), np.zeros((len(V), 2)), np.array(F)))
    for q in G:
        if q[0] == 'wheel': P, N, UV, T = G[q]; parts.append(('wheel_' + q[1][:14], q[1], (P - pc) / tireR, N, UV, T)); st['wheel'] = st.get('wheel', 0) + len(T)
    L = [p for p in parts if p[1] == 'lensR'] or [p for p in parts if p[1] == 'lampR']   # brake lights: a copy of the rear lamps, shown only while braking
    if L and (N_ := L[0][3])[L[0][5]].mean(1)[:, 2].min() < -.05: P, N, UV, T = L[0][2:]; m = N[T].mean(1)[:, 2] < -.05; mats['brk'] = dict(col='#ff2010', r=.3); parts.append(('brake_l', 'brk', *compact(P + N * .004, N, UV, T[m])))
    ex = dict(wheels={a: [float(v) for v in b] for a, b in W.items()}, tireR=tireR, rimR=tireR, tyre=1, tireW=tireW, len=float(hi[2] - lo[2]), span=float(hi[0] - lo[0]), hgt=float(hi[1]), bb=lo.tolist() + hi.tolist(), eye=(eye + [0, .12, 0]).tolist())
    if sw: ex['steer'] = sw['c'].tolist(); ex['steerAxis'] = sw['ax'].tolist()
    for m in mats.values():
        if '|mul' in m.get('name', ''): x = np.asarray(m['di'].resize((512, 512))).reshape(-1, 3).max(1); x = x[x > 40]; h = np.bincount(x, minlength=256).astype(float); h = np.convolve(h, np.ones(9), 'same'); ex['pk'] = float((h.argmax() / 255) ** 2.2); print('  paint base', h.argmax())
    for lite in (0, 1):
        if own_cab: c = dict(c, ni=17000)
        A = {'body': .8, 'int': .8, 'steer': .8, 'wheel': .75, 'brake': 1, 'glass': .7}; tgt = dict(body=c.get('nb', 34000), int=c.get('ni', 30000), wheel=3600, steer=4500, glass=2600)
        if lite: tgt = dict(body=13000, int=9000, wheel=1100, steer=1300, glass=900)
        n = {}; out = []; M = {}
        for p in parts: a = p[0].split('_')[0]; n[a] = n.get(a, 0) + len(p[5])
        Z = simp([(*p[2:], 1 if p[1] == 'plate' else min(1, tgt.get(p[0].split('_')[0], 1e9) / n[p[0].split('_')[0]]), .03 if lite else .012) for p in parts])
        for p, q in zip(parts, Z):
            out.append((p[0], p[1], *q)); m = dict(mats[p[1]])
            if lite:
                m.pop('n', None); m.pop('o', None) if '|mul' in m.get('name', '') else None
                if 'di' in m: m['d'] = jpg(m['di'].resize((512, 512), Image.LANCZOS), 84)
                if 'o' in m: o_ = Image.open(io.BytesIO(m['o'])); m['o'] = jpg(o_.resize((256, 256), Image.LANCZOS), 80)
            M[p[1]] = m
        fn = os.path.join(OUT, 'car_c_' + k + ('_l' if lite else '') + '.glb'); kb = write(fn, out, M, ex); r = {}
        for p in out: a = p[0].split('_')[0]; r[a] = r.get(a, 0) + len(p[5])
        print('  ', os.path.basename(fn), kb, 'KB', sum(r.values()), r, st if not lite else '', len(out), 'meshes', flush=True)
def steer(G, K, c, lo, hi):
    """steering wheel: the ring in front of the driver and everything that sits inside it"""
    best = None
    for q in K:
        if q[0] == 'glass': continue
        P, N, UV, T = G[q]; L = comps(P, T); n = L.max() + 1; C = P[T]; mn = np.full((n, 3), 9.); mx = -mn; np.minimum.at(mn, L, C.min(1)); np.maximum.at(mx, L, C.max(1)); s = mx - mn; m = (mn + mx) / 2; cnt = np.bincount(L)
        ok = (s[:, 0] > .265) & (s[:, 0] < c.get('smax', .56)) & (np.hypot(s[:, 1], s[:, 2]) > .27) & (np.hypot(s[:, 1], s[:, 2]) < c.get('smax', .56)) & (s[:, 1] > .1) & (abs(m[:, 0]) > .2) & (m[:, 0] > 0) & (m[:, 0] < c.get('xs', .62)) & (m[:, 1] > .5) & (m[:, 2] > c.get('zs', -.3)) & (cnt > 60)
        if os.environ.get('DBG'):
            for i in np.where((s.max(1) > .2) & (s.max(1) < .7) & (m[:, 0] > .15) & (m[:, 0] < 1) & (m[:, 1] > .5) & (cnt > 40) & (m[:, 2] > -.3) & (m[:, 2] < 5) & (m[:, 2] > c.get('zs', -.3)))[0]: print('   cand', q[1], np.round(s[i], 2), np.round(m[i], 2), cnt[i])
        for i in np.where(ok)[0]:
            X = np.unique(C[L == i].reshape(-1, 3), axis=0); ct = (X.min(0) + X.max(0)) / 2; u, s_, vt = np.linalg.svd(X - X.mean(0), full_matrices=False); ax = vt[2]; r = np.linalg.norm(np.cross(X - X.mean(0), ax), axis=1); score = -9 if abs(ax[1]) > .97 else (r > r.max() * .75).mean() - s_[2] / s_[0]
            if os.environ.get('DBG'): print('   ring', q[1], round(score, 2), np.round(m[i], 2), np.round(ax, 2))
            if best is None or score > best[0]: best = (score, X.mean(0), ax, r.max(), q)
    if not best or best[0] < c.get('smin', .2): return None
    _, ct, ax, r, _ = best; ax = -ax if ax[2] > 0 else ax; sel = {}   # axis towards the driver
    for q in K:
        if q[0] == 'glass': continue
        P, N, UV, T = G[q]; L = comps(P, T); C = P[T].reshape(-1, 3) - ct; h = C @ ax; rr = np.linalg.norm(C - h[:, None] * ax, axis=1); bad = ((rr > r * 1.03) | (h > .1) | (h < -.09)).reshape(-1, 3).any(1); o = np.bincount(L, bad) == 0; sel[q] = o[L]
    e = ct + ax * .47; e[1] = min(max(ct[1] + .3, ct[1] + .22), hi[1] - .2); e[2] = ct[2] - .47
    return dict(c=ct, ax=ax, sel=sel, eye=e)
def unlogo(G, sw, mats, TX):
    """the maker's sign in the middle of the steering wheel is painted over with the colour around it"""
    from PIL import Image, ImageDraw
    for q, s in sw['sel'].items():
        m = mats[q[1]]
        if 'di' not in m or not s.any(): continue
        P, N, UV, T = G[q]; C = P[T] - sw['c']; h = C @ sw['ax']; r = np.linalg.norm(C - h[..., None] * sw['ax'], axis=2).max(1); a = s & (r < sw.get('lr', .062)); W = m['di'].size[0]
        if not a.any() or not (s & ~a).any(): continue
        x = np.asarray(m['di']); u = np.floor((UV[T[s & ~a]].mean(1) % 1) * W).astype(int); v = x[u[:, 1], u[:, 0]]; col = tuple(int(z) for z in np.percentile(v, 35, axis=0)); im = m['di'].copy(); D = ImageDraw.Draw(im)
        for t in T[a]: D.polygon([tuple((UV[i] % 1 * W).tolist()) for i in t], fill=col, outline=col)
        m['di'] = im; m['d'] = jpg(im.resize((TX, TX), Image.LANCZOS), 86)
def hubcap(parts, sw, r, pre='steer', mk='cap', nm='steer_cap'):
    """plain round cover over the maker's sign, for wheels where the sign is modelled"""
    ax = np.asarray(sw['ax'], float); ax = ax if ax[2] < 0 or pre != 'steer' else -ax; L = [p for p in parts if p[0].startswith(pre)]; V = np.concatenate([p[2] for p in L]) - sw['c']; h = V @ ax; q = np.linalg.norm(V - h[:, None] * ax, axis=1); top = h[(q < r) & (h > -.5)].max(); u = np.cross(ax, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(ax, u)
    for i, p in enumerate(parts):   # the sign itself goes: a cover alone lets it show through
        if not p[0].startswith(pre): continue
        d = p[2] - sw['c']; hh = d @ ax; qq = np.linalg.norm(d - hh[:, None] * ax, axis=1); bad = ((qq < r * .97) & (hh > top - .03))[p[5]].all(1)
        if bad.any() and not bad.all(): parts[i] = (*p[:5], p[5][~bad], *p[6:])
    n = 28; a = np.arange(n) * 2 * np.pi / n; P = []; N = []; T = []
    for k, (rr, z, t) in enumerate([(r, -.012, 0), (r, .002, .2), (r * .93, .005, .6), (r * .6, .0075, .95), (.0005, .0085, 1)]): d = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w; P.append(sw['c'] + ax * (top + z) + d * rr); m = d * (1 - t) + ax * t; N.append(m / np.linalg.norm(m, axis=1)[:, None])
    for k in range(4):
        i = np.arange(n); j = (i + 1) % n; T += [np.c_[k * n + i, k * n + j, k * n + n + i], np.c_[k * n + j, k * n + n + j, k * n + n + i]]
    P, N, T = np.concatenate(P), np.concatenate(N), np.concatenate(T); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = np.where(((f * N[T[:, 0]]).sum(1) < 0)[:, None], T[:, ::-1], T); return (nm, mk, P, N, np.zeros((len(P), 2)), T)
def police(parts, mats, lo, hi, W, bar):
    """white police car: blue bands and Hebrew lettering in a side/bonnet projection (alpha = how much of the picture covers the paint); optional roof lights"""
    from PIL import Image, ImageDraw, ImageFont; S = 1024; im = Image.new('RGBA', (S, S), (255, 255, 255, 0)); D = ImageDraw.Draw(im); L_ = hi[2] - lo[2]; B, R_ = (22, 62, 160, 255), (200, 24, 30, 255); H_ = 380; k = H_ / hi[1]; kz = S / L_; yb = lambda y: H_ - y * k
    zf, zr = W['fl'][2], W['rl'][2]; F = lambda n: ImageFont.truetype(FONT, n)
    def word(t, x, y, h, col, asp, o):   # text of height h (m) centred at pixel x, y; asp = pixels per metre across / up
        f = F(160); b = f.getbbox(t); m = Image.new('L', (b[2] - b[0] + 6, b[3] - b[1] + 6)); ImageDraw.Draw(m).text((3 - b[0], 3 - b[1]), t, fill=255, font=f); q = h * k / m.size[1]; m = m.resize((max(1, int(m.size[0] * q * asp)), max(1, int(h * k))), Image.LANCZOS); im.paste(Image.new('RGBA', m.size, col), (int(x - m.size[0] / 2), int(y - m.size[1] / 2)), m)
    for row, sg in ((0, 1), (1, -1)):   # +x side: the nose is at the right-hand end seen from outside when u = -z
        o = row * H_; u = lambda z: (z - lo[2]) * kz if sg < 0 else (hi[2] - z) * kz; h = hi[1]
        a, b = u(zf + .1), u(zr - .2); D.rectangle([min(a, b), o + yb(h * .40), max(a, b), o + yb(h * .33)], fill=B); D.rectangle([min(a, b), o + yb(h * .32), max(a, b), o + yb(h * .30)], fill=R_)
        n = 14; w = (max(a, b) - min(a, b)) / n
        for i in range(n): D.polygon([(min(a, b) + i * w, o + yb(h * .47)), (min(a, b) + (i + .55) * w, o + yb(h * .47)), (min(a, b) + (i + .85) * w, o + yb(h * .405)), (min(a, b) + (i + .3) * w, o + yb(h * .405))], fill=B)
        word('משטרה', u((zf + zr) / 2 + .25), o + yb(h * .535), h * .1, B, kz / k, o); word('100', u(zr - .1), o + yb(h * .56), h * .075, B, kz / k, o)
    y0 = 2 * H_; bw = S - y0; word('משטרה', 128, y0 + 70, .14 * bw / k, B, 1, 0)   # bonnet tile
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); mats['paint'] = dict(name='paint|paint', col='#ffffff', r=.35, d=b.getvalue()); out = []
    for p in parts:
        if p[1] != 'paint': out.append(p); continue
        P, N, _, T = p[2:]; n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; c = P[T].mean(1); s = np.where((np.abs(n[:, 0]) > .3) & (np.abs(c[:, 0]) > .6), np.sign(c[:, 0]), 0).astype(int); hood = (s == 0) & (np.abs(n[:, 1]) > .7) & (c[:, 2] > zf - .45) & (c[:, 1] > .6); s[hood] = 2; Q = []; o = 0
        for g in (0, 1, -1, 2):
            t = T[s == g]
            if not len(t): continue
            a, nn, _, i = compact(P, N, np.zeros((len(P), 2)), t)
            if g == 0: uv = np.full((len(a), 2), [.9, .99])
            elif g == 2: uv = np.c_[(a[:, 0] / 1.5 + .5) * 256, y0 + np.clip((a[:, 2] - hi[2] + 1.45) / 1.1, .01, .99) * bw] / S
            else: uv = np.c_[(hi[2] - a[:, 2] if g > 0 else a[:, 2] - lo[2]) * kz, (0 if g > 0 else H_) + np.clip(H_ - a[:, 1] * k, 1, H_ - 1)] / S
            Q.append((a, nn, uv, i + o)); o += len(a)
        out.append((*p[:2], *[np.concatenate(q) for q in zip(*Q)]))
    if bar:   # roof bar: black base, blue and red caps
        y, z = bar
        for mk, x0, x1, h0, h1, d in (('trim2', -.6, .6, 0, .035, .15), ('sirB', .06, .58, .035, .12, .13), ('sirR', -.58, -.06, .035, .12, .13)):
            A = []; 
            for q in range(6):
                e = np.zeros(3); e[q // 2] = 1 if q % 2 else -1; u_ = np.roll(np.abs(e), 1); v_ = np.cross(e, u_); C = np.array([(x0 + x1) / 2, y + (h0 + h1) / 2, z]); hs = np.array([(x1 - x0) / 2, (h1 - h0) / 2, d]); A.append((np.array([C + hs * (e + a * u_ + b * v_) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]), np.tile(e, (4, 1)), np.zeros((4, 2)), np.array([[0, 1, 2], [0, 2, 3]]) + 4 * q))
            out.append(('body_' + mk, mk, *[np.concatenate(q) for q in zip(*A)]))
        mats['trim2'] = dict(col='#0c0d0f', r=.4); mats['sirB'] = dict(col='#1c4fd8', r=.12, em='#0a1c60'); mats['sirR'] = dict(col='#d01a1a', r=.12, em='#500808')
    return out
def badge(P, T, lo, hi, key, bs=.24, text=0):
    """maker's badges on the nose and tail: small centred pieces"""
    if key == 'plate': return np.zeros(len(T), bool)
    L = comps(P, T); n = L.max() + 1; C = P[T]; mn = np.full((n, 3), 9.); mx = -mn; np.minimum.at(mn, L, C.min(1)); np.maximum.at(mx, L, C.max(1)); s = mx - mn; m = (mn + mx) / 2
    tx = (s.max(1) < .13) & (abs(m[:, 0]) > .45) & (m[:, 1] > .85) & (m[:, 1] < 1.35) & (m[:, 2] > .7) & (m[:, 2] < 1.9) if text else np.zeros(n, bool)
    ok = tx | (abs(m[:, 0]) < .03) & (s[:, 0] < bs) & (s[:, 0] > .015) & (s[:, 1] < bs) & (s[:, 2] < .16) & ((m[:, 2] > hi[2] - .55) | (m[:, 2] < lo[2] + .4)) & (m[:, 1] > .5) & (m[:, 1] < 1.45); return ok[L]
from glbx import weld, compact
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a[0] != '-']
    for k in A or CARS:
        try: build(k)
        except Exception as e: import traceback; traceback.print_exc()
