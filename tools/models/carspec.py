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
