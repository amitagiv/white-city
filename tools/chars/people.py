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
def face(seed,k=.45,f=0):
    """a different face from a seed: one head shape, two nose shapes and five other features"""
    r=random.Random(seed);w=f;f={r.choice(FHEAD if w else HEAD):r.uniform(.25,.55)}
    for n in r.sample(FNOSE if w else NOSE,2)+r.sample(FMISC if w else MISC,5):f[n]=r.uniform(.5,1)*k
    if w:f.update({'eyes/*-eye-scale-incr':.35,'chin/chin-width-decr':.45,'mouth/mouth-upperlip-volume-incr':.3,'mouth/mouth-lowerlip-volume-incr':.3,'neck/neck-scale-horiz-decr':.3})
    return f
ALON=dict(sex='m',eyes='brown',skin='#b98666',hairc='#2a1b12',stubble=.42,seed=3,hd=1,body=dict(gender=1,age=.52,muscle=.74,weight=.46,race=C(.86,.14)),
  face={'head/head-rectangular':.35,'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.3,'cheek/*-cheek-bones-incr':.45,'cheek/*-cheek-volume-decr':.4,'nose/nose-hump-incr':.25,'eyebrows/eyebrows-trans-down':.12,'eyes/*-eye-height2-incr':.45,'eyes/*-eye-scale-incr':.2,'neck/neck-scale-horiz-incr':.25})
AH=['short02','eyebrow001']+LASH
M=lambda seed,age,mu,we,race,skin,hair,hc,wear,col,**k:dict(sex='m',seed=seed,eyes=k.pop('eyes','brown'),skin=skin,hairc=hc,body=dict(gender=1,age=age,muscle=mu,weight=we,race=race),face=face(seed),wear=wear,hair=hair+LASH,col=col,**k)
F=lambda seed,age,mu,we,race,skin,hair,hc,wear,col,**k:dict(sex='f',seed=seed,eyes=k.pop('eyes','brown'),skin=skin,hairc=hc,lips=k.pop('lips','#b0605a'),body=dict(gender=0,age=age,muscle=mu,weight=we,race=race),face=face(seed,.4,1),wear=wear,hair=hair+LASH,col=col,**k)
def heavy(seed,*a,**k):
    q=(F if 'f'==('f' if seed>30 and seed<50 else 'm') else M)(seed,*a,**k);q['face'].update({'stomach/stomach-pregnant-incr':.38,'stomach/stomach-tone-decr':.6,'head/head-fat-incr':.7,'torso/torso-scale-depth-incr':.35,'neck/neck-double-incr':.4,'neck/neck-scale-horiz-incr':.3});return q
POLO=['namuhekam_male_polo_shirt'];WOOL=['toigo_wool_pants'];TEE='male_casualsuit06'
PEOPLE={
 # the player: Alon, five outfits
 'P1':P(ALON,wear=[TEE,'shoes05'],hair=AH,col=dict(top='#4f6675',shoes=SN())),
 'P2':P(ALON,wear=POLO+WOOL+['shoes05'],hair=AH,col=dict(top='#5f6f52',bottom='#b9a581',shoes=SN('#d9d2c4'))),
 'P3':P(ALON,wear=['male_casualsuit04','shoes06'],hair=AH,col=dict(top='#23262b',bottom='#30343b',shoes=SN('#3a3d42')),text=[('אבן יהודה','f',0,1.33,.045,'#e9e4d8')]),
 'P4':P(ALON,wear=['male_elegantsuit01','shoes03'],hair=AH,col={}),
 'P5':P(ALON,wear=['male_casualsuit05','shoes02'],hair=AH,col={}),
 # men
 'M01':M(11,.52,.55,.5,C(.9,.1),'#c39272',['short01','eyebrow002'],'#1d1511',['male_casualsuit04','shoes05'],dict(top='#33506e',shoes=SN()),stubble=.3),
 'M02':heavy(12,.64,.4,.85,C(1,0),'#cb9c80',['short04','eyebrow003'],'#4a3524',POLO+WOOL+['shoes01'],dict(top='#8b2f33',bottom='#4b4a46'),stubble=.2),
 'M03':M(13,.8,.42,.6,C(.95,.05),'#c49478',['short04','eyebrow005'],'#b9b4ac',['male_casualsuit03','shoes01'],{},browc='#8f8a82'),
 'M04':M(14,.5,.7,.42,C(.1,.9),'#6d4632',['afro01','eyebrow004'],'#14100e',[TEE,'shoes06'],dict(top='#c9a23a',shoes=SN('#e8e6e0'))),
 'M05':M(15,.57,.62,.55,C(.7,.3),'#a87555',['short01','eyebrow004'],'#17110e',['male_casualsuit02','shoes05'],dict(top='#54604a',shoes=SN('#4a4a4a')),stubble=.85),
 'M06':heavy(16,.7,.3,1.0,C(.9,.1),'#c08f70',['short04','eyebrow001'],'#6b6259',['male_casualsuit04','shoes02'],dict(top='#dfe2e4',bottom='#3c4657'),stubble=.25),
 'M07':M(17,.48,.5,.38,C(.85,.15),'#c2916f',['culturalibre_hair_05','eyebrow007'],'#2b1c13',[TEE,'shoes05'],dict(top='#24272c',shoes=SN()),text=[('הדסים','f',0,1.34,.05,'#efe9dc')]),
 'M08':M(18,.6,.6,.5,C(1,0),'#cfa084',['short01','eyebrow008'],'#7a5a3a',['male_casualsuit01','shoes01'],{},eyes='blue',stubble=.2),
 'M09':M(19,.55,.66,.52,C(.6,.4),'#94643f',['short04','eyebrow009'],'#120d0b',['male_worksuit01','shoes02'],{},stubble=.4),
 'M10':M(20,.68,.45,.52,C(1,0),'#c99a7c',['short02','eyebrow010','spamrakuen_sagerfrogs_glasses_01'],'#8a837a',['male_elegantsuit01','shoes03'],{}),
 'M11':M(21,.5,.6,.48,C(.5,.05,.45),'#c79a76',['short03','eyebrow004'],'#1a1412',['male_casualsuit05','shoes05'],dict(shoes=SN('#b9b4a8'))),
 'M12':M(22,.58,.75,.6,C(.8,.2),'#b17e5c',['eyebrow002'],'#1c1410',[TEE,'shoes06'],dict(top='#4f6f86',bottom='#2b2d31',shoes=SN('#33363a')),stubble=.65),
 'M13':M(23,.47,.45,.45,C(.95,.05),'#cc9d7d',['short03','eyebrow012'],'#6b4527',['toigo_fisherman_sweater']+WOOL+['shoes05'],dict(top='#7d8c7a',bottom='#35404f',shoes=SN()),eyes='hazel'),
 'M14':heavy(24,.74,.35,.95,C(.75,.25),'#a97a5a',['short02','eyebrow005'],'#8d8780',POLO+WOOL+['shoes01'],dict(top='#d8d3c6',bottom='#5b5240'),stubble=.6),
 # women
 'F01':F(31,.51,.5,.45,C(.95,.05),'#cf9f83',['long01','eyebrow006'],'#3a2417',['female_casualsuit01','shoes05'],dict(top='#e4ded2',shoes=SN())),
 'F02':F(32,.5,.55,.42,C(.8,.2),'#b98764',['ponytail01','eyebrow007'],'#1f1511',['female_casualsuit02','shoes05'],dict(top='#35607a',shoes=SN())),
 'F03':F(33,.6,.5,.5,C(1,0),'#d0a288',['toigo_curled_under_bob','eyebrow008'],'#5b3a22',['female_elegantsuit01','toigo_mj_cloth_shoes'],{}),
 'F04':F(34,.49,.68,.44,C(.85,.15),'#c08d6c',['ponytail01','eyebrow009'],'#241811',['female_sportsuit01','shoes06'],dict(top='#a83f57',shoes=SN('#e6e3dc'))),
 'F05':F(35,.78,.42,.62,C(1,0),'#cb9f88',['toigo_blunt_bob','eyebrow005'],'#b5b0a8',['toigo_basic_tucked_t-shirt']+WOOL+['toigo_mj_cloth_shoes'],dict(top='#7f9aa6',bottom='#4a4a4f'),browc='#948d84'),
 'F06':F(36,.52,.5,.42,C(.15,.85),'#73492f',['braid01','eyebrow010'],'#130f0d',['toigo_halter_dress_knee_length','toigo_mj_cloth_shoes'],dict(top='#c8803a')),
 'F07':F(37,.55,.5,.5,C(1,0),'#d3a68c',['toigo_curled_under_bob','eyebrow011'],'#a57a45',['toigo_shift_dress','toigo_mj_cloth_shoes'],dict(top='#5a2f44'),eyes='blue'),
 'F08':heavy(38,.66,.3,.95,C(.9,.1),'#c4936f',['toigo_blunt_bob','eyebrow012'],'#2b1a12',['female_casualsuit01','shoes02'],dict(top='#6d3f5e',bottom='#2c3240')),
 'F09':F(39,.5,.5,.45,C(.4,0,.6),'#cc9e78',['cortu_straight_bangs','eyebrow006'],'#120e0d',['toigo_camisole_top']+WOOL+['toigo_mj_cloth_shoes'],dict(bottom='#2a2b30')),
 'F10':F(40,.53,.52,.46,C(.9,.1),'#c89774',['long01','eyebrow007'],'#7c5530',['female_casualsuit02','toigo_mj_cloth_shoes'],dict(top='#d9b9a0'),eyes='green'),
 'F11':F(41,.58,.5,.52,C(.95,.05),'#cd9d80',['toigo_inverted_bob','eyebrow008','spamrakuen_sagerfrogs_glasses_02'],'#3d2718',['toigo_basic_tucked_t-shirt']+WOOL+['shoes05'],dict(top='#e9e4d6',bottom='#6b5a45',shoes=SN())),
 'F12':F(42,.51,.55,.4,C(.7,.3),'#a77350',['faydaen_hair_1','eyebrow009'],'#2d1b11',['toigo_keyhole_tank_top','cortu_jeans_shorts','shoes05'],dict(top='#2f3338',shoes=SN())),
 'F13':F(43,.7,.45,.55,C(1,0),'#cf a28a'.replace(' ',''),['long01','eyebrow010'],'#8b6a4a',['toigo_keyhole_neck_dress','toigo_mj_cloth_shoes'],{}),
 'F14':F(44,.48,.5,.44,C(.9,.1),'#cb9a78',['toigo_blunt_bob_with_bangs','eyebrow011'],'#8a5a30',['female_casualsuit01','shoes06'],dict(top='#3f5f4c',shoes=SN()),text=[('הדסים','f',0,1.27,.045,'#efe9dc')]),
 # police and security
 'C1':M(51,.56,.72,.5,C(.9,.1),'#c08f6e',['short04','eyebrow001'],'#1c1410',POLO+WOOL+['shoes03'],dict(top='#7fa3c4',bottom='#1c2536'),stubble=.2,text=[('משטרה','b',0,1.33,.075,'#14203a'),('משטרה','f',-.085,1.34,.024,'#14203a')]),
 'C2':M(52,.62,.7,.58,C(.75,.25),'#a87755',['short01','eyebrow003'],'#231811',POLO+WOOL+['shoes03'],dict(top='#7fa3c4',bottom='#1c2536'),stubble=.3,text=[('משטרה','b',0,1.33,.075,'#14203a'),('משטרה','f',-.085,1.34,.024,'#14203a')]),
 'C3':F(53,.54,.62,.46,C(.9,.1),'#c79573',['ponytail01','eyebrow006'],'#22160f',['toigo_basic_tucked_t-shirt']+WOOL+['shoes03'],dict(top='#7fa3c4',bottom='#1c2536'),text=[('משטרה','b',0,1.26,.07,'#14203a')]),
}
