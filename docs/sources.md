# Data sources

Every external source used to build the game world, what was taken, and what ships.

| Source | Licence / permission | Used for | Ships in the game |
|---|---|---|---|
| OpenStreetMap via Overture Maps (2026-11-18 release) | ODbL | Even Yehuda buildings, roads, land use, POIs | Derived data `src/ext/eydata.js` |
| Microsoft ML Building Footprints (via Overture) | ODbL | Building outlines | Derived data `src/ext/eydata.js` |
| AWS Terrain Tiles (Mapzen terrarium) | Public (SRTM etc.) | Ground heights | Derived DEM in `eydata.js` |
| Esri World Imagery | Reference only | Roof type/colour classification, tree positions | Only derived classes (`eyroofs.js`, `eytrees.js`); no imagery |
| KartaView street photos | CC BY-SA 4.0 | Visual reference for walls, curbs, lamps, poles, hedges, pavers (v73); v89: 613 photos (one per ~40 m of street, 2017–2026, raw in data/raw/ground/kv) compared side by side with the game from the same spot and heading: dry verges, sidewalks, lamps, poles and wires, bus-stop curbs, the noise walls on the eastern bypass | Nothing (reference only) |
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
## Poly Haven textures (v102, 2026-12-18)
- white_stucco_02, white_sandstone_blocks_02, clay_roof_tiles_02 (CC0, https://polyhaven.com), 1k colour/normal/roughness/displacement via api.polyhaven.com / dl.polyhaven.org. Raw downloads in data/raw/ph (not committed); `tools/tex/ph_prep.py` writes the shipped 1k tiles in www/tex/ey/.

## Poly Haven textures (v124, 2026-12-20)
- asphalt_02, herringbone_pavement_02, patterned_concrete_pavers, white_stucco_02, sandstone_blocks_08, clay_roof_tiles_03, park_dirt, synthetic_wood, painted_metal_shutter, withered_grass, metal_plate_02, concrete_floor_01, grass_ground (CC0, https://polyhaven.com), 2k colour/normal/roughness/displacement via api.polyhaven.com / dl.polyhaven.org, one file at a time. Raw in data/raw/ph3 (not committed); tools/tex/ph3_prep.py writes the shipped www/tex/ey/*3_* and det_* maps.

## Ground layers at full resolution (v139, 2026-12-22)
- No new downloads: park_dirt, withered_grass, grass_ground, dense_sand, cracked_red_ground (CC0, https://polyhaven.com, already in data/raw/ph2 and ph3) re-exported by tools/tex/ph4_prep.py to www/tex/ey/hd/ (2048 px PC, 1024 px phones).

## Characters (v140, 2026-12-22)
- MakeHuman community assets (CC0 1.0): base mesh, body/face targets, skins, eyes, hair, clothes, taken read-only from https://github.com/ffunch/vrm-avatar-maker (MIT code, CC0 assets, ASSETS.md) and the MPFB 2 target set; garment normal/AO maps from the MakeHuman clothes packs. Raw in data/raw/mpfb and data/raw/mhclothes (not committed); `tools/chars/build.py` writes www/rb/. Credits: www/rb/CREDITS.txt. Since v141 the scalp hair and its strand texture (www/rb/strands.webp) are procedural (`tools/chars/hair.py`, own work) and the clothes go through our own cloth simulation (`tools/chars/cloth.py`).
