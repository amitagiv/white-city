# Data sources

Every external source used to build the game world, what was taken, and what ships.

| Source | Licence / permission | Used for | Ships in the game |
|---|---|---|---|
| OpenStreetMap via Overture Maps (2026-11-18 release) | ODbL | Even Yehuda buildings, roads, land use, POIs | Derived data `src/ext/eydata.js` |
| Microsoft ML Building Footprints (via Overture) | ODbL | Building outlines | Derived data `src/ext/eydata.js` |
| AWS Terrain Tiles (Mapzen terrarium) | Public (SRTM etc.) | Ground heights | Derived DEM in `eydata.js` |
| Esri World Imagery | Reference only | Roof type/colour classification, tree positions | Only derived classes (`eyroofs.js`, `eytrees.js`); no imagery |
| KartaView street photos | CC BY-SA 4.0 | Visual reference for walls, curbs, lamps, poles, hedges, pavers (v73); v89: 613 photos (one per ~40 m of street, 2017–2026, raw in data/raw/ground/kv) compared side by side with the game from the same spot and heading: dry verges, sidewalks, lamps, poles and wires, bus-stop curbs, the noise walls on the eastern bypass; v146: העצמאות, הבנים, הנוטר photographs read by eye for paver style, kerb paint, garden walls, street trees, wall colours, windows; medians of asphalt, paving, stone and foliage used to calibrate materials | Hand-written facts `src/ext/eyfacts.js` (no imagery) |
| GovMap (Survey of Israel / MAPI) | Permission to the owner, see `docs/permits/govmap-survey-of-israel.md` | Planned: building heights / floors for Even Yehuda | Planned: derived numbers only; raw data in `data/raw/` (not committed) |
| Overture Places (Meta, Microsoft, AllThePlaces via Overture Maps, release 2026-11-18) | CDLA-Permissive-2.0 | Business names, categories, positions and addresses in Even Yehuda (v77 shop fronts, house-number anchors) | `src/ext/eybiz.js` (derived) |

## GovMap request log
| Date | Requests | What | Result |
|---|---|---|---|
| 2026-12-15 | 1 | search-service probe | 401, API token required — stopped |
| 2026-12-17 | 0 | API approved for amitagiv.github.io, client-side only (see permit file). Docs page www.govmap.gov.il/sites/api/index.html read once (no token, no data) | — |
| 2026-12-17 | 3 page views (~84 map tiles) | Public GovMap viewer opened on Even Yehuda (no token, no API), 2026 orthophoto, screenshots kept in data/raw/govmap/view (not committed); host basemaps.govmap.gov.il allowed by the owner | — |
| 2026-12-17 | 56 page views of the public viewer (~50 tiles each), 1:2000, one at a time ~15 s apart, 0 errors | Even Yehuda 2026 orthophoto mosaic (data/raw/govmap/gm_full.png, not committed) for roofs, trees, ground colours, shadow heights, new buildings; only derived numbers ship | tools/evenyehuda/gm_mosaic.py |

| 2026-12-20 | 0 new requests (reuses the cached 2026-12-17 mosaic) | v123 road paint: crosswalk positions/directions and dashed centre-line pieces measured on data/raw/govmap/gm_full.png; only those positions ship (src/ext/eymarks.js) | tools/evenyehuda/gm_marks.py |
| 2026-12-22 | 0 new requests (reuses the cached 2026-12-17 mosaic) | v138 house shapes: roof wings, flat parts and corrected outlines measured on data/raw/govmap/gm_full.png; only the derived rectangles/outlines ship (src/ext/eyshape.js) | tools/evenyehuda/gm_shape.py |
| 2026-12-22 | 0 new requests (reuses the cached 2026-12-17 mosaic) | v142 house details: roof stair rooms, solar fields, patios / covered terraces and carports measured on data/raw/govmap/gm_full.png; only the derived rectangles ship (src/ext/eyhouse.js) | tools/evenyehuda/gm_house.py |
| 2026-12-23 | 0 new requests (reuses the cached 2026-12-17 mosaic) | v146 paving/asphalt tone per street, ground classes re-measured, 52 missing houses of the new neighbourhood traced; only the derived colours, classes and rectangles ship (src/ext/eystreet.js, eyground.js, eyfacts.js) | tools/evenyehuda/gm_street.py, gm_ground2.py |
## Poly Haven textures (v102, 2026-12-18)
- white_stucco_02, white_sandstone_blocks_02, clay_roof_tiles_02 (CC0, https://polyhaven.com), 1k colour/normal/roughness/displacement via api.polyhaven.com / dl.polyhaven.org. Raw downloads in data/raw/ph (not committed); `tools/tex/ph_prep.py` writes the shipped 1k tiles in www/tex/ey/.

## Poly Haven textures (v124, 2026-12-20)
- asphalt_02, herringbone_pavement_02, patterned_concrete_pavers, white_stucco_02, sandstone_blocks_08, clay_roof_tiles_03, park_dirt, synthetic_wood, painted_metal_shutter, withered_grass, metal_plate_02, concrete_floor_01, grass_ground (CC0, https://polyhaven.com), 2k colour/normal/roughness/displacement via api.polyhaven.com / dl.polyhaven.org, one file at a time. Raw in data/raw/ph3 (not committed); tools/tex/ph3_prep.py writes the shipped www/tex/ey/*3_* and det_* maps.

## Ground layers at full resolution (v139, 2026-12-22)
- No new downloads: park_dirt, withered_grass, grass_ground, dense_sand, cracked_red_ground (CC0, https://polyhaven.com, already in data/raw/ph2 and ph3) re-exported by tools/tex/ph4_prep.py to www/tex/ey/hd/ (2048 px PC, 1024 px phones).

## Characters (v140, 2026-12-22)
- MakeHuman community assets (CC0 1.0): base mesh, body/face targets, skins, eyes, hair, clothes, taken read-only from https://github.com/ffunch/vrm-avatar-maker (MIT code, CC0 assets, ASSETS.md) and the MPFB 2 target set; garment normal/AO maps from the MakeHuman clothes packs. Raw in data/raw/mpfb and data/raw/mhclothes (not committed); `tools/chars/build.py` writes www/rb/. Credits: www/rb/CREDITS.txt. Since v141 the scalp hair and its strand texture (www/rb/strands.webp) are procedural (`tools/chars/hair.py`, own work) and the clothes go through our own cloth simulation (`tools/chars/cloth.py`).

## Personal walks and runs (v143, 2026-12-22)
- CMU Graphics Lab Motion Capture (free for any use) from https://github.com/una-dinosauria/cmu-mocap, files named in tools/mocap/gaits.py. Muybridge's photo sequences (public domain) and a sample walking video were used only as a visual reference; nothing of them ships.

## Home interiors (v144, 2026-12-22)
- Furniture and decoration models: Poly Haven (CC0, https://polyhaven.com), fetched once with tools/home/fetch.py, reduced and compressed with tools/home/pack.mjs to www/models/home/. Raw in data/raw/phm (not committed). Models: sofa_02, sofa_03, Sofa_01, painted_wooden_sofa, ArmChair_01, modern_arm_chair_01, mid_century_lounge_chair, GreenChair_01, Ottoman_01, CoffeeTable_01, modern_coffee_table_01, coffee_table_round_01, industrial_coffee_table, gothic_coffee_table, small_wooden_table_01, side_table_01, side_table_tall_01, dining_table, dining_chair_02, round_wooden_table_01, round_wooden_table_02, WoodenTable_01, WoodenTable_03, wooden_table_02, painted_wooden_table, painted_wooden_chair_01, metal_stool_01, metal_stool_03, wooden_stool_01, GothicBed_01, vintage_day_bed, old_bed_frame, modern_wooden_cabinet, wooden_bookshelf_worn, Shelf_01, steel_frame_shelves_01, wooden_display_shelves_01, GothicCabinet_01, GothicCommode_01, ClassicConsole_01, ClassicNightstand_01, painted_wooden_cabinet, painted_wooden_cabinet_02, painted_wooden_nightstand, painted_wooden_shelves, vintage_cabinet_01, vintage_wooden_drawer_01, chinese_armchair, chinese_cabinet, chinese_commode, chinese_sofa, chinese_tea_table, chinese_console_table, chinese_screen_panels, chinese_stool, Rockingchair_01, vintage_grandfather_clock_01, Television_01, boombox, Chandelier_01, Chandelier_02, Chandelier_03, modern_ceiling_lamp_01, hanging_industrial_lamp, chinese_chandelier, ceiling_fan, desk_lamp_arm_01, industrial_wall_lamp, potted_plant_01, potted_plant_02, potted_plant_04, fancy_picture_frame_01, fancy_picture_frame_02, hanging_picture_frame_03, ornate_mirror_01, standing_picture_frame_02, wall_clock, mantel_clock_01, vintage_telephone_wall_clock, alarm_clock_01, antique_ceramic_vase_01, ceramic_vase_01, ceramic_vase_02, ceramic_vase_03, ceramic_vase_04, brass_vase_01, brass_vase_02, brass_vase_03, marble_bust_01, horse_statue_01, horse_head, bull_head, lion_head, carved_wooden_elephant, concrete_cat_statue, chess_set, wooden_bowl_01, bananas, food_apple_01, food_pomegranate_01, vintage_electric_kettle, vintage_microwave, electric_stove, pot_enamel_01, brass_pan_01, brass_pot_01, wooden_cutting_board, jug_01, carrot_cake, strawberry_chocolate_cake, croissant, wicker_basket_02, throw_pillows_01, classic_laptop, metal_office_desk, wine_barrel_01, vintage_suitcase, cardboard_box_01, rubber_duck_toy, garden_gnome, scandinavian_masonry_heater, treasure_chest, dartboard, brass_candleholders, wooden_candlestick, vintage_oil_lamp, wooden_lantern_01, metal_tool_chest, metal_toolbox, gallinera_chair, gallinera_table, watering_can_metal_01, anthurium_botany_01, fern_02, pachira_aquatica_01, planter_box_01, Camera_01, lambis_shell.
- Surface textures www/tex/home/ from Poly Haven scans (CC0, tools/home/fetch.py), made with tools/home/tex.py. All other furniture (sofas, beds, kitchens, lamps, rugs, pictures, ...) is modelled in code (src/decorcat*.js) and drawn for this game.

## Shop interiors (v153, 2026-12-23)
Written descriptions of the real shops, found by web search and used only to choose the layout, materials and stock of each interior in src/shopx.js. No photo, logo or text of theirs ships; every object is modelled in code.
- גוטלה: cafe, restaurant and patisserie, rustic, lots of wood, lounge corners, mixed old furniture, cake counter in front. https://travel.eatrelaxenjoy.com/2018/12/gutale-bistro-even-yehuda.html, https://food.walla.co.il/item/3449033, https://restaurantguru.com/Gutale-Even-Yehuda
- קפה שטמפפר: https://easy.co.il/en/page/10042255, https://www.rest.co.il/rest/80389859 · חצר יין (small, many potted plants, string lights): https://food.walla.co.il/item/3468333, https://www.rest.co.il/rest/80370199
- Haupt (bakery-deli): https://easy.co.il/en/page/26942720 · בוטיק סנטרל (patisserie since 1999): https://boutiquecentral.co.il · Starving (American burgers): https://starving.co.il
- סטופמרקט CITY (butcher, cheese deli, greengrocer, bakery): https://easy.co.il/en/page/26573060, https://stopmarket.co.il · סופר-פארם (wood, warm light, try-me counters in front, pharmacy at the back): https://www.israelhayom.co.il/article/861211
- קולנוע לב (3 halls, snack bar): https://www.lev.co.il/location/even-yehuda · LIFT (machines, free weights, kettlebells, reformer pilates): https://liftprotrainers.com/even-yehuda · תולעת ספרים (books, office supplies, toys): https://easy.co.il/en/page/20060580
- Nothing was found about the inside of the local branches of סימאקי, שוק הרצל, הקולה בעיר, מכבי, אבו יונס and most small shops: they get the usual look of their trade, not a copy.

## Weather and climate (v155, 2026-12-23)
- Monthly table tools/weather/climate_ey.json: Weather Spark, Even Yehuda (https://weatherspark.com/y/98248/Average-Weather-in-Even-Yehuda-Israel-Year-Round), WeatherJourney, Netanya (https://weatherjourney.com/en/weather-netanya-294071), climate-data.org, Netanya (https://en.climate-data.org/asia/israel/center-district/netanya-6379/); an Israel Meteorological Service monthly summary as a cross-check (https://ims.gov.il/sites/default/files/2026-03/January%202026%20Summary_1.pdf). The Service's own long-term table could not be reached. Values that are our own estimates (fog and sharav days, some lows) are listed in the file.
- Weather "right now" (only when the player picks it): Open-Meteo.com, CC BY 4.0 (https://open-meteo.com/en/licence). Fixed coordinates of the town; nothing about the player is sent.

## Trees, parks and playgrounds (v158, 2026-12-24)
- Places of every park, garden, playground, dog park and sports pitch: OpenStreetMap, ODbL (read from the Overture Maps release, which carries the same OSM objects). OSM has no equipment, benches or single trees for the town.
- Outlines and colours of the shade sails, rubber floors, pond, amphitheatre, pump track, skate park and courts: traced on the cached GovMap 2026 orthophoto (Survey of Israel; no new requests, no imagery shipped). What stands UNDER the sails cannot be seen from above: the equipment is our own design.
- Tree heights and a second opinion on missing trees: Meta / WRI global canopy height maps v2 (1 m), CC BY 4.0. https://registry.opendata.aws/dataforgood-fb-forestsv2/ , https://www.nature.com/articles/s41597-026-07882-0 . It measured 29-53 % of our crowns (small garden trees are often missing in it); the rest keep a height from the crown width.
- Cross-check of trees and grass: ESA WorldCover 2021 v200 (10 m), CC BY 4.0, https://esa-worldcover.org . Used for checking only, nothing of it ships.
- Not used: DeepForest (our own crown detection on the same photo already existed), Google imagery.

## Fighting moves (v160, 2026-12-24)
- Strikes: CMU Graphics Lab Motion Capture Database, free for any use (http://mocap.cs.cmu.edu), BVH conversion from github.com/una-dinosauria/cmu-mocap: takes 13_17, 14_02, 15_13, 17_10 (boxing), 79_08, 143_23 (punches), 135_02, 135_04, 135_07, 135_11, 144_05, 144_09, 143_24 (martial arts, kicks), 86_06 (knee), 75_16 (jump kick).
- Push, throw, slips, blocks, steps, all hit reactions, dazed and the forward fall: keyed by hand in tools/mocap/fight.py (own work).
- Not used: Mixamo (use inside games is allowed, https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html, but Adobe staff say the raw animation files may not be handed out, https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400, and nothing found covers a public source repository); Quaternius' CC0 library (looked at, not needed).

## Cars (v168, 2026-12-24)
- 17 real car shapes from the CARLA simulator content repository (https://bitbucket.org/carla-simulator/carla-content, CC BY 4.0), read with tools/models/carla; raw files in data/raw/carla (not committed). Credited in the menu and www/models/CREDITS.txt. Names in the game are neutral, maker's badges are covered or removed.
- Cabins of the 7 il_* street cars and of the 7 simpler CARLA cars: own work (tools/models/cabin.py, cabins.py).

## Own surface textures (v171, 2026-12-25)
- www/tex/ey/{asph4,paver4,gpav4,dirt4,curb4}_*, pv_face, wx_pt, wx_pl, wx_st and hd/*: drawn in code by tools/tex/own171.py, own work. Colours, joint widths and contrast were compared with the owner's own walk videos (reference only, not in the project).

## Garden plants (v180, 2026-12-26)
- www/tex/ey/flora_*: put together by tools/tex/flora.py from single leaves and flowers of Poly Haven plant scans (CC0, https://polyhaven.com: shrub_01-04, periwinkle_plant, gazania and others; raw in data/raw/ph7, not committed) and petals drawn in code. Plant shapes: own work. Which plant stands in which garden is a rule, not a survey.

## Real-looking clothes (v181, 2026-12-26)
- All folds, fabrics, seams and weaves are drawn in code (tools/chars/drape.py, prints.py, cloth.py): own work. Garment base shapes: MakeHuman community, CC0, as before.
- Looked at for reference only (nothing copied or shipped): studio photos of worn clothes in the example folder of github.com/levihsu/OOTDiffusion; fold types https://www.pluralsight.com/blog/creative-professional/the-6-fold-types-every-illustrator-should-know-for-drawing-clothing ; how jeans are made https://www.levi.com/US/en_US/blog/article/our-complete-guide-to-denim-terminology , https://denimhunters.com/how-jeans-are-made-cut-and-sew/ , https://en.wikipedia.org/wiki/Felled_seam .

## Shadows (v182, 2026-12-26)
- Contact shading, contact shadows, lamp shadows: own work, no external assets.

## Surface wear and foot placement (v183, 2026-12-26)
- www/tex/ey/wear.webp: drawn in code by tools/tex/wear183.py, own work. Foot placement: own code.

## First-person eyesight (v184, 2026-12-26)

Own work, no external assets. Built from textbook facts about the eye: pupil about 3 mm by day and 5-6 mm at night, blur = pupil size x difference in dioptres, a blink takes about 0.3 s.

## Car repairs and wheels (v186, 2026-12-26)

No new external assets. The 28 CARLA cars (CC BY 4.0, already credited) were repaired in code; wheels, tyres, brakes, window edges, seals and joint lines are own work.

## Getting in and out of cars (v185, 2026-12-26)

Own work: all moves are keyed in code, no motion files. Truck and van doors are cut from the models already listed above.

## House at אירוס הארגמן 8 (v188, 2026-12-27)

Own work, everything modelled and drawn in code. The owner's own walk video (IMG_1910) was used as a reference only: no picture, person or personal thing from it is in the game or in this repository.

## Home materials and prints (v189, 2026-12-27)
Wood, corduroy, crumpled cotton, wall paint, concrete-look porcelain, basket weave, rug pile and leather are drawn in code (`tools/home/own189.py`), compared by eye with the owner's walk video IMG_1910 (reference only). Book titles, labels, magazines, rugs and the television picture are drawn in the game and made up.

## Human face shapes (v191, 2026-12-27)
ICT-FaceKit (https://github.com/ICT-VGL/ICT-FaceKit), Copyright (c) 2020 USC Institute for Creative Technologies, MIT licence. Its average head and 100 identity directions (from light-stage scans of many people) were fitted onto our own base mesh; every face in the game is a random mix and shows no real person.

Real person: Infinite, 3D Head Scan by Lee Perry-Smith (www.triplegangers.com, Infinite-Realities www.ir-ltd.net), Creative Commons Attribution 3.0 Unported, https://creativecommons.org/licenses/by/3.0/. Copy from the three.js examples (examples/models/gltf/LeePerrySmith). Used for the townsman M08 (shape and skin) and as skin detail on the other men; credited in the menu and www/rb/CREDITS.txt.

Looked at and not used: Google GNM (Apache 2.0, https://github.com/google/GNM; data on a host this machine cannot reach); FaceScape, Eisko, Ten24, 3D Scan Store free scans (research or personal use only).
