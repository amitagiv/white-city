"""the people of the game (v140). face = MakeHuman targets (folder/name, * = both sides) with weights; age .5 = 25 y, .65 = 44, .8 = 64"""
import random
C=lambda c=.9,a=.1,s=0:{'caucasian':c,'african':a,'asian':s}
LASH=['eyelashes01']
def P(base,**k):d={**base};d.update(k);return d
SN=lambda c='#aaa69d':(c,.97,.3)   # sneakers: one colour, no brand stripes
NOSE=['nose/nose-hump-incr','nose/nose-scale-horiz-incr','nose/nose-scale-horiz-decr','nose/nose-point-up','nose/nose-point-down','nose/nose-width2-incr','nose/nose-volume-incr','nose/nose-volume-decr','nose/nose-curve-concave','nose/nose-scale-vert-incr','nose/nose-scale-depth-incr']
FHEAD=['head/head-oval','head/head-round','head/head-invertedtriangular','head/head-triangular']
FMISC=['chin/chin-width-decr','chin/chin-height-decr','cheek/*-cheek-bones-incr','cheek/*-cheek-volume-incr','cheek/*-cheek-inner-decr','eyebrows/eyebrows-angle-up','forehead/forehead-scale-vert-incr','mouth/mouth-scale-horiz-incr','eyes/*-eye-corner2-up','eyes/*-eye-eyefold-up','mouth/mouth-cupidsbow-incr']
FNOSE=['nose/nose-hump-incr','nose/nose-scale-horiz-decr','nose/nose-point-up','nose/nose-volume-decr','nose/nose-curve-concave','nose/nose-scale-depth-decr','nose/nose-width2-incr']
HEAD=['head/head-oval','head/head-round','head/head-rectangular','head/head-square','head/head-diamond','head/head-triangular','head/head-invertedtriangular']
MISC=['chin/chin-width-incr','chin/chin-width-decr','chin/chin-prominent-incr','chin/chin-height-incr','chin/chin-height-decr','cheek/*-cheek-bones-incr','cheek/*-cheek-volume-incr','cheek/*-cheek-volume-decr','cheek/*-cheek-inner-decr','eyebrows/eyebrows-trans-down','eyebrows/eyebrows-angle-up','eyebrows/eyebrows-angle-down','forehead/forehead-scale-vert-incr','forehead/forehead-trans-forward','ears/*-ear-wing-incr','ears/*-ear-scale-incr','mouth/mouth-scale-horiz-incr','mouth/mouth-scale-horiz-decr','eyes/*-eye-scale-incr','eyes/*-eye-corner2-up','eyes/*-eye-corner2-down','eyes/*-eye-eyefold-down']
def face(seed,k=.62,f=0):
    """a different face from a seed: one head shape, two nose shapes and five other features"""
    r=random.Random(seed);w=f;f={r.choice(FHEAD if w else HEAD):r.uniform(.35,.75)}
    for n in r.sample(FNOSE if w else NOSE,2)+r.sample(FMISC if w else MISC,6):f[n]=r.uniform(.5,1)*k
    if w:f.update({'eyes/*-eye-scale-incr':.35,'chin/chin-width-decr':.45,'mouth/mouth-upperlip-volume-incr':.3,'mouth/mouth-lowerlip-volume-incr':.3,'neck/neck-scale-horiz-decr':.3})
    return f
ALON=dict(sex='m',eyes='brown',skin='#b98666',hairc='#2a1b12',stubble=.42,seed=3,hd=1,body=dict(gender=1,age=.52,muscle=.74,weight=.46,race=C(.86,.14)),
  face={'head/head-rectangular':.35,'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.3,'cheek/*-cheek-bones-incr':.45,'cheek/*-cheek-volume-decr':.4,'nose/nose-hump-incr':.25,'eyebrows/eyebrows-trans-down':.12,'eyes/*-eye-height2-incr':.45,'eyes/*-eye-scale-incr':.2,'neck/neck-scale-horiz-incr':.25},scan=(15,.85),lips='#94604e',lipk=.72,browc='#382619',browk=.34,lid=.17,squint=.42)
AH=['fade','eyebrow001']+LASH
M=lambda seed,age,mu,we,race,skin,hair,hc,wear,col,**k:dict(sex='m',seed=seed,eyes=k.pop('eyes','brown'),skin=skin,hairc=hc,body=dict(gender=1,age=age,muscle=mu,weight=we,race=race),face=face(seed),wear=wear,hair=hair+LASH,col=col,**k)
F=lambda seed,age,mu,we,race,skin,hair,hc,wear,col,**k:dict(sex='f',seed=seed,eyes=k.pop('eyes','brown'),skin=skin,hairc=hc,lips=k.pop('lips','#b0605a'),body=dict(gender=0,age=age,muscle=mu,weight=we,race=race),face=face(seed,.4,1),wear=wear,hair=hair+LASH,col=col,**k)
def heavy(seed,*a,**k):
    q=(F if 'f'==('f' if seed>30 and seed<50 else 'm') else M)(seed,*a,**k);q['face'].update({'stomach/stomach-pregnant-incr':.38,'stomach/stomach-tone-decr':.6,'head/head-fat-incr':.7,'torso/torso-scale-depth-incr':.35,'neck/neck-double-incr':.4,'neck/neck-scale-horiz-incr':.3});return q
POLO=['namuhekam_male_polo_shirt'];WOOL=['toigo_wool_pants'];TEE='male_casualsuit06'
# v149 wardrobe. 'garment#1' = only the top of an outfit, '#2' only its trousers
TE='male_casualsuit06#1';TF='male_casualsuit04#1';LS='male_casualsuit02#1';SH='male_casualsuit03#1';JN='male_casualsuit06#2';JD='male_casualsuit04#2';WP='toigo_wool_pants';CG='toigo_wool_pants';PL='namuhekam_male_polo_shirt'
WT='female_casualsuit01#1';WJ='female_casualsuit01#2';WS='female_casualsuit02#2';TK='toigo_basic_tucked_t-shirt'
BIG=dict(ease=1.17,ease2=1.10,bend=.42);WIDE=dict(ease=1.12,ease2=1.16,bend=.45,bend2=.30);REG=dict(ease=1.09,ease2=1.07)
fx=lambda top=None,bot=None:{k:v for k,v in((1,top),(2,bot)) if v}
f_=lambda kind,col,col2=None,**k:dict(kind=kind,col=col,**({'col2':col2} if col2 else {}),**k)
DN=lambda c='#3f5877',w=.5:f_('denim',c,wash=w)
KNEE=.50;MID=.60;ELB=1.165
SOCK=(.17,'#efece4')
PEOPLE={
 # the player: Alon, five outfits
 'P1':P(ALON,wear=[TE,JN],hair=AH,cut=BIG,fx=fx(f_('solid','#24272c'),DN('#41618a',.42)),tailor=dict(hem=.905),feet=('court',),acc=[('watch',{}),('chain',dict(col='#c9ccd1',drop=.095,pend=False))]),
 'P2':P(ALON,wear=[SH,WP],hair=AH,mood='smile',cut=REG,tailor=dict(leg=KNEE+.02,sleeve=ELB),fx=fx(f_('linen','#e9e2d2'),f_('chino','#7b7a5e')),feet=('sandals',),acc=[('shades',dict(style='way')),('watch',dict(strap='#5a3d28'))]),
 'P3':P(ALON,wear=[LS,CG],hair=AH,mood='calm',cut={**WIDE,'fab':['knit','woven']},fx=fx(f_('hoodie','#5d6470',heather=.28),f_('cargo','#3b3c38')),feet=('runner',dict(main='#e8e5dd',accent='#b9b4a8',mark='#2f5d8a')),acc=[('hood',dict(col='#5d6470')),('bag',dict(side=-1))]),
 'P4':P(ALON,wear=['male_elegantsuit01','shoes03'],hair=AH,mood='cool',col={},acc=[('watch',dict(strap='#2a1c12',case='#d9b75a'))]),
 'P5':P(ALON,wear=[TF,WP],hair=AH,mood='smile',cut=REG,tailor=dict(leg=KNEE+.05),fx=fx(f_('football','#f1c232','#1f3f77',style='v',trim='#1f3f77'),f_('shorts','#1f3f77')),feet=('runner',dict(main='#f2f0ea',accent='#1f3f77',mark='#f1c232')),sock=(.20,'#f1c232'),text=[('10','b',0,1.21,.20,'#f7f4ea'),('פרדס אבן יהודה','b',0,1.375,.034,'#f7f4ea'),('הפרדס','f',0,1.225,.040,'#f7f4ea')]),
 # men
 'M01':M(11,.52,.55,.5,C(.9,.1),'#c39272',['crop','eyebrow002'],'#1d1511',[TE,CG],{},stubble=.3,cut=BIG,fx=fx(f_('solid','#e7e1d3'),f_('cargo','#6d6a50')),feet=('high',),acc=[('chain',dict(col='#c9ccd1',drop=.12)),('bag',dict(side=1,col='#1f2126'))]),
 'M02':heavy(12,.64,.4,.85,C(1,0),'#cb9c80',['side','eyebrow003'],'#4a3524',[SH,WP],{},stubble=.2,mood='smile',tailor=dict(leg=KNEE,sleeve=ELB),fx=fx(f_('linen','#2f4f6e',button='#dfe3e6'),f_('chino','#a8977a')),feet=('sandals','#2b2622'),acc=[('watch',{}),('shades',dict(style='slim'))]),
 'M03':M(13,.8,.42,.6,C(.95,.05),'#c49478',['thin','eyebrow005'],'#b9b4ac',[SH,WP],{},browc='#8f8a82',mood='warm',cut=REG,tailor=dict(sleeve=ELB),fx=fx(f_('check','#dfe5e8','#6f8fae',col3='#b9543f',pitch=.05),f_('chino','#6b6252')),feet=('sandals','#5b4230')),
 'M04':M(14,.5,.7,.42,C(.1,.9),'#6d4632',['afro','eyebrow004'],'#14100e',[TF,WP],{},mood='smile',cut=WIDE,tailor=dict(leg=KNEE-.02),fx=fx(f_('football','#b3262e','#f2efe8',style='sash',trim='#f2efe8'),f_('shorts','#1c1d22')),feet=('runner',dict(main='#f3f1ec',accent='#b3262e',mark='#1c1d22')),sock=(.15,'#efece4'),text=[('7','b',0,1.21,.20,'#f2efe8')]),
 'M05':M(15,.57,.62,.55,C(.7,.3),'#a87555',['crop','eyebrow004'],'#17110e',[LS,JD],{},stubble=.95,cut=REG,fx=fx(f_('solid','#4a5140',heather=.2),DN('#23262c',.25)),feet=('high',dict(main='#1d1e21',accent='#1d1e21',sole='#e9e5da')),acc=[('watch',dict(kind='beads',strap='#5b3a24',case='#c9a25a'))]),
 'M06':heavy(16,.7,.3,1.0,C(.9,.1),'#c08f70',['thin','eyebrow001'],'#6b6259',[TE,WP],{},stubble=.25,mood='warm',tailor=dict(leg=KNEE-.03),fx=fx(f_('breton','#eceae3','#2c3f5e',pitch=.045),f_('shorts','#39424f')),feet=('slide','#22242a')),
 'M07':M(17,.48,.5,.38,C(.85,.15),'#c2916f',['messy','eyebrow007'],'#2b1c13',[LS,WP],{},mood='smile',cut={**WIDE,'fab':['knit','knit']},fx=fx(f_('hoodie','#26365a',heather=.12),f_('sweat','#8b8e92',heather=.4)),feet=('court',),acc=[('hood',dict(col='#26365a')),('pack',dict(col='#30343b'))]),
 'M08':M(18,.6,.6,.5,C(1,0),'#cfa084',['side','eyebrow008'],'#7a5a3a',[SH,WP],{},eyes='blue',stubble=.45,cut=REG,fx=fx(f_('linen','#a9c0d2'),f_('chino','#cdbf9f')),feet=('court',dict(main='#e9dfcf',accent='#8a5a38',sole='#efe9dd')),acc=[('watch',dict(strap='#6b4630',case='#d9b75a'))]),
 'M09':M(19,.55,.66,.52,C(.6,.4),'#94643f',['buzz','eyebrow009'],'#120d0b',['male_worksuit01','shoes02'],{},stubble=.4,acc=[('cap',dict(col='#c65a2a'))]),
 'M10':M(20,.68,.45,.52,C(1,0),'#c99a7c',['side','eyebrow010'],'#8a837a',['male_elegantsuit01','shoes03'],{},acc=[('watch',dict(strap='#1d1410')),('shades',dict(style='slim',clear=True))]),
 'M11':M(21,.5,.6,.48,C(.5,.05,.45),'#c79a76',['messy','eyebrow004'],'#1a1412',[TE,WP],{},mood='cool',cut=WIDE,tailor=dict(leg=KNEE),fx=fx(f_('tiedye','#d8c7a4','#8fb0a8'),f_('shorts','#2a2c31')),feet=('high',dict(main='#d9d4c6',accent='#2a2c31')),sock=(.19,'#efece4'),acc=[('chain',dict(col='#c9ccd1',drop=.10,pend=False)),('tote',dict())]),
 'M12':M(22,.58,.75,.6,C(.8,.2),'#b17e5c',['buzz','eyebrow002'],'#1c1410',[LS,WP],{},stubble=1.05,cut={**REG,'fab':['jersey','jersey']},fx=fx(f_('track','#17181c','#e9e6de'),f_('track','#17181c','#e9e6de')),feet=('runner',dict(main='#1d1e22',accent='#3a3d44',sole='#e9e6de',mark='#e9e6de')),acc=[('watch',dict(case='#2a2c31'))]),
 'M13':M(23,.47,.45,.45,C(.95,.05),'#cc9d7d',['crop','eyebrow012'],'#6b4527',[TE,JN],{},eyes='hazel',freck=.8,mood='smile',cut=BIG,fx=fx(f_('solid','#7e9a86'),DN('#6d8cab',.5)),tailor=dict(hem=.905),feet=('high',),acc=[('cap',dict(col='#e6dfcf',col2='#2f4a3c')),('pack',dict(col='#5c6b4a'))]),
 'M14':heavy(24,.74,.35,.95,C(.75,.25),'#a97a5a',['crop','eyebrow005'],'#8d8780',[SH,WP],{},stubble=.45,mood='warm',tailor=dict(sleeve=ELB),fx=fx(f_('linen','#efeae0'),f_('chino','#3f434b')),feet=('sandals','#4a3526')),
 # women
 'F01':F(31,.51,.5,.45,C(.95,.05),'#cf9f83',['wavy','eyebrow006'],'#4a2f1d',[TE,WJ],{},mood='smile',freck=.3,cut=dict(ease=1.12,ease2=1.03,bend=.4),tailor=dict(hem=.93),fx=fx(f_('solid','#ece6d8'),DN('#7f9ab5',.6)),feet=('court',),acc=[('shades',dict(style='round',col='#5b3a22',lens='#2a1a10')),('tote',{}),('chain',dict(drop=.07,r=.0011))]),
 'F02':F(32,.5,.55,.42,C(.8,.2),'#b98764',['pony','eyebrow007'],'#1f1511',[WT,WS],{},cut=REG,tailor=dict(hem=1.035),fx=fx(f_('breton','#f0ece2','#23314a',pitch=.03),None),feet=('high',dict(main='#efeadd',accent='#c0504a')),sock=(.13,'#efece4'),acc=[('bag',dict(side=1,col='#7a4a2c',size=(.18,.125,.055)))]),
 'F03':F(33,.6,.5,.5,C(1,0),'#d0a288',['bob','eyebrow008'],'#5b3a22',['female_elegantsuit01','toigo_mj_cloth_shoes'],{},mood='calm',acc=[('watch',dict(strap='#d9b75a',case='#d9b75a',face='#f4f1e8')),('chain',dict(drop=.06,r=.0011,pend=False))]),
 'F04':F(34,.49,.68,.44,C(.85,.15),'#c08d6c',['pony','eyebrow009'],'#241811',['female_sportsuit01'],dict(top='#2f4a46',bottom='#1d2024'),mood='smile',feet=('runner',dict(main='#e9d9d6',accent='#c98a86',mark='#2f4a46')),acc=[('cap',dict(col='#efeae0')),('watch',dict(case='#1d1e21'))]),
 'F05':F(35,.78,.42,.62,C(1,0),'#cb9f88',['bob','eyebrow005'],'#b5b0a8',[TK,WP],{},browc='#948d84',mood='warm',fx=fx(f_('dots','#3d5a66','#e9e4d8'),f_('chino','#d8d0bf')),feet=('sandals','#8a6242'),acc=[('chain',dict(col='#e9e2d6',drop=.05,r=.0036,pend=False))]),
 'F06':F(36,.52,.5,.42,C(.15,.85),'#73492f',['braid','eyebrow010'],'#130f0d',['toigo_halter_dress_knee_length'],{},mood='smile',fx=fx(f_('floral','#c9702e',pal=['#f4e2b8','#f0b24a','#7c2f2a'],leaf='#3f5a38')),feet=('sandals','#b98a52'),acc=[('chain',dict(drop=.08,r=.0013))]),
 'F07':F(37,.55,.5,.5,C(1,0),'#d3a68c',['wavy','eyebrow011'],'#a57a45',['toigo_shift_dress'],{},eyes='blue',mood='smile',freck=.4,fx=fx(f_('floral','#f1ece0',pal=['#5f86ad','#86a9c9','#2f5277'],leaf='#7c9a78')),feet=('sandals','#c8a274'),acc=[('bag',dict(side=-1,col='#c9a87c',size=(.19,.13,.055)))]),
 'F08':heavy(38,.66,.3,.95,C(.9,.1),'#c4936f',['bob','eyebrow012'],'#2b1a12',[WT,WJ],{},mood='warm',fx=fx(f_('linen','#8f5a6b',pocket=0,button='#8f5a6b'),DN('#2a3242',.3)),feet=('runner',dict(main='#dcd6ca',accent='#a59c8c',mark='#8f5a6b')),acc=[('watch',dict(kind='beads',strap='#e2d8c6',case='#c98a4a'))]),
 'F09':F(39,.5,.5,.45,C(.4,0,.6),'#cc9e78',['bang','eyebrow006'],'#120e0d',[TE,WP],{},cut=dict(ease=1.13,ease2=1.16,bend=.42,bend2=.3),mood='calm',fx=fx(f_('solid','#d9b7bd'),f_('chino','#2b2d33')),feet=('court',dict(main='#26282d',accent='#26282d',lining='#111111')),acc=[('chain',dict(col='#c9ccd1',drop=.09)),('tote',dict(col='#2d3036',side='R'))]),
 'F10':F(40,.53,.52,.46,C(.9,.1),'#c89774',['long','eyebrow007'],'#7c5530',['toigo_camisole_dress_with_full_skirt'],{},eyes='green',mood='smile',fx=fx(f_('linen','#a8b79a',pocket=0,button='#a8b79a')),feet=('sandals','#7a5236'),acc=[('shades',dict(style='slim',col='#2a1a12',lens='#1f130c'))]),
 'F11':F(41,.58,.5,.52,C(.95,.05),'#cd9d80',['bobb','eyebrow008'],'#3d2718',[TK,WP],{},mood='calm',cut=dict(ease=1.05,ease2=1.14,bend2=.3),fx=fx(f_('breton','#e9e4d6','#6e3b34',pitch=.04),f_('chino','#8a7455')),feet=('court',),acc=[('shades',dict(style='round',col='#4a2a18',clear=True))]),
 'F12':F(42,.51,.55,.4,C(.7,.3),'#a77350',['bun','eyebrow009'],'#2d1b11',['toigo_keyhole_tank_top','cortu_jeans_shorts'],{},mood='cool',fx=fx(f_('solid','#f0ece3'),None),feet=('high',dict(main='#1f2024',accent='#1f2024')),sock=(.15,'#efece4'),acc=[('chain',dict(drop=.10,r=.0013)),('watch',dict(kind='beads',strap='#3a4a57',case='#d9b75a'))]),
 'F13':F(43,.7,.45,.55,C(1,0),'#cfa28a',['bob','eyebrow010'],'#8b6a4a',['toigo_keyhole_neck_dress'],{},mood='warm',fx=fx(f_('floral','#23314a',pal=['#e6dcc6','#c9574a','#e0a04a'],leaf='#5f8a72')),feet=('sandals','#5a3d28'),acc=[('bag',dict(side=1,col='#8a4a35'))]),
 'F14':F(44,.48,.5,.44,C(.9,.1),'#cb9a78',['bobb','eyebrow011'],'#8a5a30',[LS,WJ],{},mood='smile',freck=.6,cut=dict(ease=1.12,ease2=1.03,bend=.4,fab=['knit','photo']),fx=fx(f_('hoodie','#b9a3c4',heather=.12),DN('#3a4c66',.4)),feet=('high',dict(main='#7a3f4c',accent='#7a3f4c')),acc=[('hood',dict(col='#b9a3c4')),('pack',dict(col='#31405a'))]),
 # police and security
 'C1':M(51,.56,.72,.5,C(.9,.1),'#c08f6e',['side','eyebrow001'],'#1c1410',[SH,WP,'shoes03'],{},stubble=.2,tailor=dict(sleeve=ELB),fx=fx(f_('shirt','#7fa3c4',button='#dfe6ec'),f_('chino','#1c2536')),acc=[('watch',{}),('cap',dict(col='#17233c'))],text=[('משטרה','b',0,1.33,.075,'#14203a'),('משטרה','f',-.085,1.365,.022,'#14203a')]),
 'C2':M(52,.62,.7,.58,C(.75,.25),'#a87755',['crop','eyebrow003'],'#231811',[SH,WP,'shoes03'],{},stubble=.9,tailor=dict(sleeve=ELB),fx=fx(f_('shirt','#7fa3c4',button='#dfe6ec'),f_('chino','#1c2536')),acc=[('watch',{}),('shades',dict(style='slim'))],text=[('משטרה','b',0,1.33,.075,'#14203a'),('משטרה','f',-.085,1.365,.022,'#14203a')]),
 'C3':F(53,.54,.62,.46,C(.9,.1),'#c79573',['pony','eyebrow006'],'#22160f',[TK,WP,'shoes03'],{},fx=fx(f_('solid','#7fa3c4'),f_('chino','#1c2536')),acc=[('watch',{}),('cap',dict(col='#17233c'))],text=[('משטרה','b',0,1.26,.07,'#14203a')]),
}
# v190: everybody gets the head of a person that could exist: (seed, strength) of tools/chars/scan.py
SC=dict(M01=5,M02=11,M03=28,M04=9,M05=16,M06=12,M07=7,M08=36,M09=35,M10=34,M11=4,M12=23,M13=29,M14=26,C1=8,C2=20,F01=1,F02=2,F03=33,F04=25,F05=3,F06=6,F07=37,F08=32,F09=17,F10=14,F11=30,F12=24,F13=13,F14=38,C3=21)
REAL='M08'   # this one is a real man: scan and skin of Lee Perry-Smith (CC BY 3.0)
PEOPLE[REAL].update(scan='real',photo=1.,stubble=.12,scank=.25)
for n_,k_ in SC.items():
    p_=PEOPLE[n_];p_.setdefault('scan',(k_,.78 if p_['sex']=='m' else .7));p_.setdefault('lid',.12);p_.setdefault('squint',.14)
    if p_['sex']=='m':p_.setdefault('photo',.5)
