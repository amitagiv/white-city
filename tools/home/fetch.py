#!/usr/bin/env python3
"""Download the Poly Haven (CC0) furniture models and interior surface scans used by the houses into data/raw/phm (gitignored).
   One file at a time, each file once.   python3 tools/home/fetch.py [names]"""
import json,os,sys,time,urllib.request
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/raw/phm')
MODELS='''sofa_02 sofa_03 Sofa_01 painted_wooden_sofa ArmChair_01 modern_arm_chair_01 mid_century_lounge_chair GreenChair_01 Ottoman_01 CoffeeTable_01 modern_coffee_table_01
modern_coffee_table_02 coffee_table_round_01 industrial_coffee_table gothic_coffee_table small_wooden_table_01 side_table_01 side_table_tall_01 dining_table dining_chair_02 round_wooden_table_01 round_wooden_table_02
WoodenTable_01 WoodenTable_03 wooden_table_02 painted_wooden_table painted_wooden_chair_01 SchoolChair_01 bar_chair_round_01 metal_stool_01 metal_stool_03 wooden_stool_01 GothicBed_01 vintage_day_bed old_bed_frame
modern_wooden_cabinet wooden_bookshelf_worn Shelf_01 steel_frame_shelves_01 wooden_display_shelves_01 drawer_cabinet GothicCabinet_01 GothicCommode_01 ClassicConsole_01 ClassicNightstand_01 painted_wooden_cabinet
painted_wooden_cabinet_02 painted_wooden_nightstand painted_wooden_shelves vintage_cabinet_01 vintage_wooden_drawer_01 chinese_armchair chinese_cabinet chinese_commode chinese_sofa chinese_tea_table chinese_console_table chinese_screen_panels chinese_stool
Rockingchair_01 vintage_grandfather_clock_01 Television_01 boombox Chandelier_01 Chandelier_02 Chandelier_03 modern_ceiling_lamp_01 hanging_industrial_lamp lantern_chandelier_01 chinese_chandelier ceiling_fan desk_lamp_arm_01
industrial_wall_lamp potted_plant_01 potted_plant_02 potted_plant_04 planter_pot_clay ceramic_pot fancy_picture_frame_01 fancy_picture_frame_02 hanging_picture_frame_01 hanging_picture_frame_02 hanging_picture_frame_03 ornate_mirror_01
standing_picture_frame_01 standing_picture_frame_02 wall_clock mantel_clock_01 vintage_telephone_wall_clock alarm_clock_01 antique_ceramic_vase_01 ceramic_vase_01 ceramic_vase_02 ceramic_vase_03 ceramic_vase_04 brass_vase_01 brass_vase_02 brass_vase_03
decorative_book_set_01 book_encyclopedia_set_01 marble_bust_01 horse_statue_01 horse_head bull_head lion_head carved_wooden_elephant concrete_cat_statue chess_set wooden_bowl_01 bananas food_apple_01 food_pomegranate_01 wine_bottles_01 brass_goblets
vintage_electric_kettle vintage_microwave electric_stove pot_enamel_01 brass_pan_01 brass_pot_01 wooden_cutting_board jug_01 carrot_cake strawberry_chocolate_cake croissant wicker_basket_01 wicker_basket_02 throw_pillows_01 gaming_console classic_laptop
metal_office_desk katana_stand_01 wine_barrel_01 vintage_suitcase cardboard_box_01 rubber_duck_toy garden_gnome scandinavian_masonry_heater barrel_stove treasure_chest dartboard metal_trash_can brass_candleholders wooden_candlestick
brass_diya_lantern vintage_oil_lamp wooden_lantern_01 metal_tool_chest metal_toolbox gallinera_chair gallinera_table outdoor_table_chair_set_01 multi_cleaner_bottle watering_can_metal_01 vintage_radio_transceiver bronze_whale_statue
anthurium_botany_01 fern_02 pachira_aquatica_01 planter_box_01 Camera_01 lambis_shell seadogs_compass vintage_video_camera'''.split()
TEX='''herringbone_parquet diagonal_parquet laminate_floor_02 plank_flooring_04 oak_veneer_01 walnut_veneer white_oak_veneer black_oak_veneer marble_01 terrazzo_tiles interior_tiles floor_tiles_06 patterned_terracotta_tiling
smooth_concrete_floor tatami_mat long_white_tiles marble_mosaic_tiles red_brick whitewashed_brick white_planks_clean dark_paneled_wood rough_linen velour_velvet wool_boucle brown_leather leather_white curly_teddy_natural quatrefoil_jacquard_fabric
poly_wool_herringbone beige_wall_001 terracotta_floor_tiles slate_floor white_plaster_02 painted_plaster_wall concrete_wall_006 square_tiles_02 dirty_carpet granite_tile terry_cloth floral_jacquard'''.split()
UA={'User-Agent':'Mozilla/5.0'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for t in range(3):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read();open(p,'wb').write(d);time.sleep(.05);return
        except Exception as e:err=e;time.sleep(2)
    print('FAIL',u,err)
want=sys.argv[1:]
for n in MODELS:
    if want and n not in want:continue
    j=f'{ROOT}/m/{n}/files.json';get(f'https://api.polyhaven.com/files/{n}',j)
    try:g=json.load(open(j))['gltf']['1k']['gltf']
    except Exception as e:print('no',n,e);continue
    get(g['url'],f'{ROOT}/m/{n}/{n}.gltf')
    for k,v in g['include'].items():get(v['url'],f'{ROOT}/m/{n}/{k}')
for n in TEX:
    if want and n not in want:continue
    j=f'{ROOT}/t/{n}/files.json';get(f'https://api.polyhaven.com/files/{n}',j)
    try:d=json.load(open(j))
    except Exception as e:print('no',n,e);continue
    if 'Diffuse' not in d:print('nodiff',n,list(d));continue
    for a,b in(('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')):
        if a in d:get(d[a]['1k']['jpg']['url'],f'{ROOT}/t/{n}/{b}.jpg')
print('done')
