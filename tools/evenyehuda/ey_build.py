# Even Yehuda (אבן יהודה) -> src/ext/eydata.js
# Input: Overture Maps extracts (fetch_overture.py: buildings, segments, places, land_use, infrastructure, water, land, division_area)
#        and AWS Terrain Tiles (terrarium z14) in DATA/dem. Overture data © OpenStreetMap contributors (ODbL), Microsoft ML Buildings (ODbL), Overture Maps Foundation.
# Usage: python3 ey_build.py DATA_DIR OUT_JS
import sys, json, math, glob, base64, random, collections
import numpy as np
import pyarrow.parquet as pq
import shapely, shapely.wkb as W
from shapely.geometry import Polygon, LineString, MultiPolygon, Point, box
from shapely.ops import unary_union, nearest_points
from shapely.prepared import prep
from shapely.strtree import STRtree
from PIL import Image

D = sys.argv[1]; OUT = sys.argv[2]
OUT_N = 1 if '--around' in sys.argv else None   # v73: also the real buildings around the town (industrial zone, farms, moshavim), appended after the town's own

LON0, LAT0, XC, ZC = 34.88128, 32.2678, 3400.0, -750.0
PHI = math.radians(LAT0)
KX = 111412.84*math.cos(PHI) - 93.5*math.cos(3*PHI)
KZ = 111132.954 - 559.822*math.cos(2*PHI) + 1.175*math.cos(4*PHI)
BOX = (1650, 5150, -3950, 2450)           # game x0,x1,z0,z1 of the land patch
def P(lon, lat): return (XC+(lon-LON0)*KX, ZC-(lat-LAT0)*KZ)
def proj(g): return shapely.transform(g, lambda a: np.column_stack([XC+(a[:,0]-LON0)*KX, ZC-(a[:,1]-LAT0)*KZ]))
def rd(n): return pq.read_table(f'{D}/{n}.parquet').to_pylist()

NAMES = []; NI = {}
def nm(s):
    if not s: return -1
    s = s.strip()
    if s not in NI: NI[s] = len(NAMES); NAMES.append(s)
    return NI[s]
def heb(names):
    if not names: return None
    p = names.get('primary'); c = dict(names.get('common') or {})
    for k in ('he', 'iw'):
        if c.get(k): return c[k]
    return p

# ------------------------------------------------------------------ city boundary
div = [r for r in rd('division_area') if (r['names'] or {}).get('primary') == 'אבן יהודה'][0]
EY = proj(W.loads(div['geometry']))
EYb = EY.buffer(25); EYP = prep(EYb)
LANDBOX = box(BOX[0]+30, BOX[2]+30, BOX[1]-30, BOX[3]-30)

# ------------------------------------------------------------------ elevation (terrarium z14), gaussian smoothed, 20 m grid
z = 14
T = {}
for f in glob.glob(f'{D}/dem/*.png'):
    X, Y = map(int, f.split('/')[-1][:-4].split('_'))
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
    T[(X, Y)] = a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768
def dem(lon, lat):
    n = 2**z; x = (lon+180)/360*n; y = (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
    X, Y = int(x), int(y); px = (x-X)*256-.5; py = (y-Y)*256-.5
    i0, j0 = int(math.floor(px)), int(math.floor(py)); fx, fy = px-i0, py-j0
    def g(i, j):
        XX, YY = X, Y
        if i < 0: XX -= 1; i += 256
        if i > 255: XX += 1; i -= 256
        if j < 0: YY -= 1; j += 256
        if j > 255: YY += 1; j -= 256
        t = T.get((XX, YY)); return t[j, i] if t is not None else 20.0
    return (g(i0, j0)*(1-fx)+g(i0+1, j0)*fx)*(1-fy) + (g(i0, j0+1)*(1-fx)+g(i0+1, j0+1)*fx)*fy
S = 20
NX = int((BOX[1]-BOX[0])/S)+1; NZ = int((BOX[3]-BOX[2])/S)+1
Hf = np.zeros((NZ, NX))
for j in range(NZ):
    for i in range(NX):
        x = BOX[0]+i*S; zz = BOX[2]+j*S
        lon = LON0+(x-XC)/KX; lat = LAT0-(zz-ZC)/KZ
        Hf[j, i] = dem(lon, lat)
def gblur(a, sig):
    r = int(sig*3); k = np.exp(-np.arange(-r, r+1)**2/(2*sig*sig)); k /= k.sum()
    a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='edge'), k, 'valid'), 1, a)
    return np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode='edge'), k, 'valid'), 0, a)
Hs = gblur(Hf, 1.8)                     # sigma 36 m: removes tree/roof bumps of the surface model
H0 = math.floor(Hs.min()); Q = .25
assert (Hs.max()-H0)/Q < 255, Hs.max()
dem8 = np.clip(np.round((Hs-H0)/Q), 0, 255).astype(np.uint8)
def hAt(x, zz):
    fi = (x-BOX[0])/S; fj = (zz-BOX[2])/S
    i = min(max(int(fi), 0), NX-2); j = min(max(int(fj), 0), NZ-2); fx = fi-i; fy = fj-j
    g = lambda a, b: H0 + dem8[b, a]*Q
    return (g(i, j)*(1-fx)+g(i+1, j)*fx)*(1-fy) + (g(i, j+1)*(1-fx)+g(i+1, j+1)*fx)*fy

# ------------------------------------------------------------------ roads
RCLS = ['trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'track', 'path', 'footway', 'cycleway', 'pedestrian', 'steps', 'unknown', 'motorway', 'bridleway']
RW = [14, 11, 10, 8.5, 6.6, 6, 5.5, 4.4, 3.4, 1.8, 2.2, 2.4, 5, 2, 5, 16, 2]
ROADS = []
for r in rd('segment'):
    if r['subtype'] != 'road': continue
    g = proj(W.loads(r['geometry']))
    if not g.intersects(LANDBOX): continue
    g = g.intersection(LANDBOX)
    if g.is_empty: continue
    parts = [g] if g.geom_type == 'LineString' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'LineString']
    c = r['class'] or 'unknown'
    if c not in RCLS: c = 'unknown'
    ci = RCLS.index(c)
    n = heb(r['names'])
    for p in parts:
        if p.length < 1: continue
        ROADS.append({'c': ci, 'n': n, 'g': p.simplify(.4)})
print('roads', len(ROADS))
DRIVE = {0, 1, 2, 3, 4, 5, 6, 7, 14, 15}
drv = [R for R in ROADS if R['c'] in DRIVE]
def buf(R, extra=0): return R['g'].buffer(RW[R['c']]/2+extra, cap_style=1, join_style=1, quad_segs=3)
ASPH = unary_union([buf(R) for R in drv]).simplify(.3)
DIRT = unary_union([buf(R) for R in ROADS if R['c'] in (8, 9, 16)]).difference(ASPH).simplify(.3)
PAVE = unary_union([buf(R) for R in ROADS if R['c'] in (10, 11, 12, 13)]).difference(ASPH).simplify(.3)

# ------------------------------------------------------------------ land use, water, land
LCLS = ['park', 'playground', 'pitch', 'school', 'meadow', 'farmland', 'forest', 'cemetery', 'nature_reserve', 'construction', 'grass', 'dog_park', 'industrial', 'retail', 'residential', 'track', 'religious', 'pedestrian', 'works', 'orchard', 'vineyard', 'garden', 'recreation_ground', 'parking', 'commercial', 'allotments', 'brownfield', 'greenfield', 'village_green', 'wood', 'scrub', 'other']
LU = []
for r in rd('land_use') + rd('land'):
    g = proj(W.loads(r['geometry']))
    if g.geom_type not in ('Polygon', 'MultiPolygon') or not g.intersects(LANDBOX): continue
    g = g.intersection(LANDBOX)
    c = r['class']; c = c if c in LCLS else 'other'
    if c == 'land': continue
    for p in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
        if p.geom_type != 'Polygon' or p.area < 30: continue
        LU.append({'c': LCLS.index(c), 'n': heb(r['names']), 'g': p.simplify(.8)})
print('landuse', len(LU), collections.Counter(LCLS[l['c']] for l in LU))
RESP = prep(unary_union([l['g'] for l in LU if LCLS[l['c']] == 'residential' and l['g'].area < 3e6]).buffer(5)) if OUT_N else None   # v73: neighbouring residential areas (Kfar Netter...) get sidewalks too
# sidewalks: inside the town, along streets that have them
INDZ = box(4250, -2830, 4800, -2150)   # v73: the northern industrial zone (outside the municipal border) gets sidewalks too
SWR = [R for R in drv if R['c'] in (1, 2, 3, 4, 5, 6) and (EYP.intersects(R['g']) or (OUT_N and (INDZ.intersects(R['g']) or RESP.intersects(R['g']))))]
SWALK = unary_union([R['g'].buffer(RW[R['c']]/2+2.3, cap_style=2, join_style=2) for R in SWR]).difference(ASPH.buffer(.02))
WAT = []; STREAM = []
for r in rd('water'):
    g = proj(W.loads(r['geometry']))
    if not g.intersects(LANDBOX): continue
    g = g.intersection(LANDBOX); c = r['class']
    if g.geom_type in ('Polygon', 'MultiPolygon'):
        for p in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
            if p.area > 4: WAT.append({'c': 1 if c == 'swimming_pool' else 0, 'n': heb(r['names']), 'g': p.simplify(.3)})
    elif g.geom_type in ('LineString', 'MultiLineString'):
        for p in (g.geoms if g.geom_type == 'MultiLineString' else [g]):
            STREAM.append({'c': 1 if c in ('canal', 'drain', 'ditch') else 0, 'n': heb(r['names']), 'g': p.simplify(1)})

# ------------------------------------------------------------------ places (POIs)
PL = []
for r in rd('place'):
    g = proj(W.loads(r['geometry']))
    if not EYP.contains(g): continue
    if (r['confidence'] or 0) < .45: continue
    n = heb(r['names'])
    if not n: continue
    PL.append({'cat': r['basic_category'] or ((r['taxonomy'] or {}).get('primary')) or '', 'n': n, 'p': g, 'conf': r['confidence']})
print('places', len(PL))
INF = []
for r in rd('infrastructure'):
    g = proj(W.loads(r['geometry']))
    if not g.intersects(LANDBOX): continue
    INF.append({'c': r['class'], 's': r['subtype'], 'g': g, 'n': heb(r['names'])})

# ------------------------------------------------------------------ buildings
BL = []; BLO = []
for r in rd('building'):
    g = proj(W.loads(r['geometry']))
    if g.geom_type == 'MultiPolygon': g = max(g.geoms, key=lambda q: q.area)
    if g.geom_type != 'Polygon': continue
    ins = EYP.contains(g.centroid)
    if not ins and (OUT_N is None or not LANDBOX.buffer(-40).contains(g) or g.area < 15): continue
    if g.area < 6: continue
    g = Polygon(g.exterior).simplify(.25)
    if not g.is_valid: g = g.buffer(0)
    if g.geom_type != 'Polygon' or g.area < 6: continue
    g = shapely.geometry.polygon.orient(g, 1)
    (BL if ins else BLO).append({'out': not ins, 'g': g, 'cls': r['class'], 'sub': r['subtype'], 'n': heb(r['names']), 'h': r['height'], 'fl': r['num_floors'],
               'src': r['sources'][0]['dataset'] if r['sources'] else ''})
NIN = len(BL); BL += BLO
print('buildings', NIN, '+ around', len(BLO))
bt = STRtree([b['g'] for b in BL])
LUt = STRtree([l['g'] for l in LU])
def lu_at(pt, classes):
    for i in LUt.query(pt):
        l = LU[i]
        if LCLS[l['c']] in classes and l['g'].contains(pt): return l
    return None
# POIs onto buildings
for p in PL:
    best = None; bd = 22
    for i in bt.query(p['p'].buffer(22)):
        d = BL[i]['g'].distance(p['p'])
        if d < bd: bd = d; best = i
    p['b'] = best
    if best is not None: BL[best].setdefault('pois', []).append(p)
rng = random.Random(61)
SCHOOLW = ['school', 'בי"ס', 'בית ספר', 'ביה"ס', 'חטיבת', 'תיכון', 'יסודי', 'בית חינוך']
dt = STRtree([R['g'] for R in drv])
KIND = ['house', 'apartments', 'school', 'public', 'commercial', 'industrial', 'shed', 'sports', 'greenhouse', 'kindergarten']
for k, b in enumerate(BL):
    g = b['g']; A = g.area; c = g.centroid
    mr = g.minimum_rotated_rectangle; fill = A/max(mr.area, 1)
    xs, zs = mr.exterior.coords.xy
    e1 = math.hypot(xs[1]-xs[0], zs[1]-zs[0]); e2 = math.hypot(xs[2]-xs[1], zs[2]-zs[1])
    ang = math.atan2(zs[1]-zs[0], xs[1]-xs[0])
    kind = 'house'; n = b['n']
    names = [p['n'] for p in b.get('pois', [])]; cats = [p['cat'] or '' for p in b.get('pois', [])]
    lus = lu_at(c, ('school',)); lua = lu_at(c, ('farmland', 'meadow', 'orchard', 'greenfield', 'allotments'))
    lui = lu_at(c, ('industrial', 'works', 'retail', 'commercial'))
    txt = ' '.join([n or ''] + names)
    if b['cls'] in ('school',) or lus or any(w in txt for w in SCHOOLW): kind = 'school'
    if any('preschool' in ct or 'kindergarten' in ct for ct in cats) and A < 400: kind = 'kindergarten'
    if b['cls'] in ('apartments',): kind = 'apartments'
    if b['cls'] in ('retail', 'commercial') or b['sub'] == 'commercial' or 'קניון' in txt: kind = 'commercial'
    if b['sub'] in ('civic', 'religious', 'entertainment') or any(w in txt for w in ('מוזיאון', 'אודיטוריום', 'מרכז קהילתי', 'ספרייה', 'קולנוע', 'בית כנסת', 'מועצה')): kind = 'public'
    if 'ספורט' in txt or 'sport' in txt.lower(): kind = 'sports'
    if kind == 'house' and lui: kind = 'commercial' if LCLS[lui['c']] in ('retail', 'commercial') else 'industrial'
    if kind == 'house' and lua and A > 300: kind = 'greenhouse' if fill > .8 else 'industrial'
    if kind == 'house' and A > 900: kind = 'industrial' if fill > .75 else 'public'
    if kind == 'house' and A < 22: kind = 'shed'
    if kind == 'house' and cats and any(x in ' '.join(cats) for x in ('store', 'restaurant', 'eatery', 'cafe', 'coffee', 'bar', 'shop', 'service', 'clinic', 'gym', 'bank', 'pharmacy', 'bakery', 'dealer')) and A > 120: kind = 'commercial'
    if kind == 'house' and A > 420 and fill > .7: kind = 'apartments'
    if b.get('out') and 4250 < c.x < 4800 and -2830 < c.y < -2150 and A > 40: kind = 'industrial' if A > 700 else 'commercial'   # v73: northern industrial zone (photos: grey halls, office blocks)
    # floors
    r_ = rng.random()
    fl = {'house': 1 if A < 70 and r_ < .5 else (2 if r_ < .85 else 1), 'apartments': 4 if A < 700 else 5, 'school': 2 if r_ < .6 else 3, 'public': 2,
          'commercial': 2 if A < 1500 else 3, 'industrial': 1, 'shed': 1, 'sports': 1, 'greenhouse': 1, 'kindergarten': 1}[kind]
    if b['fl']: fl = int(b['fl'])
    h = {'industrial': 7.5, 'sports': 9.5, 'greenhouse': 4.2, 'shed': 2.5}.get(kind, fl*3.05+.4)
    if b['h']: h = float(b['h'])
    roof = 0
    if kind == 'house' and fill > .86 and rng.random() < .52 and min(e1, e2) < 16: roof = 1
    if kind == 'kindergarten' and fill > .86 and rng.random() < .6: roof = 1
    # door: boundary point nearest the closest drivable road
    best = None; bd = 1e9
    for i in dt.query(g.buffer(60)):
        d = drv[i]['g'].distance(g)
        if d < bd: bd = d; best = i
    if best is not None:
        p1, p2 = nearest_points(g.exterior, drv[best]['g']); dp = (p1.x, p1.y)
        # move the door to the middle of that wall edge
        cs = list(g.exterior.coords); be = None; bdd = 1e9
        for a_, b_ in zip(cs, cs[1:]):
            dd = LineString([a_, b_]).distance(p1)
            if dd < bdd and math.hypot(b_[0]-a_[0], b_[1]-a_[1]) > 2.2: bdd = dd; be = (a_, b_)
        if be:
            (ax, az), (bx_, bz) = be; L = math.hypot(bx_-ax, bz-az)
            t = ((p1.x-ax)*(bx_-ax)+(p1.y-az)*(bz-az))/(L*L); t = min(max(t, 1.4/L), 1-1.4/L)
            dp = (ax+(bx_-ax)*t, az+(bz-az)*t)
    else: dp = (c.x, c.y)
    nmi = n or (names[0] if names and kind != 'house' else None)
    b.update(kind=kind, fl=fl, hh=h, roof=roof, door=dp, rect=(mr.centroid.x, mr.centroid.y, e1, e2, ang), nmi=nmi, A=A)
print(collections.Counter(b['kind'] for b in BL))

# shop signs: every POI that sits on a non-house building (or a house with a strong business) gets a facade sign
SIGNS = []
for p in PL:
    if p['b'] is None: continue
    b = BL[p['b']]
    if b['kind'] in ('house',) and (p['conf'] or 0) < .9: continue
    SIGNS.append((p['b'], p['n'], p['cat']))
print('signs', len(SIGNS))

# junctions (3+ drivable ends) for crosswalks and street-name signs
ends = collections.Counter()
for R in drv:
    cs = R['g'].coords
    for q in (cs[0], cs[-1]): ends[(round(q[0]), round(q[1]))] += 1
JUN = [k for k, v in ends.items() if v >= 3 and EYP.contains(Point(k))]
print('junctions', len(JUN))

# ------------------------------------------------------------------ encode
def ring(cs, q=10):
    o = []; px = py = 0
    for x, y in cs[:-1] if cs[0] == cs[-1] else cs:
        X = int(round((x-BOX[0])*q)); Y = int(round((y-BOX[2])*q)); o += [X-px, Y-py]; px, py = X, Y
    return o
def polys(g):
    if g.is_empty: return []
    ps = g.geoms if hasattr(g, 'geoms') else [g]
    o = []
    for p in ps:
        if p.geom_type != 'Polygon' or p.area < .5: continue
        o.append([ring(list(p.exterior.coords))] + [ring(list(h.coords)) for h in p.interiors if Polygon(h).area > .5])
    return o
dmx = lambda v: int(round((v)*10))
out = {
    'v': 1, 'o': [LON0, LAT0, XC, ZC, KX, KZ], 'box': BOX,
    'dem': {'s': S, 'nx': NX, 'nz': NZ, 'h0': H0, 'q': Q, 'd': base64.b64encode(dem8.tobytes()).decode()},
    'N': None,
    'B': [[KIND.index(b['kind']), b['fl'], int(round(b['hh']*10)), b['roof'], nm(b['nmi']), dmx(b['door'][0]-BOX[0]), dmx(b['door'][1]-BOX[2]),
           [dmx(b['rect'][0]-BOX[0]), dmx(b['rect'][1]-BOX[2]), dmx(b['rect'][2]), dmx(b['rect'][3]), int(round(b['rect'][4]*1000))] if b['roof'] else 0,
           ring(list(b['g'].exterior.coords))] for b in BL],
    'R': [[R['c'], nm(R['n']), ring(list(R['g'].coords))] for R in ROADS],
    'RA': polys(ASPH), 'RD': polys(DIRT), 'RP': polys(PAVE), 'SW': polys(SWALK.simplify(.3)),
    'L': [[l['c'], nm(l['n']), polys(l['g'])] for l in LU],
    'W': [[w['c'], nm(w['n']), polys(w['g'])] for w in WAT],
    'WS': [[s['c'], nm(s['n']), ring(list(s['g'].coords))] for s in STREAM],
    'P': [[p['cat'], nm(p['n']), dmx(p['p'].x-BOX[0]), dmx(p['p'].y-BOX[2]), -1 if p['b'] is None else p['b']] for p in PL],
    'S': [[bi, nm(n), c] for bi, n, c in SIGNS],
    'I': [[i['c'], nm(i['n']), dmx(i['g'].centroid.x-BOX[0]), dmx(i['g'].centroid.y-BOX[2])] for i in INF if i['g'].geom_type == 'Point'],
    'J': [[dmx(x-BOX[0]), dmx(y-BOX[2])] for x, y in JUN],
    'EY': polys(EY.simplify(3)),
    'NIN': NIN,
    'RC': RCLS, 'RW': RW, 'LC': LCLS, 'K': KIND,
}
out['N'] = NAMES
js = '/* Even Yehuda (אבן יהודה) real map data, generated by tools/evenyehuda/ey_build.py.\n   Data © OpenStreetMap contributors (ODbL) via Overture Maps Foundation; buildings also from Microsoft ML Building Footprints (ODbL);\n   elevation from AWS Terrain Tiles (Mapzen terrarium; SRTM/public domain sources). */\nconst EYD=' + json.dumps(out, ensure_ascii=False, separators=(',', ':'), default=lambda o: o.item() if hasattr(o, 'item') else str(o)) + ';\n'
open(OUT, 'w', encoding='utf-8').write(js)
print('wrote', OUT, len(js)//1024, 'KB')
