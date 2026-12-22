# Israeli street cars for White City, generated with Blender (bpy) -> www/models/car_il_*.glb
# Run: /path/to/python-with-bpy tools/models/ilcars.py [names] [--render outdir]
# No brand shapes or logos: generic modern bodies built from real dimensions of the most common classes on Israeli streets
# (city hatch ~ Picanto/i10, family hatch ~ i30/Golf, sedan ~ Corolla, crossover ~ Tucson/Sportage, van ~ Berlingo/Kangoo,
# pickup ~ D-Max double cab). Output frame for the game (realcars.js): +z nose, +y up, +x = left (driver) side, metres,
# origin on the ground half way between the axles. Blender is z-up, so the game point (x,y,z) is built at Blender (x,-z,y).
import bpy, bmesh, math, sys, os, json, struct
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'www', 'models')

def lerp(P, z):
    """piecewise linear over [(z,v),...] sorted by z"""
    if z <= P[0][0]: return P[0][1]
    for (a, va), (b, vb) in zip(P, P[1:]):
        if z <= b: t = (z - a) / (b - a) if b > a else 0; return va + (vb - va) * t
    return P[-1][1]

# ---------------------------------------------------------------- car specs (metres). z keys run from the rear bumper (-) to the nose (+).
# top: centre-line roof/hood/deck outline, belt: shoulder line, bot: underside, hw: half width of the body (plan view)
def spec(name, L, W, H, wb, ovF, tR, rR, tW, top, belt, bot, hwk, gl, kind, extra=None):
    zF = L / 2 + (L / 2 - ovF - wb / 2) * 0  # placeholder
    zr = -(L - ovF - wb) - wb / 2; zf = wb / 2 + ovF   # bumper z (origin between the axles)
    s = dict(name=name, L=L, W=W, H=H, wb=wb, zr=zr, zf=zf, tR=tR, rR=rR, tW=tW, kind=kind,
             top=[(zr + u * L, v) for u, v in top], belt=[(zr + u * L, v) for u, v in belt], bot=[(zr + u * L, v) for u, v in bot],
             hw=[(zr + u * L, W / 2 - v) for u, v in hwk], gl={k: zr + u * L for k, u in gl.items()})
    if extra: s.update(extra)
    return s

CARS = [
  # city hatch (Picanto / i10 class): 3.60 x 1.60 x 1.49, wb 2.40, 175/65 R14
  spec('il_city', 3.60, 1.60, 1.49, 2.40, .68, .292, .178, .175,
       top=[(0, .72), (.01, .86), (.03, .98), (.06, 1.36), (.10, 1.45), (.30, 1.49), (.52, 1.48), (.60, 1.42), (.70, 1.13), (.74, 1.03), (.85, .96), (.95, .88), (.99, .72), (1, .56)],
       belt=[(0, .72), (.02, .86), (.06, .92), (.20, .94), (.55, .95), (.70, .98), (.75, .99), (.88, .94), (.97, .82), (1, .56)],
       bot=[(0, .36), (.05, .20), (.12, .16), (.88, .16), (.95, .22), (1, .34)],
       hwk=[(0, .17), (.03, .06), (.08, .02), (.5, .0), (.9, .03), (.97, .10), (1, .20)],
       gl=dict(r0=.05, r1=.13, w0=.715, w1=.585, b=.37, c=.18), kind='hatch'),
  # family hatch (i30 / Golf / Corolla HB class): 4.33 x 1.79 x 1.46, wb 2.65, 205/55 R16
  spec('il_hatch', 4.33, 1.79, 1.46, 2.65, .88, .316, .203, .205,
       top=[(0, .74), (.01, .88), (.03, .99), (.07, 1.33), (.12, 1.43), (.35, 1.46), (.52, 1.45), (.60, 1.38), (.70, 1.07), (.73, .99), (.86, .92), (.95, .84), (.99, .70), (1, .52)],
       belt=[(0, .74), (.02, .86), (.06, .93), (.25, .96), (.55, .96), (.70, .98), (.75, .97), (.88, .90), (.97, .78), (1, .52)],
       bot=[(0, .38), (.05, .20), (.11, .15), (.88, .15), (.95, .21), (1, .32)],
       hwk=[(0, .19), (.03, .06), (.08, .015), (.5, .0), (.9, .03), (.97, .11), (1, .22)],
       gl=dict(r0=.075, r1=.16, w0=.705, w1=.59, b=.40, c=.20), kind='hatch'),
  # sedan (Corolla / Elantra class): 4.63 x 1.78 x 1.44, wb 2.70, 205/55 R16
  spec('il_sedan', 4.63, 1.78, 1.44, 2.70, .93, .316, .203, .205,
       top=[(0, .80), (.01, .93), (.04, 1.00), (.10, 1.03), (.17, 1.07), (.28, 1.36), (.38, 1.44), (.55, 1.43), (.63, 1.32), (.72, 1.03), (.75, .98), (.87, .91), (.96, .82), (.995, .68), (1, .52)],
       belt=[(0, .80), (.02, .92), (.06, .98), (.15, 1.0), (.55, .97), (.72, .98), (.76, .96), (.88, .89), (.97, .78), (1, .52)],
       bot=[(0, .40), (.05, .22), (.10, .15), (.89, .15), (.95, .21), (1, .32)],
       hwk=[(0, .20), (.03, .07), (.09, .015), (.5, .0), (.9, .03), (.97, .11), (1, .22)],
       gl=dict(r0=.19, r1=.29, w0=.72, w1=.615, b=.47, c=.30), kind='sedan'),
  # crossover (Tucson / Sportage / RAV4 class): 4.50 x 1.86 x 1.65, wb 2.68, 225/60 R17
  spec('il_suv', 4.50, 1.86, 1.65, 2.68, .92, .351, .216, .225,
       top=[(0, .86), (.01, 1.00), (.03, 1.12), (.06, 1.50), (.10, 1.62), (.35, 1.65), (.55, 1.64), (.63, 1.56), (.72, 1.21), (.75, 1.15), (.87, 1.10), (.96, 1.02), (.995, .86), (1, .64)],
       belt=[(0, .86), (.02, 1.00), (.06, 1.07), (.25, 1.10), (.55, 1.10), (.72, 1.13), (.76, 1.12), (.88, 1.06), (.97, .95), (1, .64)],
       bot=[(0, .50), (.05, .30), (.12, .21), (.88, .21), (.95, .30), (1, .45)],
       hwk=[(0, .19), (.03, .06), (.08, .015), (.5, .0), (.9, .03), (.97, .10), (1, .21)],
       gl=dict(r0=.065, r1=.15, w0=.72, w1=.615, b=.41, c=.19), kind='suv', extra=dict(clad=1)),
  # small van (Berlingo / Kangoo / Partner class): 4.40 x 1.85 x 1.84, wb 2.78, 205/60 R16
  spec('il_van', 4.40, 1.85, 1.84, 2.78, .90, .32, .203, .205,
       top=[(0, .90), (.01, 1.05), (.02, 1.70), (.04, 1.82), (.50, 1.84), (.68, 1.80), (.73, 1.66), (.80, 1.18), (.83, 1.12), (.92, 1.06), (.98, .95), (1, .62)],
       belt=[(0, .90), (.02, 1.02), (.06, 1.06), (.60, 1.07), (.78, 1.10), (.84, 1.10), (.93, 1.02), (.98, .92), (1, .62)],
       bot=[(0, .46), (.05, .26), (.11, .18), (.89, .18), (.95, .27), (1, .42)],
       hwk=[(0, .10), (.03, .03), (.08, .01), (.5, .0), (.9, .03), (.97, .10), (1, .20)],
       gl=dict(r0=.03, r1=.08, w0=.805, w1=.705, b=.53, c=.33), kind='van', extra=dict(clad=1)),
  # double-cab pickup (D-Max / Hilux class): 5.27 x 1.87 x 1.79, wb 3.125, 255/65 R17
  spec('il_pickup', 5.27, 1.87, 1.79, 3.125, .96, .382, .216, .255,
       top=[(0, 1.08), (.01, 1.12), (.02, 1.15), (.34, 1.15), (.35, 1.30), (.37, 1.74), (.40, 1.78), (.58, 1.79), (.64, 1.72), (.72, 1.33), (.75, 1.27), (.88, 1.21), (.96, 1.12), (.995, .98), (1, .72)],
       belt=[(0, 1.08), (.02, 1.12), (.34, 1.15), (.40, 1.18), (.72, 1.25), (.76, 1.25), (.88, 1.18), (.97, 1.07), (1, .72)],
       bot=[(0, .62), (.04, .45), (.10, .26), (.89, .26), (.95, .36), (1, .52)],
       hwk=[(0, .05), (.02, .02), (.06, .0), (.5, .0), (.9, .03), (.97, .10), (1, .20)],
       gl=dict(r0=.37, r1=.415, w0=.725, w1=.64, b=.545, c=.41), kind='pickup', extra=dict(clad=1)),
]

# ---------------------------------------------------------------- materials
def mat(name, col, rough=.5, metal=0., emis=None, alpha=1., two=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emis: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = 1.0
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    m.use_backface_culling = not two
    return m

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)

def G(x, y, z): return Vector((x, -z, y))   # game frame -> Blender

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------------------------------------------------------------- body
NS = 13   # points per half section (bottom centre -> roof centre)
def section(c, z):
    b = lerp(c['bot'], z); s = lerp(c['belt'], z); t = max(lerp(c['top'], z), s + .02); w = lerp(c['hw'], z)
    k = max(0., min(1., (t - s - .08) / .3))         # 1 where there is a cabin (greenhouse), 0 over hood / deck
    ti = .19 if c['kind'] not in ('van',) else .12   # tumblehome
    P = [(0, b), (w * .5, b), (w - .10, b + .015), (w - .02, b + .10), (w, b + (s - b) * .42), (w - .004, b + (s - b) * .78),
         (w - .03, s - .015), (w - .065, s + .012),
         (w - .07 - k * ti * .45, s + (t - s) * .45 + .01), (w - .07 - k * ti * .85, s + (t - s) * .86),
         (w - .09 - k * (ti + .07), t - .02 - .03 * k), (w * .55 - k * .1, t + .004), (0, t + .012)]
    return P

def body(c):
    z0, z1 = c['zr'], c['zf']; n = 64
    # denser rings near the ends and along the glass edges
    Z = [z0 + (z1 - z0) * (.5 - .5 * math.cos(math.pi * i / n)) * .2 + (z1 - z0) * (i / n) * .8 for i in range(n + 1)]
    bm = bmesh.new(); rings = []
    for zi, z in enumerate(Z):
        P = section(c, z)
        if zi == 0 or zi == len(Z) - 1:   # end rings pulled in: rounded bumper corners after subdivision
            cy = sum(p[1] for p in P) / len(P); P = [(p[0] * .9, cy + (p[1] - cy) * .93) for p in P]
        ring = [bm.verts.new(G(-x, y, z)) for x, y in reversed(P[1:-1])] + [bm.verts.new(G(x, y, z)) for x, y in P]
        # ring order: roof centre(-) ... bottom ... roof centre(+); drop duplicated centre handled by closing below
        rings.append(ring)
    m = len(rings[0])
    for a, b2 in zip(rings, rings[1:]):
        for i in range(m - 1): bm.faces.new((a[i], a[i + 1], b2[i + 1], b2[i]))
        bm.faces.new((a[m - 1], a[0], b2[0], b2[m - 1]))   # roof centre seam
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    # creases: shoulder character line and the roof rail stay crisp after subdivision; the bumper faces get a firmer edge
    cr = bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
    half = NS - 2   # index of the bottom centre in a ring
    def idx(k, sgn): return half + k if sgn > 0 else half - k
    for a, b2 in zip(rings, rings[1:]):
        for k, v in ((6, .75), (10, .55), (3, .35)):
            for sgn in (-1, 1):
                e = bm.edges.get((a[idx(k, sgn)], b2[idx(k, sgn)]))
                if e: e[cr] = v
    for R_ in (rings[0], rings[1], rings[-1], rings[-2]):
        for i in range(len(R_)):
            e = bm.edges.get((R_[i], R_[(i + 1) % len(R_)]))
            if e: e[cr] = max(e[cr], .45 if R_ in (rings[0], rings[-1]) else .2)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('body'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('body', me); bpy.context.collection.objects.link(ob)
    return ob

def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

def cyl(name, r, w, x, y, z, seg=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=w, location=G(x, y, z), rotation=(0, math.pi / 2, 0))
    o = bpy.context.active_object; o.name = name; return o

def build(c, render=None):
    clear()
    M = dict(paint=mat('paint|paint', (.8, .8, .8), .3), glass=mat('glass', (.05, .06, .07), .05, alpha=.4, two=True),
             trim=mat('trim', srgb('#141516'), .35), plast=mat('plast', srgb('#1d1e1f'), .75), lamp=mat('lamp', srgb('#4a4f56'), .06, .85, emis=srgb('#5a5c5e')),
             tail=mat('tail', srgb('#7a0a0c'), .12, emis=srgb('#200204')), grille=mat('grille', srgb('#0d0e0f'), .45),
             inner=mat('inner', srgb('#262627'), .8, two=True), plate=mat('plate', srgb('#f2c200'), .4), chrome=mat('chrome', srgb('#c9ccd0'), .15, 1.),
             seat=mat('seat', srgb('#2b2c2e'), .85), dash=mat('dash', srgb('#1c1d1f'), .7), rim=mat('rim', srgb('#a9adb1'), .38, .6),
             rimd=mat('rimd', srgb('#2a2c2e'), .6, .0), drl=mat('drl', srgb('#ffffff'), .2, emis=srgb('#d8dde4')), brake=mat('brakel', srgb('#ff2010'), .3, emis=srgb('#ff2010')), arch=mat('arch', srgb('#0b0b0b'), .9, two=True))
    ob = body(c)
    sd = ob.modifiers.new('sd', 'SUBSURF'); sd.levels = 2; sd.render_levels = 2
    apply_mods(ob)
    zR, zF, tR = -c['wb'] / 2, c['wb'] / 2, c['tR']
    W2 = c['W'] / 2
    # wheel arches: cut with cylinders, then black liners
    for zw in (zR, zF):
        cu = cyl('cut', tR + .045, c['W'] + .4, 0, tR, zw, 64)
        bo = ob.modifiers.new('b', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = cu; bo.solver = 'EXACT'
        apply_mods(ob); bpy.data.objects.remove(cu)
    # material slots
    names = ['paint', 'glass', 'trim', 'plast', 'lamp', 'tail', 'grille', 'plate', 'inner']
    for k in names: ob.data.materials.append(M[k])
    gl = c['gl']; kind = c['kind']
    me = ob.data
    for p in me.polygons:
        cx, cy, cz = p.center; x, z, y = cx, -cy, cz; nx, nz, ny = p.normal.x, -p.normal.y, p.normal.z
        s = lerp(c['belt'], z); t = lerp(c['top'], z); b = lerp(c['bot'], z); w = lerp(c['hw'], z); ax = abs(x)
        mi = 0
        cabin = t - s > .2
        if y > s - .005 and cabin:
            side = abs(nx) > .55
            if nz > .35 and z > gl['w1'] - .02 and ax < w - .1 and y > s + .035: mi = 1                               # windscreen
            elif nz < -.35 and z < gl['r1'] + .03 and ax < w - .1 and y > s + .06 and kind != 'pickup': mi = 1  # rear glass
            elif nz < -.35 and kind == 'pickup' and z < gl['r1'] + .03 and y > s + .17 and y < t - .12 and ax < w - .28: mi = 1
            elif side and s + .035 < y < t - .07:
                zA = gl['w0'] + (gl['w1'] - gl['w0']) * min(1, max(0, (y - s) / max(.1, t - s))) - .05; zC = gl['r1'] + .02
                if zC < z < zA:
                    mi = 1
                    if abs(z - gl['b']) < .055 or (kind in ('sedan', 'hatch', 'suv', 'van') and abs(z - gl['c']) < .035): mi = 2   # B (and C) pillar: gloss black
            if mi == 0 and side and s - .005 < y < s + .035 and gl['r1'] - .05 < z < gl['w1'] + .02: mi = 2   # window seal
            if mi == 0 and y > t - .05 and kind == 'suv' and ax > w - .32 and ax < w - .2: mi = 2      # roof rails base
        # lamps
        if mi == 0 and y < b + .035: mi = 3
        p.material_index = mi
    # inner lining: solidify with the inner material, so the shell is never see-through from inside
    for p in me.polygons: p.use_smooth = True
    # inner lining: a copy of the shell without the glass, pushed 12 mm in and turned inside out, so it is never see-through from inside
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index == 1], context='FACES')
    bm.normal_update()
    for v in bm.verts: v.co -= v.normal * .012
    for f in bm.faces: f.material_index = 0
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    lm = bpy.data.meshes.new('lining'); bm.to_mesh(lm); bm.free(); lo = bpy.data.objects.new('int_lining', lm); bpy.context.collection.objects.link(lo)
    lm.materials.clear(); lm.materials.append(M['inner'])
    # arch liners (black, open half tubes)
    parts = []
    for zw in (zR, zF):
        for sg in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=tR + .05, depth=.30, end_fill_type='NOTHING', location=G(sg * (W2 - .17), tR, zw), rotation=(0, math.pi / 2, 0))
            o = bpy.context.active_object; o.data.materials.append(M['arch'])
            bm = bmesh.from_edit_mesh(o.data) if False else None
            # keep the upper half only
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
            for v in o.data.vertices: v.select = (o.matrix_world @ v.co).z < tR - .05
            bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.delete(type='VERT'); bpy.ops.object.mode_set(mode='OBJECT')
            o.name = 'body_arch'; parts.append(o)
    # door / bonnet / tailgate shut lines: ribbons laid on the surface by ray casting
    bvh = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get())
    def surf(x, y, z, d=(-1, 0, 0)):
        o = G(x, y, z); dv = Vector((d[0], -d[2], d[1]))
        h = bvh.ray_cast(o, dv, 4)
        return (h[0], h[1]) if h[0] is not None else (None, None)
    def ribbon(pts, wdt=.006, mname='trim', nm='body_line'):
        bm = bmesh.new(); prev = None; vs = []
        for i, (p, nrm) in enumerate(pts):
            if p is None: continue
            vs.append((p + nrm * .0025, nrm))
        if len(vs) < 2: bm.free(); return
        V = []
        for i, (p, nrm) in enumerate(vs):
            a = vs[min(i + 1, len(vs) - 1)][0] - vs[max(i - 1, 0)][0]; side = a.cross(nrm).normalized() * wdt
            V.append((bm.verts.new(p - side), bm.verts.new(p + side)))
        for (a, b), (c2, d) in zip(V, V[1:]): bm.faces.new((a, b, d, c2))
        mm = bpy.data.meshes.new(nm); bm.to_mesh(mm); bm.free(); o = bpy.data.objects.new(nm, mm); bpy.context.collection.objects.link(o)
        mm.materials.append(M[mname]); parts.append(o)
    def vline(z, y0, y1, sg, n=24):
        return [surf(sg * 2.2, y0 + (y1 - y0) * i / n, z, (-sg, 0, 0)) for i in range(n + 1)]
    def hline(y, z0, z1, sg, n=40):
        return [surf(sg * 2.2, y, z0 + (z1 - z0) * i / n, (-sg, 0, 0)) for i in range(n + 1)]
    for sg in (-1, 1):
        if kind != 'pickup':
            zs = [gl['w0'] - .08, gl['b'] + .03, gl['b'] - .03]
            if kind not in ('city',) and c['name'] != 'il_city': zs.append(gl['c'] + .02 if kind != 'van' else gl['r1'] + .3)
        else:
            zs = [gl['w0'] - .08, gl['b'] + .03, gl['b'] - .03, gl['r1'] + .03]
        if c['name'] == 'il_city': zs = [gl['w0'] - .08, gl['b'] + .03, gl['b'] - .03, gl['c'] + .02]
        bz = lerp(c['bot'], 0) + .03
        for z in zs: ribbon(vline(z, bz + .02, lerp(c['belt'], z) + .01, sg))
        # front wing / bonnet line, sill line
        ribbon(hline(lerp(c['bot'], 0) + .06, zR + tR + .12, zF - tR - .12, sg), .004, 'trim')
        # door handles
        for z in (gl['b'] + .32, gl['b'] - .38):
            y = lerp(c['belt'], z) - .07; p, nrm = surf(sg * 2.2, y, z, (-sg, 0, 0))
            if p is not None:
                bpy.ops.mesh.primitive_cube_add(size=1, location=p + nrm * .012); o = bpy.context.active_object
                o.scale = (.012, .13, .022); o.name = 'body_handle'; o.data.materials.append(M['paint']); parts.append(o)
    # bonnet line across
    hy = lerp(c['top'], zF + .2)
    pts = [surf(sg2, hy + .3, gl['w0'] - .06 + c['zr'] * 0, (0, -1, 0)) for sg2 in [ -W2 + .12 + i * (2 * W2 - .24) / 30 for i in range(31)]]
    # ray down from above (x varies)
    pts = []
    for i in range(31):
        x = -W2 + .16 + i * (2 * W2 - .32) / 30; pts.append(surf(x, 3, gl['w0'] + .05 if kind != 'van' else gl['w0'] + .04, (0, -1, 0)) if False else None)
    # mirrors (on the door at the A pillar)
    for sg in (-1, 1):
        z = gl['w0'] - .14; y = lerp(c['belt'], z) + .06; p, nrm = surf(sg * 2.2, y, z, (-sg, 0, 0))
        if p is None: continue
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=G(sg * (abs(p.x) + .1), y + .03, z - .03))
        o = bpy.context.active_object; o.scale = (.1, .05, .065); o.name = 'body_mirror'; o.data.materials.append(M['paint']); parts.append(o)
        for pp in o.data.polygons: pp.use_smooth = True
        bpy.ops.mesh.primitive_plane_add(size=1, location=G(sg * (abs(p.x) + .1), y + .03, z - .062), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.active_object; o.scale = (.17, .1, 1); o.name = 'body_mglass'; o.data.materials.append(M['chrome']); parts.append(o)
        bpy.ops.mesh.primitive_cube_add(size=1, location=G(sg * (abs(p.x) + .03), y, z - .02)); o = bpy.context.active_object; o.scale = (.06, .03, .04)
        o.name = 'body_mstalk'; o.data.materials.append(M['trim']); parts.append(o)
    # plates (Israeli: yellow), front and back
    for zz, sgn in ((c['zf'], 1), (c['zr'], -1)):
        yy = lerp(c['bot'], zz) + (.2 if sgn > 0 else .32 if kind not in ('pickup',) else .25)
        p, nrm = surf(0, yy, zz + sgn * 1.0, (0, 0, -sgn))
        if p is None: continue
        bpy.ops.mesh.primitive_cube_add(size=1, location=p + nrm * .006); o = bpy.context.active_object; o.scale = (.52, .006, .115)
        o.name = 'body_plate'; o.data.materials.append(M['plate']); parts.append(o)
    # pickup bed: inner box (black liner) and tailgate top
    if kind == 'pickup':
        zb0, zb1 = c['zr'] + .06, gl['r0'] - .06; yb = lerp(c['bot'], 0) + .25; yt = lerp(c['belt'], c['zr'] + .3)
        bpy.ops.mesh.primitive_cube_add(size=1, location=G(0, (yb + yt) / 2 + .02, (zb0 + zb1) / 2)); o = bpy.context.active_object
        o.scale = (2 * W2 - .16, zb1 - zb0, yt - yb); o.name = 'body_bed'; o.data.materials.append(M['plast']); parts.append(o)
        # flip normals so the box reads as a tub from above
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.flip_normals(); bpy.ops.object.mode_set(mode='OBJECT')
        o.data.materials[0] = M['inner']
        # cut the top of the body over the bed
    # brake light copies (shown by the game only while braking)
    # lamps, grille, intakes, wheel-arch flares and sill cladding: clean outlines projected onto the body by ray casting (decals 3 mm proud)
    def decal(poly, view, mname, nm, off=.003, res=.012):
        """poly: 2D outline; view 'f' (seen from the front, coords x,y), 'b' (from the back), 'l'/'r' (from the side, coords z,y)"""
        xs = [q[0] for q in poly]; ys = [q[1] for q in poly]
        def inside(u, v):
            r = False; n = len(poly)
            for i in range(n):
                (a1, b1), (a2, b2) = poly[i], poly[(i + 1) % n]
                if (b1 > v) != (b2 > v) and u < a1 + (v - b1) * (a2 - a1) / (b2 - b1): r = not r
            return r
        nu = max(2, int((max(xs) - min(xs)) / res) + 2); nv = max(2, int((max(ys) - min(ys)) / res) + 2)
        U = [min(xs) + (max(xs) - min(xs)) * i / (nu - 1) for i in range(nu)]; V = [min(ys) + (max(ys) - min(ys)) * j / (nv - 1) for j in range(nv)]
        bm = bmesh.new(); H = {}
        for i, u in enumerate(U):
            for j, v in enumerate(V):
                if view == 'f': h = surf(u, v, c['zf'] + 1.5, (0, 0, -1))
                elif view == 'b': h = surf(u, v, c['zr'] - 1.5, (0, 0, 1))
                elif view == 'l': h = surf(2.5, v, u, (-1, 0, 0))
                else: h = surf(-2.5, v, u, (1, 0, 0))
                if h[0] is not None: H[i, j] = (bm.verts.new(h[0] + h[1] * off), h[0])
        for i in range(nu - 1):
            for j in range(nv - 1):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                if not all(k in H for k in q): continue
                cu = (U[i] + U[i + 1]) / 2; cv = (V[j] + V[j + 1]) / 2
                if not inside(cu, cv): continue
                P_ = [H[k][1] for k in q]
                if max((P_[a1] - P_[b1]).length for a1, b1 in ((0, 1), (1, 2), (2, 3), (3, 0))) > res * 4: continue
                f = bm.faces.new([H[k][0] for k in q])
                if view in ('f', 'r'): f.normal_flip()
        for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mm = bpy.data.meshes.new(nm); bm.to_mesh(mm); bm.free()
        # outward: compare with the ray direction
        o = bpy.data.objects.new(nm, mm); bpy.context.collection.objects.link(o); mm.materials.append(M[mname])
        for pp in mm.polygons: pp.use_smooth = True
        parts.append(o); return o
    def mir(P): return [(-u, v) for u, v in P]
    wF = lerp(c['hw'], c['zf'] - .25); sF = lerp(c['belt'], c['zf'] - .2); bF = lerp(c['bot'], c['zf'] - .1)
    wB = lerp(c['hw'], c['zr'] + .2); sB = lerp(c['belt'], c['zr'] + .15); bB = lerp(c['bot'], c['zr'] + .1)
    tall = kind in ('suv', 'van', 'pickup')
    # headlamps: swept shape, narrow toward the grille; thin LED daytime strip on top
    lh = .13 if not tall else .15
    HL = [(wF - .05, sF - .02), (wF - .44, sF - .06), (wF - .46, sF - .06 - lh * .45), (wF - .2, sF - .04 - lh), (wF - .04, sF - .02 - lh * .8)]
    DRL = [(wF - .05, sF - .02), (wF - .44, sF - .06), (wF - .44, sF - .075), (wF - .06, sF - .04)]
    for P_ in (HL, mir(HL)): decal(P_, 'f', 'lamp', 'body_lamp')
    for P_ in (DRL, mir(DRL)): decal(P_, 'f', 'drl', 'body_drl', .005)
    # grille and lower intake
    gw = wF - .5; gy0 = bF + .2; gy1 = sF - .09
    GR = [(-gw, gy1), (gw, gy1), (gw + .04, gy0), (-gw - .04, gy0)]
    decal(GR, 'f', 'grille', 'body_grille')
    IN = [(-(wF - .3), bF + .14), (wF - .3, bF + .14), (wF - .36, bF + .05), (-(wF - .36), bF + .05)]
    decal(IN, 'f', 'grille', 'body_intake')
    # tail lamps (wrap round the corner a little) and their brake copies
    th = .14 if not tall else .2
    TL = [(wB - .02, sB - .03), (wB - .34, sB - .04), (wB - .34, sB - .03 - th * .55), (wB - .03, sB - .03 - th)]
    for P_ in (TL, mir(TL)):
        decal(P_, 'b', 'tail', 'body_tail'); o = decal(P_, 'b', 'brake', 'brake_l', .006)
    # rear reflectors / bumper strip
    decal([(-(wB - .1), bB + .12), (wB - .1, bB + .12), (wB - .1, bB + .02), (-(wB - .1), bB + .02)], 'b', 'plast', 'body_diffuser')
    # wheel-arch flares and sill cladding on crossovers, vans and pickups
    if c.get('clad'):
        for zw in (zR, zF):
            A = [(zw + math.cos(a) * (tR + .14), tR + math.sin(a) * (tR + .14)) for a in [i * math.pi / 16 for i in range(17)]]
            A += [(zw + math.cos(a) * (tR + .045), tR + math.sin(a) * (tR + .045)) for a in [math.pi - i * math.pi / 16 for i in range(17)]]
            A = [(u, max(v, tR - .02)) for u, v in A]
            for vw in ('l', 'r'): decal(A, vw, 'plast', 'body_flare')
        bS = lerp(c['bot'], 0)
        SL = [(zR + tR + .13, bS + .16), (zF - tR - .13, bS + .16), (zF - tR - .13, bS - .02), (zR + tR + .13, bS - .02)]
        for vw in ('l', 'r'): decal(SL, vw, 'plast', 'body_sill')
    # interior: floor tub, dashboard, seats, steering wheel
    zd = gl['w0'] - .12; belt0 = lerp(c['belt'], 0); fl = lerp(c['bot'], 0) + .12
    def box(nm, x, y, z, sx, sy, sz, mk, rx=0, bev=.02):
        bpy.ops.mesh.primitive_cube_add(size=1, location=G(x, y, z), rotation=(rx, 0, 0)); o = bpy.context.active_object; o.scale = (sx, sz, sy)
        if bev:
            bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bev; bv.segments = 2
        o.name = nm; o.data.materials.append(M[mk]); parts.append(o); return o
    box('int_floor', 0, fl, (gl['r1'] + zd) / 2, 2 * W2 - .2, .04, zd - gl['r1'], 'inner', bev=0)
    box('int_dash', 0, belt0 - .02, zd - .05, 2 * W2 - .18, .2, .34, 'dash')
    seatY = fl + .3; zs1 = gl['b'] + .3; zs2 = gl['b'] - .5 if kind not in ('van', 'pickup') else gl['b'] - .45
    for sx in (.37, -.37):
        box('int_seat', sx * W2 / .9, seatY, zs1, .48, .12, .5, 'seat')
        box('int_seatb', sx * W2 / .9, seatY + .36, zs1 - .27, .46, .62, .1, 'seat', rx=-.22)
        box('int_head', sx * W2 / .9, seatY + .76, zs1 - .33, .26, .16, .09, 'seat', rx=-.22)
    if c['name'] != 'il_van':
        box('int_bench', 0, seatY, zs2, 2 * W2 - .36, .12, .48, 'seat')
        box('int_benchb', 0, seatY + .34, zs2 - .27, 2 * W2 - .36, .58, .1, 'seat', rx=-.2)
    # steering wheel (driver on the left = +x)
    stx, sty, stz = .37 * W2 / .9, belt0 + .06, zd - .3
    bpy.ops.mesh.primitive_torus_add(major_radius=.185, minor_radius=.017, major_segments=40, minor_segments=8, location=(0, 0, 0))
    o = bpy.context.active_object; o.name = 'steer_w'; o.data.materials.append(M['dash'])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); h = bpy.context.active_object; h.scale = (.33, .05, .025); h.name = 'steer_s'; h.data.materials.append(M['dash'])
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.07, depth=.05, location=(0, 0, 0)); hb = bpy.context.active_object; hb.name = 'steer_h'; hb.data.materials.append(M['dash'])
    # torus lies in Blender xy = game x / -z plane: tilt it so its axis points up-back toward the driver
    tilt = math.radians(62)
    for o2 in (o, h, hb):
        o2.rotation_euler = (tilt, 0, 0); parts.append(o2)
    ax = Vector((0, math.cos(tilt), -math.sin(tilt)))   # Blender axis of the wheel after tilt -> game
    steerAxis = [0, round(ax.z, 4) * -1 if False else round(-ax.z, 4) * -1, 0]
    # game frame: blender (x,y,z) -> game (x, z, -y)
    a_b = Matrix.Rotation(tilt, 3, 'X') @ Vector((0, 0, 1)); steerAxis = [a_b.x, a_b.z, -a_b.y]
    # rim (5 twin spokes), normalised: radius 1 = rim radius, axle along x, face toward +x
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=.78, end_fill_type='NOTHING', location=(0, 0, 0), rotation=(0, math.pi / 2, 0))
    rb = bpy.context.active_object; rb.name = 'wheel_barrel'; rb.data.materials.append(M['rimd'])
    bpy.ops.mesh.primitive_torus_add(major_radius=.97, minor_radius=.045, major_segments=48, minor_segments=8, location=(.36, 0, 0), rotation=(0, math.pi / 2, 0))
    rl = bpy.context.active_object; rl.name = 'wheel_lip'; rl.data.materials.append(M['rim'])
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.26, depth=.12, location=(.3, 0, 0), rotation=(0, math.pi / 2, 0))
    hub = bpy.context.active_object; hub.name = 'wheel_hub'; hub.data.materials.append(M['rim'])
    sp = []
    for k in range(10):
        a = (k // 2) * 2 * math.pi / 5 + (k % 2 - .5) * .2
        bpy.ops.mesh.primitive_cube_add(size=1, location=(.3, math.cos(a) * .6, math.sin(a) * .6), rotation=(a, 0, 0))
        s2 = bpy.context.active_object; s2.scale = (.08, .09, .72); s2.name = 'wheel_sp'; s2.data.materials.append(M['rim']); sp.append(s2)
        bv = s2.modifiers.new('bv', 'BEVEL'); bv.width = .02; bv.segments = 2
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.93, depth=.03, location=(-.05, 0, 0), rotation=(0, math.pi / 2, 0))
    dk = bpy.context.active_object; dk.name = 'wheel_disc'; dk.data.materials.append(M['rimd'])
    wparts = [rb, rl, hub, dk] + sp
    for o2 in wparts:
        bpy.context.view_layer.objects.active = o2; apply_mods(o2)
    # rename the body pieces by material, so realcars.js sorts them (body_*, glass_*, paint)
    for k, mn in enumerate(names):
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != k], context='FACES')
        if not bm.faces: bm.free(); continue
        for f in bm.faces: f.material_index = 0
        mm = bpy.data.meshes.new(mn); bm.to_mesh(mm); bm.free(); mm.materials.append(M[mn])
        nm = 'glass_win' if mn == 'glass' else ('body_paint' if mn == 'paint' else 'body_' + mn)
        o2 = bpy.data.objects.new(nm, mm); bpy.context.collection.objects.link(o2)
    bpy.data.objects.remove(ob)
    for o2 in parts:
        if o2.name.startswith('body') or o2.name.startswith('int') or o2.name.startswith('steer') or o2.name.startswith('brake'):
            bpy.context.view_layer.objects.active = o2
            if o2.modifiers: apply_mods(o2)
    # one rim mesh and one steering-wheel mesh (the game clones single meshes), all transforms baked into the vertices
    def join(obs, nm):
        bpy.ops.object.select_all(action='DESELECT')
        for o2 in obs: o2.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); obs[0].name = nm; return obs[0]
    for o2 in bpy.context.scene.objects: o2.select_set(o2.type == 'MESH')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    rimo = join([o2 for o2 in bpy.context.scene.objects if o2.name.startswith('wheel')], 'wheel_rim')
    join([o2 for o2 in bpy.context.scene.objects if o2.name.startswith('steer')], 'steer_wheel')
    wparts = [rimo]
    # extras for the game
    tw = c['tW']; trk = W2 - tw / 2 - .03
    wheels = {'fl': [trk, tR, zF], 'fr': [-trk, tR, zF], 'rl': [trk, tR, zR], 'rr': [-trk, tR, zR]}
    eye = [stx, seatY + .72, zs1 - .1]
    allv = [o2.matrix_world @ v.co for o2 in bpy.context.scene.objects if o2.type == 'MESH' and not o2.name.startswith('wheel') and not o2.name.startswith('steer') for v in o2.data.vertices]
    gx = [v.x for v in allv]; gy = [v.z for v in allv]; gz = [-v.y for v in allv]
    bb = [min(gx), min(gy), min(gz), max(gx), max(gy), max(gz)]
    ex = dict(wheels=wheels, tireR=tR, rimR=c['rR'], tireW=tw, eye=eye, steer=[stx, sty, stz], steerAxis=steerAxis,
              len=bb[5] - bb[2], span=c['W'], hgt=bb[4], bb=bb, src='White City (Blender script tools/models/ilcars.py), CC0')
    # steering wheel parts are exported at the origin (the game places them at extras.steer)
    path = os.path.join(OUT, 'car_' + c['name'] + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=False, export_apply=True, export_yup=True,
                              export_texcoords=False, export_normals=True, export_materials='EXPORT', export_extras=False)
    out = quantize(path, ex)
    open(path, 'wb').write(out)
    print(c['name'], 'tris', sum(len(o2.data.polygons) for o2 in bpy.context.scene.objects if o2.type == 'MESH'), 'kB', len(out) // 1024, 'bb', [round(v, 3) for v in bb])
    if render: do_render(c, render, wparts, wheels)

def quantize(path, ex):
    """KHR_mesh_quantization: positions int16 (node scale carries the extent), normals int8, indices uint16; root extras for the game"""
    import numpy as np
    d = open(path, 'rb').read(); jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); B = d[20 + jl + 8:]
    A, BV = j['accessors'], j['bufferViews']
    CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def get(i):
        a = A[i]; v = BV[a['bufferView']]; n = NC[a['type']]
        return np.frombuffer(B, dtype=CT[a['componentType']], count=a['count'] * n, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
    blob = bytearray(); views = []; accs = []
    def put(arr, typ, comp, target, norm=False, mm=False):
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob.extend(arr.tobytes()); views.append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.nbytes, 'target': target})
        a = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(arr), 'type': typ}
        if norm: a['normalized'] = True
        if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    mscale = {}
    for mi, me in enumerate(j['meshes']):
        P = [get(pr['attributes']['POSITION']) for pr in me['primitives']]; allp = np.concatenate(P)
        ctr = (allp.min(0) + allp.max(0)) / 2; ext = max(1e-4, float(np.abs(allp - ctr).max())) * 1.0001
        mscale[mi] = (ctr, ext)
        for pr, p in zip(me['primitives'], P):
            q = np.round((p - ctr) / ext * 32767).astype(np.int16); q = np.concatenate([q, np.zeros((len(q), 1), np.int16)], 1)
            at = {'POSITION': put(q, 'VEC4', 5122, 34962, True, False)}
            accs[at['POSITION']]['type'] = 'VEC3'
            # VEC3 of shorts must be padded to 4-byte strides: store as a 4-component stride view
            views[-1]['byteStride'] = 8; accs[at['POSITION']]['min'] = (q[:, :3].min(0) / 32767).tolist(); accs[at['POSITION']]['max'] = (q[:, :3].max(0) / 32767).tolist()
            if 'NORMAL' in pr['attributes']:
                n = get(pr['attributes']['NORMAL']); qn = np.round(np.clip(n, -1, 1) * 127).astype(np.int8); qn = np.concatenate([qn, np.zeros((len(qn), 1), np.int8)], 1)
                k = put(qn, 'VEC4', 5120, 34962, True); accs[k]['type'] = 'VEC3'; views[-1]['byteStride'] = 4; at['NORMAL'] = k
            idx = get(pr['indices']).reshape(-1)
            ii = put(idx.astype(np.uint16) if idx.max() < 65535 else idx.astype(np.uint32), 'SCALAR', 5123 if idx.max() < 65535 else 5125, 34963)
            pr['attributes'] = at; pr['indices'] = ii
    # mesh nodes: the decoded position is p = ctr + q*ext -> wrap the mesh in a child node with that transform
    nodes = j['nodes']; extra = []
    for ni, nd in enumerate(nodes):
        if 'mesh' not in nd: continue
        ctr, ext = mscale[nd['mesh']]
        child = {'name': nd['name'], 'mesh': nd['mesh'], 'translation': ctr.tolist(), 'scale': [ext, ext, ext]}
        del nd['mesh']; nd['name'] = nd['name'] + '_n'; extra.append(child); nd.setdefault('children', []).append(len(nodes) + len(extra) - 1)
    nodes.extend(extra)
    j['accessors'] = accs; j['bufferViews'] = views; j['buffers'] = [{'byteLength': len(blob)}]
    j['extensionsUsed'] = sorted(set(j.get('extensionsUsed', []) + ['KHR_mesh_quantization'])); j['extensionsRequired'] = ['KHR_mesh_quantization']
    j['extras'] = ex
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    while len(blob) % 4: blob.append(0)
    return struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)

def do_render(c, outdir, wparts, wheels):
    """preview: tyres + rims on the wheels, studio light, 4 views"""
    os.makedirs(outdir, exist_ok=True)
    tyre = mat('tyre', srgb('#151515'), .9)
    rimobs = []
    for k, (x, y, z) in wheels.items():
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=c['tR'], depth=c['tW'], location=G(x, y, z), rotation=(0, math.pi / 2, 0))
        t = bpy.context.active_object; t.data.materials.append(tyre)
        for o2 in wparts:
            n = o2.copy(); n.data = o2.data; bpy.context.collection.objects.link(n)
            sgn = 1 if x > 0 else -1; r = c['rR']
            n.matrix_world = Matrix.Translation(G(x + sgn * c['tW'] * .12, y, z)) @ Matrix.Diagonal((r * sgn, r, r, 1)) @ o2.matrix_world
            rimobs.append(n)
    for o2 in wparts: o2.hide_render = True
    for o2 in bpy.context.scene.objects:
        if o2.name.startswith('steer'): o2.hide_render = True
    paint = bpy.data.materials['paint|paint']; paint.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*srgb('#e8e9e6'), 1)
    try: paint.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1
    except Exception: pass
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); fl = bpy.context.active_object; fl.data.materials.append(mat('fl', srgb('#8a8784'), .8))
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'; sc.render.resolution_x = 640; sc.render.resolution_y = 400
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.55, .65, .8, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .8
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(40), math.radians(15), math.radians(30))); bpy.context.active_object.data.energy = 4
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
    L = c['L']
    for nm, (dx, dy, dz) in dict(f34=(.85, 1.0, .35), side=(1.0, 0, .12), r34=(.8, -1.0, .4), front=(0, 1, .18)).items():
        d = Vector((dx, -dy, dz)).normalized() * (L * 1.55); tgt = Vector((0, 0, c['H'] * .45))
        cam.location = tgt + d; cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(outdir, c['name'] + '_' + nm + '.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    args = sys.argv[1:]; rd = None
    if '--render' in args: i = args.index('--render'); rd = args[i + 1]; args = args[:i] + args[i + 2:]
    for c in CARS:
        if args and c['name'] not in args: continue
        build(c, rd)
