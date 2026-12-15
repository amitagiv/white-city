# Data sources

Every external source used to build the game world, what was taken, and what ships.

| Source | Licence / permission | Used for | Ships in the game |
|---|---|---|---|
| OpenStreetMap via Overture Maps (2026-11-18 release) | ODbL | Even Yehuda buildings, roads, land use, POIs | Derived data `src/ext/eydata.js` |
| Microsoft ML Building Footprints (via Overture) | ODbL | Building outlines | Derived data `src/ext/eydata.js` |
| AWS Terrain Tiles (Mapzen terrarium) | Public (SRTM etc.) | Ground heights | Derived DEM in `eydata.js` |
| Esri World Imagery | Reference only | Roof type/colour classification, tree positions | Only derived classes (`eyroofs.js`, `eytrees.js`); no imagery |
| KartaView street photos | CC BY-SA 4.0 | Visual reference for walls, curbs, lamps, poles, hedges, pavers (v73) | Nothing (reference only) |
| GovMap (Survey of Israel / MAPI) | Permission to the owner, see `docs/permits/govmap-survey-of-israel.md` | Planned: building heights / floors for Even Yehuda | Planned: derived numbers only; raw data in `data/raw/` (not committed) |

## GovMap request log
| Date | Requests | What | Result |
|---|---|---|---|
| 2026-12-15 | 1 | search-service probe | 401, API token required — stopped |

| Overture Places (Meta, Microsoft, AllThePlaces via Overture Maps, release 2026-11-18) | CDLA-Permissive-2.0 | Business names, categories, positions and addresses in Even Yehuda (v77 shop fronts, house-number anchors) | `src/ext/eybiz.js` (derived) |
