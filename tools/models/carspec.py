# hints for carparts.py: what the finder cannot read from the pieces of a model. Outlines: door = (z, y), hood = (x, z), boot = (x, y), metres
def sy(L): return L + [(-x, y) for x, y in reversed(L)]      # right half given, left half mirrored
CHB = sy([(.45, .755), (.51, .78), (.565, .9), (.595, 1.03), (.60, 1.14), (.3, 1.155)])
SPEC = dict(c_mini=dict(nd=1, hclose=34), c_mkz=dict(sedan=1), c_ccc=dict(nd=1, sedan=1), c_patrol=dict(), c_copsuv=dict(), c_prius=dict(sedan=1, bz=-1.93),
    c_tesla=dict(sedan=1, bz=-1.86, boot=sy([(.5, .665), (.585, .74), (.59, .86), (.40, .90), (.47, 1.0), (.56, 1.06), (.56, 1.2), (.48, 1.187)])),
    c_charger=dict(sedan=1, hood='@c_cop', boot=CHB, bz=-1.77), c_cop=dict(sedan=1, boot=CHB, bz=-1.77),
    c_sprinter=dict(leaf=1, nd=1, x0R=.05, sxR=1., door2=[], slide=('RR',)), c_t2=dict(hood=None, doorL='mirror', boot2=[(-.46, .455), (.46, .455), (.46, .865), (-.46, .865)]),
    c_amb=dict(leaf=1, skin=('txT_Ambulance_01', 'txT_Ambulance'), boot=[(.003, .705), (.575, .705), (.575, 2.07), (.003, 2.07)], boot2=[(-.58, .705), (-.003, .705), (-.003, 2.07), (-.58, 2.07)], hood=sy([(.80, 2.0), (.80, 2.4), (.75, 2.58), (.62, 2.72), (.3, 2.735)])),
    c_fire=dict(hood=None, boot=None, nd=1),
    c_micra=dict(hood=sy([(.57, .92), (.60, 1.1), (.585, 1.24), (.50, 1.42), (.42, 1.60), (.2, 1.635)]), boot=sy([(.4, .72), (.5, .745), (.555, .8), (.60, 1.12), (.485, 1.445)])),
    c_c3=dict(nd=1, door2=[[(-.285, .32), (-.92, .32), (-.97, .45), (-1.05, .6), (-1.18, .72), (-1.28, .8), (-1.30, .9), (-1.26, 1.05), (-1.11, 1.42), (-1.0, 1.475), (-.8, 1.51), (-.43, 1.525), (-.40, 1.4), (-.345, 1.02), (-.29, .85)]],
        hood=sy([(.625, 1.02), (.60, 1.3), (.555, 1.655)]) + [(-.35, 1.11), (0, 1.155), (.35, 1.11)]),
    c_leon=dict(nd=1, hood=sy([(.655, .95), (.62, 1.4), (.56, 1.85), (.5, 1.93), (.3, 1.955)]), boot=sy([(.42, .75), (.58, .79), (.64, .93), (.62, 1.03), (.585, 1.06), (.505, 1.385)])),
    c_jeep=dict(nd=1, side=-1, door=[(.36, .69), (-.41, .69), (-.46, .75), (-.49, .9), (-.52, 1.06), (-.56, 1.2), (-.66, 1.71), (.15, 1.68), (.42, 1.19), (.37, 1.05)], hood=sy([(.66, .5), (.70, .57), (.585, 1.57)]), boot=[(-.458, .61), (.455, .61), (.455, 1.062), (-.458, 1.062)], bglass=0, bz=-1.5, take=[('boot', (-.6, .5, -2), (.4, 1.45, -1.5))]),
    c_pat0=dict(leaf=1, take=[('boot2', (-.75, .55, -2.45), (.17, 1.45, -1.98))]))

def L(k, front=None, rear=None): SPEC[k].update(**({'front': front} if front else {}), **({'rear': rear} if rear else {}))
B = lambda *a: ((a[0], a[1], a[2]), (a[3], a[4], a[5]))
L('c_leon', dict(mesh='glass_lens$', box=B(.3, .6, 1.6, .85, .85, 2.1), style=dict(n=2, drl=1)), dict(mesh='glass_(lensR|win)$', box=B(.3, .75, -2.1, .85, 1.0, -1.6)))
L('c_micra', dict(mesh='^(glass_win|body_lampF)$', box=B(.4, .7, 1.25, .75, 1.05, 1.72), style=dict(n=2, drl=3, dark=0, r=.045)))
L('c_c3', dict(mesh='glass_lens$', box=B(.44, .6, 1.5, .8, .92, 1.92), style=dict(n=2, drl=2, dark=0, r=.05)), dict(mesh='Citroen_Lights', box=B(.58, .65, -1.9, .8, 1.28, -1.5)))
L('c_prius', dict(mesh='glass_lens$', box=B(.4, .5, 1.5, .85, 1., 2.2), style=dict(n=3, drl=0, r=.03)))
L('c_jeep', dict(mesh='OrangeMetal', box=B(.28, .8, 1.5, .55, 1.1, 1.7), del_=0), dict(quad=[(.6, .82, -1.603), (.6, .98, -1.603), (.71, .98, -1.603), (.71, .82, -1.603)], del_=0))
L('c_pat0', dict(mesh='glass_lens$', box=B(.44, .78, 1.8, .92, 1.12, 2.12), style=dict(n=2, drl=1, dark=0, r=.055)), dict(mesh='LigthBack|NissanP', box=B(.74, .72, -2.15, .92, 1.1, -1.95)))
L('c_tesla', dict(mesh='glass_lens$', box=B(.44, .6, 1.75, .9, .9, 2.32), style=dict(n=3, drl=1, r=.028)), dict(mesh='glass_(lensR|win)$', box=B(.33, .8, -2.3, .86, 1.05, -1.8)))
for k, a, b in (('il_city', 2, 3), ('il_hatch', 2, 0), ('il_sedan', 3, 1), ('il_ev', 4, 2), ('il_suv', 3, 0), ('il_van', 1, 3), ('il_pickup', 2, 1)): SPEC[k] = dict(SPEC.get(k, {}), st=dict(n=a, drl=b))

for k, z in (('c_mini', -1.02), ('c_micra', -1.05), ('c_c3', -1.05), ('c_charger', -1.15), ('c_cop', -1.15), ('c_prius', -1.2)): SPEC[k]['boottub'] = z
SPEC['c_mini'].update(trim=.30, bthick=.26); SPEC['c_c3'].update(bthick=.24); SPEC['c_prius']['boottub'] = -1.35; SPEC['c_jeep']['bthick'] = .4
SPEC['c_tesla'].update(thick=.28, tubcut=.28); SPEC['c_leon'].update(tubcut=.28); SPEC['c_t2'].update(thick=.07, trim=.07); SPEC['c_sprinter'].update(bthick=.28); SPEC['c_charger'].update(hsoft=.03)
SPEC['c_ccc'].update(cutp=1)
SPEC['c_c3'].update(tubcut=.28); SPEC['c_mini'].update(tubcut=.15); SPEC['c_t2'].update(tubcut=.14)
SPEC['c_ccc'].update(close=16, tubcut=.25)
SPEC['c_ccc']['cover'] = [('disc', 0, .625, .095, 1, (120, 123, 128))]; SPEC['c_mkz']['cover'] = [('strip', 0, .975, .72, -.075, (14, 14, 16))]; SPEC['c_charger']['cover'] = [('strip', .43, .665, .24, .05, (16, 16, 18))]
SPEC['c_pat0'].update(cover=[('disc', x, .725, .035, 1, (22, 22, 24)) for x in (-.27, .27)] + [('disc', .23, 1.08, .05, -1, (60, 62, 66))])
for k in ('c_charger', 'c_cop'): L(k, None, dict(mesh='^glass_(lensR|win)$', span=1, box=B(0, .84, -2.45, .84, 1.049, -2.1), deep=.16)); SPEC[k]['rm'] = [((-.45, .84, -2.45), (.45, 1.0, -2.2))] if 0 else ()
SPEC['c_ccc'].update(hull=1, close=5); SPEC['c_c3']['tubcut'] = .15; SPEC['c_tesla'].update(thick=.19, tubcut=.15)
SPEC['c_pat0'].update(cover=(), rm=[((-.6, .78, 2.2), (.6, .85, 2.3)), ((.45, 1.12, -2.12), (.6, 1.23, -2.0))]); SPEC['c_charger']['cover'] = [('strip', .365, .652, .19, .042, (16, 16, 18))]; SPEC['c_mkz']['cover'] = [('strip', 0, .975, .82, -.075, (14, 14, 16))]
SPEC['c_cop']['cover'] = SPEC['c_charger']['cover']
SPEC['c_amb']['bz'] = -2.95; SPEC['c_fire']['nd'] = 0; SPEC['c_jeep'].update(boot=None, take=(), tubcut=.2)
for k in ('c_patrol', 'c_copsuv'): SPEC[k].update(trim=.32, thick=.24)
SPEC.setdefault('il_pickup', {})['bclip'] = .09
SPEC['c_mkz']['topaint'] = [((-.93, .82, -1.72), (-.76, 1.06, -1.32))]

# v174: ten more
SPEC.update(c_etron=dict(), c_tt=dict(nd=1), c_a2=dict(), c_gt=dict(), c_isetta=dict(hood=None, nd=1), c_impala=dict(sedan=1), c_cyber=dict(), c_coupe=dict(nd=1, sedan=1), c_mustang=dict(nd=1, sedan=1), c_crown=dict(sedan=1))
L('c_etron', dict(mesh='glass_lens$', box=B(.44, .7, 1.9, .9, .92, 2.34), style=dict(n=3, drl=1, r=.028)), dict(mesh='glass_lensR$', box=B(.22, .95, -2.36, .85, 1.06, -1.88)))
L('c_tt', dict(mesh='glass_lens$', box=B(.52, .6, 1.55, .92, .83, 1.98), style=dict(n=2, drl=2, r=.045)), dict(mesh='glass_lensR$', box=B(.5, .72, -2.02, .92, .9, -1.55)))
L('c_a2', dict(mesh='glass_lens$', box=B(.45, .7, 1.48, .74, .92, 1.76), style=dict(n=2, drl=0, dark=0, r=.05)), dict(mesh='AudiA2_', box=B(.53, .7, -1.78, .78, 1.05, -1.55)))
L('c_gt', dict(mesh='glass_lens$', box=B(.5, .6, 1.78, 1., .84, 2.2), style=dict(n=2, drl=3, r=.045)), dict(mesh='BmwGran', box=B(.4, .75, -2.22, 1., 1.03, -1.78)))
L('c_isetta', None, dict(mesh='glass_lensR$', box=B(.33, .55, -1.1, .45, .63, -.98)))
L('c_impala', dict(mesh='glass_lens$', box=B(.48, .5, 2.36, .9, .73, 2.62), style=dict(n=2, drl=0, dark=0, r=.05)), dict(mesh='glass_lensR$', box=B(.44, .64, -2.58, .84, .84, -2.28)))
L('c_coupe', dict(mesh='LightsFront', box=B(.55, .55, 2.0, 1.02, .8, 2.4), style=dict(n=2, drl=2, r=.04)), dict(mesh='LightsBack', box=B(.28, .74, -2.52, 1., 1.02, -1.85)))
L('c_crown', dict(mesh='glass_lens$', box=B(.34, .55, 2.2, .85, .76, 2.78), style=dict(n=2, drl=0, dark=0, r=.05)), dict(mesh='glass_lensR$', box=B(.2, .64, -2.42, .85, .97, -2.08)))
SPEC['c_etron'].update(door2=[[(-.12, .40), (-.51, .40), (-.84, .56), (-.90, .59), (-1.02, .79), (-1.215, .90), (-1.26, 1.10), (-1.235, 1.185), (-1.04, 1.496), (-.33, 1.528), (-.265, 1.17), (-.145, 1.0)]],
    boot=sy([(.53, .772), (.59, .80), (.625, .98), (.64, 1.08), (.60, 1.30), (.555, 1.50), (.3, 1.53)]))
SPEC['c_gt'].update(door=[(-.14, .235), (.93, .23), (.962, .70), (.922, .85), (.855, .93), (.48, 1.30), (.27, 1.40), (.02, 1.444), (-.30, 1.46), (-.215, 1.026), (-.153, .864)],
    door2=[[(-.148, .235), (-.76, .247), (-.924, .528), (-1.053, .66), (-1.32, .814), (-1.362, .89), (-1.354, 1.063), (-1.285, 1.424), (-.339, 1.469), (-.252, 1.026), (-.16, .864)]],
    hood=sy([(.79, 1.07), (.87, 1.23), (.88, 1.5), (.82, 1.71), (.41, 1.96), (.2, 2.03)]), boot=sy([(.6, .445), (.64, .46), (.69, .58), (.706, .79), (.69, .97), (.735, 1.06), (.78, 1.12), (.63, 1.42), (.3, 1.425)]))
SPEC['c_coupe'].update(door=[(-.456, .304), (-.344, .257), (-.06, .237), (.974, .232), (1.006, .35), (1.036, .67), (1.01, .884), (.91, .985), (.80, .99), (.55, 1.145), (.35, 1.275), (.066, 1.38), (-.23, 1.42), (-.506, 1.419), (-.494, 1.038), (-.576, .96), (-.59, .747), (-.53, .449)],
    hood=sy([(.85, .885), (.856, 1.54), (.83, 2.14), (.735, 2.22), (.64, 2.32), (.3, 2.33)]), boot=sy([(.16, .765), (.39, .79), (.69, .886), (.70, 1.09), (.66, 1.14), (.55, 1.153)]))
SPEC['c_mustang'].update(door=[(-.53, .397), (.668, .397), (.693, .60), (.648, .872), (-.613, .872), (-.585, .6)], hood=sy([(.68, 1.075), (.585, 2.12), (.5, 2.2), (.3, 2.22)]))
SPEC['c_cyber'].update(hood=sy([(.93, 2.23), (.97, 2.7), (.76, 2.93), (.3, 2.99)]) + [(-.4, 2.27), (0, 2.28), (.4, 2.27)])
L('c_mustang', dict(mesh='LightsText', box=B(.6, .62, 2.12, .84, .84, 2.24), style=dict(n=1, drl=0, dark=0, r=.055)), dict(mesh='LightsText', box=B(.48, .58, -2.34, .72, .8, -2.2)))
SPEC['c_cyber'].update(drop=1, boottub=-1.55); SPEC['c_impala'].update(boottub=-1.45); SPEC['c_crown'].update(boottub=-1.35); SPEC['c_mustang'].update(boottub=-1.4)
SPEC['c_cyber'].update(bglass=0); SPEC['c_coupe'].update(bz=-1.86, boottub=-1.35)

SPEC['c_dcab'] = dict(SPEC['c_patrol'], boot=None)   # v178: the pickup (carfix.py)
# v185: the models' own door mirrors where they cannot be told from the body by themselves: (least x, y from, y to, z from, z to)
for _k, _m in dict(c_coupe=(.85, .95, 1.13, .47, .68), c_tt=(.73, .94, 1.19, .32, .50), c_etron=(.78, 1.06, 1.17, .50, .83), c_jeep=(.65, 1.10, 1.41, .25, .37), c_crown=(.74, .93, 1.08, .81, .92), c_sprinter=(.90, 1.32, 1.68, 1.45, 1.69), c_mustang=(.82, .85, 1.04, .20, .34)).items(): SPEC.setdefault(_k, {})['mir'] = _m
# v185: the trucks of iltrucks.py: cab doors (outline = door() there), nothing else to find
import math as _m
_a = [(2.15 + .655 * _m.cos(t), .48 + .655 * _m.sin(t)) for t in [_m.pi / 2 + .1 - i * .06 for i in range(40)] if .48 + .655 * _m.sin(t) > .985]
_door = [(2.07, 1.13)] + _a + [(2.62, .985), (3.50, .985), (3.52, 1.35), (3.38, 1.87), (3.215, 2.49), (2.07, 2.49)]
for _k in ('truck_box', 'truck_tip', 'truck_bin', 'truck_flat'): SPEC[_k] = dict(doorL=_door, doorR=_door, hood=None, boot=None, boot2=None, fuel=0, glove=0, dmax=1.6, mir=(1.0, 1.2, 2.6, 2.6, 4.2), thick=.14, trim=.2)
# v185: the camper van's cab doors, its cargo door on the right (slides), its own chrome mirrors
_cab = [(.822, .775), (1.46, .775), (1.52, .70), (1.64, .485), (1.90, .485), (1.90, 1.15), (1.84, 1.30), (1.70, 1.62), (1.62, 1.80), (.822, 1.80)]
SPEC['c_t2'].update(doorL=_cab, doorR=_cab, door2L=[], door2R=[[(-.378, .475), (.778, .475), (.778, 1.80), (-.378, 1.80)]], slide=('RR',), dmax=.85, mir=(.72, 1.05, 1.56, 1.66, 1.98))
SPEC.setdefault('c_cyber', {})['glove'] = 0
# v185: the fire engine's cab doors
_fd = [(2.385, 1.455), (2.55, 1.45), (2.70, 1.40), (2.825, 1.30), (2.905, 1.21), (3.627, 1.21), (3.622, 1.637), (3.61, 2.07), (3.56, 2.34), (3.50, 2.67), (3.42, 3.03), (3.32, 3.125), (2.385, 3.13)]
SPEC['c_fire'].update(doorL=_fd, doorR=_fd, boot2=None, fuel=0, glove=0, dmax=2.2, mir=(1.40, 1.95, 3.12, 2.95, 3.8), thick=.12)
# v185: the panel van's cab doors (found by themselves they took a piece of the roof along)
_sd = [(.70, .345), (1.4625, .335), (1.525, .725), (1.54, .76), (1.69, .86), (1.69, 1.56), (1.60, 1.72), (1.32, 2.01), (1.16, 2.06), (.92, 2.104), (.60, 2.137), (.604, 1.64), (.624, 1.07), (.664, .99), (.67, .75), (.695, .45)]
SPEC['c_sprinter'].update(doorL=_sd, doorR=_sd)
# ... and its two rear doors, windows included
_rd = [(0, .525), (.74, .528), (.80, .58), (.825, .68), (.825, 1.32), (.79, 1.74), (.75, 2.04), (.68, 2.40), (.655, 2.50), (0, 2.51)]
SPEC['c_sprinter'].update(boot=_rd, boot2=[(-x, y) for x, y in _rd])
SPEC['c_sprinter'].update(leafz=(-2.2, 'Details2', -2.77), bthick=.11, bglass=0, bz=-2.8)

# v186
SPEC['c_leon']['mir'] = (.70, .94, 1.16, .40, .65); SPEC['c_leon']['bthick'] = .32; SPEC['c_micra']['bthick'] = .32
SPEC['c_micra']['front']['style'].update(dark=1); SPEC['c_jeep']['front'].pop('del_', None)
SPEC['c_etron'].pop('mir', None); SPEC['c_etron']['rear'] = None
SPEC['c_etron']['mo'] = .13
# joints that ran in a zigzag beside a crease the body has already: (part, only above this height)
SPEC['c_jeep']['nogap'] = ('hood', 0); SPEC['c_micra']['nogap'] = ('boot', .97); SPEC['c_leon']['nogap'] = ('boot', .99); SPEC['c_etron']['nogap'] = ('boot', 1.42)
SPEC['c_etron']['take'] = [('boot', (-.7, .98, -2.5), (.7, 1.12, -1.95))]
SPEC['c_a2']['take'] = [('boot', (-.6, .69, -1.8), (.6, 1.08, -1.66))]
SPEC['c_leon'].update(boottub=-1.15)
SPEC['c_pat0']['tubclear'] = (.62, .70, 1.4, -2.26, -1.45)
