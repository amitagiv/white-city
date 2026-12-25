C4 = 'Car/4Wheeled/'
# BMW/Ford: older ones with one atlas
# flat materials of the older models: name pattern -> colour, roughness, metalness (checked in order)
FLAT = [('Licen[sc]e', ('#e8c21c', .5, 0)), ('Polished.*White|M_alum|M_Alum', ('#c9ccd0', .22, .9)), ('Polished.*Black', ('#24272b', .2, .8)), ('Brushed.*White', ('#a9adb1', .42, .8)), ('Brushed.*Black', ('#2a2d30', .45, .6)),
        ('OrangeMetal', ('#e07a18', .3, .1)), ('Rubber', ('#17181a', .85, 0)), ('plastiCbLACK', ('#1c1d20', .6, 0)), ('plasticgrey', ('#4a4d51', .6, 0)), ('Skyblue', ('#2b6fb3', .4, 0)), ('White', ('#e4e4e0', .5, 0)), ('Black', ('#101113', .5, 0)), ('', ('#2a2c30', .6, 0))]
gl = lambda *a: [(x, None) for x in a]
CARS = dict(
 mini=dict(mir=-1, lift=.7, blk=1, dir=C4 + 'Mini2021', sk='SK_Mini2021', st=[('SM_DoorL_Mini2021', 'Door_L'), ('SM_DoorR_Mini2021', 'Door_R')] + gl('Glasses/SM_GlassExt_1', 'Glasses/SM_DoorGlass_Ext1_F?', 'SM_Lights_Mini2021'), tex=[('BodyWork|Bodywork', 'Materials/M_Bodywork_Mini2021'), ('[Ww]heels', 'Materials/M_WheelsFixed'), ('Details|Interior', 'Materials/M_Interior_Mini2021')]),
 ccc=dict(dir=C4 + 'MercedesCCC', sk='SK_MercedesCCC', st=[('SM_MercedesCCC_Door_Front_L', 'Door_L'), ('SM_MercedesCCC_Door_Front_R', 'Door_R')] + gl('Glass/SM_Glass_MercedesCCC_Ext1', 'Glass/SM_Glass_Door?_MercedesCCC_Ext1', 'SM_Light_MercedesCCC'), tex=[('Interior', 'Materials/M_Interior')]),
 patrol=dict(lr=.08, lift=.62, dir=C4 + 'NissanPatrol2021', sk='SM_NissanPatrol2021', st=[('SM_DoorFL_Patrol2021', 'Door_FL'), ('SM_DoorFR_Patrol2021', 'Door_FR'), ('SM_DoorRL_Patrol2021', 'Door_RL'), ('SM_DoorRR_Patrol2021', 'Door_RR')] + gl('Glasses/SM_glassExt1', 'Glasses/SM_DoorGlassExt1_*', 'Lights/SM_*ights*'), tex=[('BodyWork|Bodywork', 'Materials/M_BodyWork_Patrol'), ('Details|Interior', 'Materials/T_Interior_NissanPatrol2021')]),
 mkz=dict(dir=C4 + 'LincolnMKZ2020', sk='SK_Lincoln_MKZ2020', st=[('SM_LincolnDoor_Front_L', 'Door_Front_Left'), ('SM_LincolnDoor_Front_R', 'Door_Front_Right'), ('SM_LincolnDoor_Back_L', 'Door_Rear_Left'), ('SM_LincolnDoor_Back_R', 'Door_Rear_Right')] + gl('Glass/SM_Glass_Lincoln_Ext1', 'Glass/SM_Glass_Door*_Ext1', 'SM_Lincolnv1_lights'), tex=[('Interior', 'Materials/M_Interior_Lincoln')]),
 charger=dict(dir=C4 + 'DodgeCharger2020', sk='SK_Charger2020', st=[('Charger2020_door/SM_DoorFL', 'Door_FL'), ('Charger2020_door/SM_DoorFR', 'Door_FR'), ('Charger2020_door/SM_DoorRL', 'Door_RL'), ('Charger2020_door/SM_DoorRR', 'Door_RR')] + gl('Charger2020_Glass/SM_Charger2020_Glass1', 'Charger2020_Glass/SM_DoorGlass_Ext1_*', 'SM_Lights_Charger2020'), tex=[('Interior', 'Materials/T_Interior__DodgeCharger')]),
 sprinter=dict(emb=(.87, .12, .12), cap=.056, lr=.09, zs=1.1, smin=.1, eye=[.5, 1.75, .95], dir='Truck/Sprinter', sk='SK_Sprinter', st=[('SM_Sprinter_DoorL', 'Door_L'), ('SM_Sprinter_DoorR', 'Door_R')] + gl('SM_Glass_Sprinter_Ext1', 'SM_Door?_Sprinter_Ext1_Door?', 'SM_Sprinter_Lights'), tex=[('BodyWork|Bodywork', 'M_Bodywork_Van'), ('Details2', 'T_Details2_Sprinter'), ('Details', 'T_Details_Sprinter')]),
 t2=dict(emb=(1.03, .17, .12), pt=1, bs=.36, dir='Truck/Volkswagen_T2_2021', sk='SK_Volkswagen_T2_2021', st=[('SM_Volkswagen_T2_2021_DoorL', 'DoorL'), ('SM_Volkswagen_T2_2021_DoorR', 'DoorR')] + gl('SM_Glasses_T2_Ext1', 'SM_Glasses_T2_Ext2', 'SM_Glass_Door?_Ext1', 'SM_Volkswagen_T2_2021_Lights'), tex=[('BodyWork|Bodywork', 'M_Bodywork_T2'), ('Interior', 'T_Interior')]),
 amb=dict(zs=.8, eye=[.43, 1.62, .7], livery=1, dir='Truck/Ambulance', sk='SK_Ambulance', st=[('SM_Ambulance_DoorL', 'Door_L'), ('SM_Ambulance_DoorR', 'Door_R')] + gl('SM_Glass_Ext1', 'SM_Glass_Ext2', 'SM_GlassDoor?_Ext1', 'SM_Ambulance_Lights', 'SM_?Blinker_*'), tex=[('BodyWork|Bodywork', 'T_Bodywork_Ambulance'), ('Details2', 'T_Details02_Ambulance'), ('Details', 'T_Details01_Ambulance')]),
 fire=dict(emb=(1.41, .175, 0), cap=.09, smax=.75, zs=2.6, xs=1., eye=[.73, 2.78, 2.62], livery=1, dir='Truck/Firetruck', sk='SK_Firetruck', st=[('SM_FireTruck_DoorL', 'Door_L'), ('SM_FireTruck_DoorR', 'Door_R')] + gl('Glass_EXT1', 'Glass_EXT2', 'Glass_Door_Ext1_?', 'SM_FireTruck_Lights'), tex=[('Body[Ww]o', 'T_Bodywork_Firetruck'), ('Details02|Details2', 'T_Details2_Firetruck'), ('Details', 'T_Details1_Firetruck')]),
 micra=dict(lampf=1, dir=C4 + 'Nissan_Micra', sk='SK_Nissan_Micra', tex=[('Wheels', 'Materials/T_NissanMicra_Wheel'), ('Details', 'Materials/T_NissanMicra_Detail'), ('Interior', 'Materials/T_NissanMicra_Interior'), ('Bodywork', 'Materials/T_NissanMicra_BodyWork')]),
 tesla=dict(dir=C4 + 'Tesla', sk='SM_TeslaM3_v2', tex=[('wheels', 'Materials/M_tesla_wheels'), ('details', 'Materials/M_Tesla_details'), ('Bodywork', 'Materials/M_Tesla_Bodywork')]),
 leon=dict(rim='hatch', dir=C4 + 'Leon', sk='SK_Seat_Leon'), c3=dict(rim='city', rk=.62, dir=C4 + 'Citroen', sk='SK_Citroen_C3'), prius=dict(mir=1, dskin=1, rim='sedan', rk=.64, dir=C4 + 'Toyota_Prius', sk='SK_Toyota_Prius'),
 jeep=dict(text=1, rim='pickup', rk=.56, dir=C4 + 'Jeep', sk='SK_Jeep_Wrangler_Rubicon'), pat0=dict(rim='suv', rk=.58, dir=C4 + 'Nissan_Patrol', sk='SK_Nissan_Patrol'),
 cop=dict(pol=1, dir=C4 + 'DodgeCharger2020', sk='ChargerCop/SK_ChargerCop', st=[('Charger2020_door/SM_DoorFL', 'Door_FL'), ('Charger2020_door/SM_DoorFR', 'Door_FR'), ('Charger2020_door/SM_DoorRL', 'Door_RL'), ('Charger2020_door/SM_DoorRR', 'Door_RR')] + gl('ChargerCop/Glass/SM_ChargerCop_Glass?', 'Charger2020_Glass/SM_DoorGlass_Ext1_*', 'ChargerCop/SM_Lights_ChargerCop'), tex=[('Interior', 'Materials/T_Interior__DodgeCharger'), ('Props', 'ChargerCop/MaterialsCop/M_Props_ChargerCop'), ('Body[Ww]ork', 'ChargerCop/MaterialsCop/M_Bodywork_ChargerCop')]),
)
CARS['copsuv'] = dict(CARS['patrol'], pol=1, bar=(1.93, -.35))   # police off-roader: the big SUV in police colours

# v174: the rest of the simulator's cars
CARS.update(
 etron=dict(dir=C4 + 'AudiETron', sk='SM_Etron', tex=[('Wheels', 'Materials/T_AudiETron_Wheels'), ('Interior', 'Materials/T_AudiETron_Details')]),
 tt=dict(dir=C4 + 'AudiTT', sk='SM_AudiTT_v1', tex=[('Wheels', 'Texturas/T_Wheels_AudiTT')]),
 a2=dict(rim='city', rk=.62, dir=C4 + 'AudiA2', sk='SK_Audi_A2'),
 gt=dict(rim='suv', rk=.62, dir=C4 + 'BmwGranTourer', sk='SK_BMW_Gran_Tourer'),
 isetta=dict(dir=C4 + 'BmwIsetta', sk='SK_BMW_Isetta'),
 impala=dict(dir=C4 + 'Chevrolet', sk='SK_Chevrolet_Impala', tex=[('Wheels', 'texturas_nuevas/T_Wheels_AudiTT')]),
 cyber=dict(dir=C4 + 'Cybertruck', sk='SM_Cybertruck_v2', tex=[('Interior|interior', 'Materials/M_Cybertruck_interior')]),
 crown=dict(dir=C4 + 'Ford_Crown', sk='SK_Ford_Crown', st=[('SM_Ford_CrownDoor_Front_L', 'Door_Front_Left'), ('SM_Ford_CrownDoor_Front_R', 'Door_Front_Right'), ('SM_Ford_CrownDoor_Rear_L', 'Door_Rear_Left'), ('SM_Ford_CrownDoor_Rear_R', 'Door_Rear_Right')] + gl('Glasses/SM_Glass_FordCrown_Ext1', 'Glasses/SM_Glass_door*_ext1', 'SM_Lights_Ford_Crown'), tex=[('Details', 'Materials/T_Details_FordCrown')]),
 coupe=dict(rim='sedan', rk=.68, dir=C4 + 'Mercedes', sk='SK_MercedesBenzCoupeC1'),
 mustang=dict(dir=C4 + 'Mustang', sk='SM_Mustang_v2', tex=[('Details', 'Materials/T_Mustang_Details')]),
 cooper=dict(rim='city', rk=.6, dir=C4 + 'MIni', sk='SK_Mini_CooperS'),
 mkz0=dict(dir=C4 + 'LincolnMKZ2017', sk='SM_Lincoln_v2', tex=[('Wheels', 'Materials/T_LincolnWheels'), ('Interior_Lincoln', 'Materials/T_LincolnIntDetails'), ('Details_Lincoln', 'Materials/T_LincolnOutDetails')]),
)
