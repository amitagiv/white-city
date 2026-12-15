# v77: every business in Even Yehuda on its real spot + a house-number plate on every building.
# Inputs: src/ext/eydata.js (buildings, roads, names), Overture places (place.parquet from fetch_overture.py; Meta/Microsoft/AllThePlaces,
# CDLA-Permissive-2.0), optional OSM addresses (data/raw/osm/ey_osm.json, ODbL). Output: src/ext/eybiz.js (EYBIZ).
import json, re, math, sys, collections, hashlib
import pyarrow.parquet as pq, shapely.wkb as W
from shapely.geometry import Polygon, Point, LineString
from shapely.strtree import STRtree
ROOT = '/home/user/white-city/'
PLACES = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/ey/place.parquet'
s = open(ROOT+'src/ext/eydata.js', encoding='utf8').read(); i = s.index('const EYD=')+10; D = json.JSONDecoder().raw_decode(s[i:])[0]
LON0, LAT0, XC, ZC, KX, KZ = D['o']; BX, BZ = D['box'][0], D['box'][2]; NM = D['N']; NIN = D['NIN']; KIND = D['K']
def dec(r):
    o = []; x = z = 0
    for k in range(0, len(r), 2): x += r[k]; z += r[k+1]; o.append((BX+x/10, BZ+z/10))
    return o
def geo(lon, lat): return XC+(lon-LON0)*KX, ZC-(lat-LAT0)*KZ
EYP = Polygon(dec(D['EY'][0][0]))
BL = []
for bi, b in enumerate(D['B']):
    P = Polygon(dec(b[8]))
    if not P.is_valid: P = P.buffer(0)
    BL.append({'i': bi, 'k': KIND[b[0]], 'P': P, 'c': P.centroid, 'door': (BX+b[5]/10, BZ+b[6]/10)})
BT = STRtree([b['P'] for b in BL])
# ---------------------------------------------------------------- categories -> interior kind, Hebrew subtitle, storefront class
# store: shown on any building; off: only on non-house buildings (offices etc. at home have no shopfront sign)
CAT = {
 'restaurant': ('rest', 'מסעדה', 'store'), 'casual_eatery': ('rest', 'מסעדה', 'store'), 'fast_food_restaurant': ('rest', 'אוכל מהיר', 'store'),
 'bar': ('rest', 'בר', 'store'), 'food_and_drink': ('rest', 'אוכל ושתייה', 'store'), 'coffee_shop': ('cafe', 'בית קפה', 'store'), 'cafe': ('cafe', 'בית קפה', 'store'),
 'smoothie_juice_bar': ('cafe', 'בר מיצים', 'store'), 'food_and_beverage_store': ('deli', 'מעדנייה', 'store'), 'fashion_and_apparel_store': ('fashion', 'אופנה', 'store'),
 'personal_or_beauty_service': ('barber', 'מכון יופי', 'store'), 'fitness_studio': ('gym', 'סטודיו', 'store'), 'gym': ('gym', 'חדר כושר', 'store'),
 'sport_or_fitness_facility': ('gym', 'מרכז ספורט', 'off'), 'flowers_and_gifts_store': ('florist', 'פרחים ומתנות', 'store'), 'hardware_home_and_garden_store': ('books', 'לבית ולגן', 'store'),
 'electronics_store': ('books', 'אלקטרוניקה', 'store'), 'books_music_and_video_store': ('books', 'ספרים', 'store'), 'vehicle_parts_store': ('books', 'חלקי רכב', 'store'),
 'animal_and_pet_store': ('books', 'חיות מחמד', 'store'), 'shopping': ('books', 'חנות', 'store'), 'dental_clinic': ('clinic', 'מרפאת שיניים', 'store'),
 'health_care': ('clinic', 'מרפאה', 'off'), 'medical_service': ('clinic', 'מרפאה', 'off'), 'outpatient_care_facility': ('clinic', 'מרפאה', 'off'),
 'diagnostics_imaging_or_lab_service': ('clinic', 'מעבדה', 'off'), 'physical_medicine_and_rehabilitation': ('clinic', 'פיזיותרפיה', 'off'),
 'bank_or_credit_union': ('bank', 'בנק', 'store'), 'laundry_service': ('laundry', 'מכבסה', 'store'), 'real_estate_service': ('office', 'נדל"ן', 'off'),
 'financial_service': ('office', 'פיננסים', 'off'), 'attorney_or_law_firm': ('office', 'משרד עורכי דין', 'off'), 'professional_service': ('office', 'משרד', 'off'),
 'corporate_or_business_office': ('office', 'משרדים', 'off'), 'b2b_service': ('office', 'משרד', 'off'), 'b2b_office_and_professional_service': ('office', 'משרד', 'off'),
 'automotive_service': ('office', 'מוסך', 'off'), 'auto_dealer': ('office', 'סוכנות רכב', 'off'), 'printing_service': ('office', 'דפוס', 'off'),
 'design_service': ('office', 'סטודיו לעיצוב', 'off'), 'technical_service': ('office', 'שירות טכני', 'off'), 'rental_service': ('office', 'השכרה', 'off'),
 'art_gallery': ('books', 'גלריה', 'off'), 'wellness_service': ('clinic', 'בריאות ורווחה', 'off'), 'animal_or_pet_service': ('clinic', 'וטרינר', 'off'),
 'hotel': ('office', 'מלון', 'off'), 'lodging': ('office', 'אירוח', 'off'), 'music_venue': ('rest', 'מועדון', 'off'), 'manufacturer': ('office', 'מפעל', 'off'),
 'building_or_construction_service': ('office', 'קבלן', 'off'),
}
NAMECAT = [(r'נדל|real estate|ביטוח|insurance', 'office', 'משרד'), (r'קוסמטיק|cosmetic|beauty|יופי|גבות|ציפורנ', 'barber', 'קוסמטיקה'), (r'קפה|caf', 'cafe', 'בית קפה'), (r'פיצ|pizza', 'pizza', 'פיצרייה'), (r'סושי|sushi', 'rest', 'סושי בר'), (r'מאפ|bakery|לחם', 'cafe', 'מאפייה'), (r'סופר|מרקט|supermarket|minimarket|שוק', 'super', 'סופרמרקט'),
           (r'מספר|barber|hair|שיער', 'barber', 'מספרה'), (r'פארם|pharm|מרקחת', 'pharm', 'פארם'), (r'פרח|flower', 'florist', 'פרחים'), (r'דגים|fish', 'fish', 'דגים'),
           (r'קצב|בשר|נתחים|butcher', 'deli', 'אטליז'), (r'אופטי|optic', 'books', 'אופטיקה')]
# known chains: brand colours (look-alike signs drawn in the game, not the logo artwork)
BRAND = [(r'סופר.?פארם|super.?pharm', '#ffffff', '#d1131f'), (r'מכבי|maccabi', '#00539b', '#ffffff'), (r'כללית|clalit', '#ffffff', '#00843d'),
         (r'מאוחדת|meuhedet', '#ffffff', '#e4002b'), (r'לאומית|leumit', '#ffffff', '#0072bc'), (r'לאומי|leumi', '#00a1df', '#ffffff'),
         (r'הפועלים|hapoalim', '#e30613', '#ffffff'), (r'דיסקונט|discount', '#87bc24', '#ffffff'), (r'מזרחי|mizrahi', '#f47920', '#ffffff'),
         (r'שופרסל|shufersal', '#e2001a', '#ffffff'), (r'רמי לוי', '#ffd400', '#d71920'), (r'ויקטורי|victory', '#e30613', '#ffffff'),
         (r'יוחננוף', '#ffffff', '#0b7a3e'), (r'ארומה|aroma', '#000000', '#e30613'), (r'קפה קפה', '#4d2c1d', '#f5e1b5'), (r'לנדוור|landwer', '#1d3b2a', '#ffffff'),
         (r'דומינו|domino', '#006491', '#ffffff'), (r'פיצה האט|pizza hut', '#c8102e', '#ffffff'), (r'מקדונלד|mcdonald', '#da291c', '#ffc72c'),
         (r'בורגר ראנץ|burger ranch', '#e30613', '#ffd400'), (r'סטופ.?מרקט|stop.?market', '#d71920', '#ffffff'), (r'פז|paz', '#ffd100', '#003b71'),
         (r'דלק|delek', '#ffffff', '#e30613'), (r'סונול|sonol', '#ffffff', '#0067b1'), (r'ace|אייס', '#e2001a', '#ffffff'), (r'הום סנטר|home center', '#f7a800', '#1f2a44')]
PAL = {'rest': [('#7a2a1d', '#ffe9c7'), ('#1f1f1f', '#e8c46a'), ('#2d4a2b', '#f1ead8'), ('#a23b16', '#fff4e0')], 'cafe': [('#3b2a20', '#f1e4c8'), ('#f2e3c6', '#5a2e17'), ('#244a3e', '#f7f1e3')],
       'pizza': [('#c62828', '#ffffff'), ('#1b5e20', '#fff8e1')], 'deli': [('#2e7d32', '#fff8e1'), ('#7b1e1e', '#fff3df')], 'super': [('#d71920', '#ffffff'), ('#0d47a1', '#ffffff')],
       'fashion': [('#111111', '#ffffff'), ('#f4efe8', '#222222'), ('#7d5a50', '#ffffff')], 'barber': [('#1b1b1b', '#d4af37'), ('#f6e7ea', '#8a2846'), ('#ffffff', '#222222')],
       'gym': [('#0d0d0d', '#c6ff00'), ('#f2c230', '#1d1d1d'), ('#0b3d91', '#ffffff')], 'florist': [('#f6f1e7', '#3f7a3a'), ('#e8d5e0', '#6b2d5c')],
       'books': [('#f2e8cf', '#6a3e1f'), ('#1e3a5f', '#ffffff'), ('#ffffff', '#1f4e79'), ('#30343f', '#fafaff')], 'clinic': [('#e0f2f1', '#00796b'), ('#ffffff', '#1d6b3a')],
       'pharm': [('#0f766e', '#ffffff')], 'bank': [('#1f4e79', '#ffffff')], 'laundry': [('#1e88e5', '#ffffff')], 'fish': [('#0b3d91', '#e3f2fd')],
       'office': [('#f4f2ec', '#24507a'), ('#2b2e33', '#ffffff'), ('#ffffff', '#3a3a3a'), ('#5d4037', '#f5e6c8')], 'cinema': [('#141414', '#e2231a')]}
def hsh(s): return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)
def heb(s): return bool(re.search('[֐-׿]', s or ''))
def clean(n):
    n = re.sub(r'\s+', ' ', n).strip(' -|')
    for sep in (' - ', ' | ', ' – ', ' — '):
        if sep in n:
            a, b = n.split(sep, 1); n = a if len(a) >= 3 else b
    n = re.sub(r'\s*(בע"מ|בע״מ|Ltd\.?|LTD)\s*$', '', n)
    n = re.split(r'\s*[-–|.]\s+|\s+[-–|]\s*|-\s*(?=[A-Za-z\u0590-\u05ff])', n)[0] if len(n) > 22 else n
    if len(n) > 26: n = n[:26].rsplit(' ', 1)[0]
    return n.strip(' -–|.')
# ---------------------------------------------------------------- places
rows = pq.read_table(PLACES).to_pylist()
cand = []
for r in rows:
    g = W.loads(r['geometry']); x, z = geo(g.x, g.y); pt = Point(x, z)
    ad = (r['addresses'] or [{}])[0]; loc = ad.get('locality') or ''
    inside = EYP.buffer(150).contains(pt)
    if not inside: continue
    if loc and not re.search('יהודה|Yehuda', loc) and not EYP.contains(pt): continue
    if (r.get('operating_status') or '') in ('permanently_closed', 'temporarily_closed'): continue
    conf = r['confidence'] or 0
    if conf < .45: continue
    nm = (r['names'] or {}).get('primary') or ''
    com = (r['names'] or {}).get('common') or {}
    if isinstance(com, dict):
        for k, v in com.items():
            if k.startswith('he') and v: nm = v
    elif isinstance(com, list):
        for kv in com:
            if kv and str(kv[0]).startswith('he') and kv[1]: nm = kv[1]
    nm = clean(nm)
    if len(nm) < 2: continue
    cat = r['basic_category'] or ''
    if cat not in CAT: continue
    cand.append({'x': x, 'z': z, 'n': nm, 'cat': cat, 'conf': conf, 'addr': ad.get('freeform') or '', 'src': r['sources'][0]['dataset']})
# points stacked on one spot (geocoded to a street or the town centre) are not real positions
stack = collections.Counter((round(c['x']), round(c['z'])) for c in cand)
# dedupe by name
best = {}
for c in cand:
    k = re.sub(r'[\W_]+', '', c['n'].lower())
    if k not in best or c['conf'] > best[k]['conf']: best[k] = c
cand = list(best.values())
print('places in Even Yehuda', len(cand))
OUT = []; drop = collections.Counter(); perB = collections.Counter()
for c in sorted(cand, key=lambda c: -c['conf']):
    if stack[(round(c['x']), round(c['z']))] > 3: drop['stacked'] += 1; continue
    if re.search(r'קדימה|נתניה|תל.?מונד|כפר|צורן|Netanya|Kadima|kfar|Tel Mond|Беэр', c['addr'] or '', re.I): drop['other town address'] += 1; continue
    pt = Point(c['x'], c['z']); near = BT.query(pt.buffer(25)); bb = None; bd = 1e9
    for j in near:
        b = BL[j]; d = b['P'].distance(pt)
        if b['k'] in ('house', 'apartments'): d += 4      # prefer the shop building over the house next door
        if b['k'] in ('shed', 'greenhouse'): d += 12
        if d < bd: bd, bb = d, b
    if bb is None or bd > 22: drop['nobuilding'] += 1; continue
    if bb['i'] in (1115, 1267): drop['karaso/mall'] += 1; continue
    kind, sub, cls = CAT[c['cat']]; low = c['n'].lower()
    for rx, k2, s2 in NAMECAT:
        if re.search(rx, low, re.I) and (kind in ('rest', 'deli', 'books', 'cafe', 'barber', 'clinic', 'super', 'fashion') or k2 in ('pharm', 'office')):
            if k2 == 'office' and kind == 'office': break
            kind, sub = k2, s2
            if k2 == 'office': sub = 'נדל"ן' if re.search('נדל|real estate', low, re.I) else 'סוכנות ביטוח'
            break
    if cls == 'off' and bb['k'] in ('house',) and c['conf'] < .9: drop['home office'] += 1; continue
    if bb['k'] == 'house' and c['conf'] < .7: drop['house low conf'] += 1; continue
    if perB[bb['i']] >= max(2, int(bb['P'].length/7)): drop['building full'] += 1; continue
    perB[bb['i']] += 1
    bg, fg = PAL.get(kind, PAL['office'])[hsh(c['n']) % len(PAL.get(kind, PAL['office']))]
    for rx, b1, f1 in BRAND:
        if re.search(rx, low, re.I): bg, fg = b1, f1; break
    v = 'sport' if kind == 'fashion' and re.search('sport|ספורט', low) else 'estate' if c['cat'] == 'real_estate_service' else 'fast' if c['cat'] == 'fast_food_restaurant' else ''
    OUT.append([bb['i'], c['n'], kind, bg, fg, sub, v, round(c['x']-bb['c'].x, 2), round(c['z']-bb['c'].y, 2), c['addr']])
print('businesses placed', len(OUT), dict(drop)); print(collections.Counter(o[2] for o in OUT))
# ---------------------------------------------------------------- house numbers
RD = collections.defaultdict(list)
for r in D['R']:
    if r[1] < 0 or r[0] not in (1, 2, 3, 4, 5, 6, 7): continue
    RD[NM[r[1]]].append(LineString(dec(r[2])))
ST = {}
for n, ls in RD.items():
    pts = [p for l in ls for p in l.coords]
    if len(pts) < 2: continue
    mx = sum(p[0] for p in pts)/len(pts); mz = sum(p[1] for p in pts)/len(pts)
    sxx = sum((p[0]-mx)**2 for p in pts); szz = sum((p[1]-mz)**2 for p in pts); sxz = sum((p[0]-mx)*(p[1]-mz) for p in pts)
    a = .5*math.atan2(2*sxz, sxx-szz); ux, uz = math.cos(a), math.sin(a)
    ST[n] = (ls, mx, mz, ux, uz)
segs = [(n, l) for n, v in ST.items() for l in v[0]]; SR = STRtree([l for _, l in segs])
# address anchors: "street number" from the places (and OSM if present)
ANC = collections.defaultdict(list)
def addanchor(addr, x, z):
    m = re.match(r'^\s*(?:רחוב\s+)?([^\d,]+?)\s+(\d+)', addr or '')
    if not m: return
    st = m.group(1).strip(); num = int(m.group(2))
    for n in ST:
        if n == st or n.replace('ה', '', 1) == st or st in n: ANC[n].append((x, z, num)); return
for r in rows:
    ad = (r['addresses'] or [{}])[0]
    if re.search('יהודה|Yehuda', ad.get('locality') or ''):
        g = W.loads(r['geometry']); x, z = geo(g.x, g.y); addanchor(ad.get('freeform'), x, z)
OSMA = []
try:
    for e in json.load(open(ROOT+'data/raw/osm/ey_osm.json'))['elements']:
        t = e.get('tags', {}); c = e.get('center') or e
        if 'addr:housenumber' in t and 'addr:street' in t and 'lat' in c:
            x, z = geo(c['lon'], c['lat']); OSMA.append((x, z, t['addr:street'], t['addr:housenumber']))
except Exception as ex: print('no OSM addresses', ex)
NUMS = []; real = 0
byst = collections.defaultdict(list)
for b in BL[:NIN]:
    if b['k'] in ('shed', 'greenhouse') or b['P'].area < 30: continue
    dx, dz = b['door']; pt = Point(dx, dz); best_ = None; bd = 45
    for j in SR.query(pt.buffer(45)):
        d = segs[j][1].distance(pt)
        if d < bd: bd, best_ = d, segs[j][0]
    if not best_: continue
    ls, mx, mz, ux, uz = ST[best_]; s_ = (dx-mx)*ux+(dz-mz)*uz
    l = min(ls, key=lambda l: l.distance(pt)); p = l.interpolate(l.project(pt)); q = l.interpolate(min(l.length, l.project(pt)+1))
    tx, tz = q.x-p.x, q.y-p.y
    if tx*ux+tz*uz < 0: tx, tz = -tx, -tz
    side = 1 if tx*(dz-p.y)-tz*(dx-p.x) > 0 else 0
    byst[best_].append([s_, side, b['i'], dx, dz])
for n, L in byst.items():
    an = ANC.get(n, []); ls, mx, mz, ux, uz = ST[n]
    # direction + which side is odd: from anchors when there are any, else numbers grow away from the old moshava core
    sgn = 1; odd = 0
    if len(an) >= 2:
        pr = sorted(((ax-mx)*ux+(az-mz)*uz, num) for ax, az, num in an)
        sgn = 1 if sum((b[1]-a[1])*(b[0]-a[0]) for a, b in zip(pr, pr[1:])) >= 0 else -1
    else:
        sgn = 1 if ((3800-mx)*ux+(-900-mz)*uz) < 0 else -1
    if an:
        vs = []
        for ax, az, num in an:
            q = min(L, key=lambda e: (e[3]-ax)**2+(e[4]-az)**2); vs.append(q[1] if num % 2 else 1-q[1])
        odd = round(sum(vs)/len(vs))
    for side in (0, 1):
        S = sorted([e for e in L if e[1] == side], key=lambda e: e[0]*sgn)
        k = 1 if side == odd else 2
        for e in S: NUMS.append([e[2], n, k]); k += 2
# real numbers win where known (OSM, or a business address on that building)
known = {}
for x, z, st, hn in OSMA:
    for j in BT.query(Point(x, z).buffer(3)):
        if BL[j]['P'].distance(Point(x, z)) < 2: known[j] = (st, hn)
for o in OUT:
    m = re.match(r'^\s*(?:רחוב\s+)?([^\d,]+?)\s+(\d+)', o[9] or '')
    if m and heb(m.group(1)) and o[0] not in known: known[o[0]] = (m.group(1).strip(), m.group(2))
NI = {}
for e in NUMS:
    if e[0] in known: e[1], e[2] = known[e[0]]; real += 1
NL = sorted({e[1] for e in NUMS}); NI = {n: i for i, n in enumerate(NL)}
print('house plates', len(NUMS), 'with a known real number', real, 'streets', len(NL))
js = ('/* v77 Even Yehuda businesses (Overture Places: Meta, Microsoft, AllThePlaces; CDLA-Permissive-2.0) placed on their buildings, and house-number plates.\n'
      '   Generated by tools/evenyehuda/biz.py. Signs are look-alikes drawn in the game (name + brand colours), no logo artwork. */\n'
      'const EYBIZ=' + json.dumps({'S': [o[:9] for o in OUT], 'A': [o[9] for o in OUT], 'NS': NL, 'H': [[e[0], NI[e[1]], str(e[2])] for e in NUMS]}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(ROOT+'src/ext/eybiz.js', 'w', encoding='utf8').write(js)
json.dump(OUT, open('/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/biz_out.json', 'w'), ensure_ascii=False, indent=0)
print('eybiz.js', len(js)//1024, 'KB')
