# CLAUDE.md — White City (עיר לבנה)

This is a GTA-style open-world browser game. Since v71 the map is one landmass around the real town of Even Yehuda (the Sharon: Netanya, Herzliya, Ra'anana, Kfar Saba, the Samaria hills) with a Tel-Aviv-like Bauhaus city in the south. It has cars, buses and trucks, planes, jets, helicopters, boats, police, boxing, an island, a forest and a town. It ships as **one self-contained HTML page** on **three.js r128** (plain JavaScript, no framework). Since v106 the source is a tree of real files under `src/` assembled by a zero-dependency Node build (`build.mjs`); see "Source and build".

All UI text is **Hebrew (RTL)**. Keep any new in-game text in Hebrew.

The owner is Amit. He gives short, enthusiastic, informal feedback in English ("make it look like real life", "make no mistakes"). He cares most about the following, roughly in this order:

- Visual realism: vehicles, lighting, characters.
- Movement and animation that look human.
- Flight that is fun: arcade-fast and hard to crash.
- More content: vehicles, map areas.

## Where things live

- **GitHub is the home of the project:** `https://github.com/amitagiv/white-city` (public).
  - Play it at **https://amitagiv.github.io/white-city/**. GitHub Pages serves the `docs/` folder on `main`.
  - **Own website (Netlify):** `netlify.toml` at the repo root makes Netlify publish `docs/` as-is (no build command; redeploys only when docs/ changes; no-cache headers for index.html, sw.js, followers.json). Amit connects the repo once in Netlify (Add new site → Import from Git → white-city, branch main); every push to main then goes live on the Netlify address too. After the address is known, regenerate `app_src/qr.png` for it.
  - `docs/` is the installable PWA. It holds index.html, a local three.min.js, the rb/env/tex assets, the manifest, icons and sw.js. `python build_app.py` regenerates it as an exact copy of `app/`. Never edit `docs/` by hand.
- **Ship a change:**
  1. Edit `src/` (or run `npm run dev`: rebuilds and reloads the browser on every save).
  2. Run `node build.mjs` (= `npm run build`; `python build_all.py` still works and calls it).
  3. Run the tests and look at the screenshots.
  4. Run `python build_app.py`, which refreshes `app/`, `app.zip` and `docs/`.
  5. `git commit`, then `git push`. Pages redeploys in about a minute.
  - The version string inside `sw.js` changes on every build, so installed phones pick up the update.
- **Preview a branch without deploying:** run `python build_app.py`, commit `docs/` on the branch and push. The branch is then playable at `https://raw.githack.com/amitagiv/white-city/<branch>/docs/index.html` within seconds. Pages only serves `main`.
  - Or run it locally (always works; `www/index.html` is committed, so no build is needed): `git clone -b <branch> https://github.com/amitagiv/white-city`, then `cd white-city`, then `python serve.py`, then open http://localhost:8080/index.html.

## Golden rules

1. **Never hand-edit `dist/index.html`, `www/index.html` or `docs/`.** They are build outputs. Edit the files in `src/`, then run `node build.mjs`.
2. **The source is the code.** Every line of the game lives in exactly one file under `src/`, at the place it runs. To change a feature, open its file and edit it — there are no anchors and no patch order any more.
3. **Bump the version label** on every ship. It is in three places (all `גרסה NN`): the `#buildtag` div at the end of `src/page.html` (long Hebrew summary), `src/menu.js` (`wcmtag`, start menu) and `src/v46.js` (`wcver`, corner).
4. **The build syntax-checks both pages** (`node --check` on the production and the test script). A syntax error used to give a black screen with no message; now the build fails and prints it.
5. **Verify visually before claiming something works.** Serve `www/`, open it, and take screenshots (see Testing). Look at the frames yourself. Many past "fixes" only became right after looking at strips of frames.
6. Keep everything free and redistributable (CC0, MIT or similar). See Assets.
7. Add a row to the version table below for every shipped version that adds a system (what, which files, debug hooks, test).

## Source and build (since v106)

The game used to be built by 94 ordered string-patch scripts (`src/build*.py`, each `R=[(anchor, replacement)]` applied to a base page). In v106 their output was flattened back into real source files: `node build.mjs` now produces **byte-for-byte** the page the old chain produced (checked when migrating). The old builders are kept in `src/legacy/builders/` as history only; they are not run.

**Why this stack.** The game is one shared scope (`(function(){'use strict'; ... })()`, ~18k lines, 6.9 MB with data) where hundreds of modules read each other's variables. Converting that to ES modules/TypeScript/Vite would mean rewriting every cross-reference for no visible gain, and a framework adds nothing to a canvas game. So: plain JS + three.js r128 as before, real files, a 0.4 s build with no dependencies, live reload, and the single-file PWA output kept (phones, the APK and the Pages site all depend on it).

**How the build works.** `build.mjs` starts at `src/page.html` and expands three comment directives (they are comments, so every file is still valid JS/CSS on its own):

- `/*@include src/path.js*/` — paste that file here (recursive; paths from the repo root). A feature file sits exactly where its code runs: e.g. `src/core/15-instanced-props.js` includes `src/evenyehuda.js`, which includes `src/eyland.js`, which includes `src/karaso2.js`.
- `/*@base64 src/ext/tex/x.png*/` — paste a file as base64 (tree bark/leaf textures).
- `/*@if test*/A/*@else*/B/*@endif*/` — A in the test build (`www/index.html`: title "TEST", local three.min.js, `__wc` test hooks, `__cam` camera override, the car/people test panel `src/test/panel.js`), B in production (`dist/index.html`). Only six such spots exist; keep test-only code behind it.

Commands (Node ≥ 18; no `npm install` needed to build):

```bash
node build.mjs           # or: npm run build   -> dist/index.html + www/index.html, both syntax-checked
node build.mjs --dev     # or: npm run dev     -> serves www/ on :8080, rebuilds + reloads the page on every src/ save
node build.mjs --check   # build in memory + syntax check only
python build_app.py      # after a build: app/, app.zip, docs/ (or: npm run app = both)
```

**Adding a feature.** Write `src/<feature>.js` and put `/*@include src/<feature>.js*/` where it must run: at the top level of the game (in the right `src/core/NN-*.js`, order matters — code runs top to bottom), or inside the module whose private variables it needs (e.g. inside `EYC` in `src/evenyehuda.js` for Even Yehuda buildings, inside `INT` in `src/interiors.js` for interiors, inside `VEH` in `src/air.js` for aircraft). Generated data goes in `src/ext/` (the tools in `tools/` write there directly; just rebuild).

## Repo layout

```
build.mjs           the build (+ --dev server with live reload). build_all.py = wrapper that calls it
package.json        npm scripts only (build, dev, check, app, serve, shots); no dependencies
serve.py            static server for www/ on :8080 (no live reload)
build_app.py        app/ + app.zip + docs/ (PWA) from www/ + dist/
src/
  page.html         the page: head (quality ladder, iOS guards), markup, includes of the CSS and the game script
  page/style*.css   the page's CSS
  core/NN-*.js      the base game in run order, split at its section headers: 00-start (opens the game IIFE),
                    01-basics, 02-renderer, 03-map-constants (terrain: israel_gy, wild_gy, eydata, ey_gy…),
                    04 collision, 05/10 batching, 06-07 materials, 08 sky, 09 post, 11 nav HUD, 12 shops,
                    13 build city (island, forest, israel, hoods, cities), 14 PBR ground + nature/trees,
                    15 props + wild/life/Even Yehuda, 16-18 gulls/audio/effects + people, animation, rocketbox,
                    multiplayer, emotes, moves, aircraft (air.js = VEH), cars; 19-35 state, damage, shooting,
                    melee, enter/exit, player, peds, traffic (bus), police, missions, taxi, prompts;
                    36 HUD (worldmap, flytouch), 37 camera, 38 input, 39 menus, 40 boat, 41 loop
                    (+ interiors, followers, chunks, extras, menu, ocean, realcars, v46, extras2; closes the IIFE)
  *.js              feature modules (one file per feature; nested ones are included by their parent)
  ext/              generated data modules (eydata, eyroofs, eytrees, eyground, eybiz, mocap, moves, box,
                    emotes, cars3data…), GLTFLoader, ez-tree, and tex/ (base64-inlined textures)
  test/panel.js     test-build-only car/people panel
  legacy/           old sources kept for reference only (NOT built); legacy/builders/ = the 94 old patchers
www/                what the browser loads (also the asset set for publishing)
  three.min.js      three r128 for local testing
  rb/               Microsoft Rocketbox avatars converted to JSON + textures (loaded at runtime)
  env/              HDRI environment maps (Poly Haven CC0) as RGBE-ish PNG
  tex/, models/     PBR textures, aircraft/car GLBs
  index.html        build output (test build)
dist/index.html     build output (production build)
docs/               the published PWA (GitHub Pages), written by build_app.py
tools/              data/model generators (mocap, hdr, models, evenyehuda, tex)
tests/              Playwright scripts (screenshots, flight/turn tests, movement tests)
```

To find code: `grep -rn "NAME" src --include=*.js` (skip `src/legacy`). A built line maps back to its file by searching for a unique piece of it.

## Version history: what each version added

The first column names the old patch builder (now history in `src/legacy/builders/`); the code it added lives in the module files of the second column, plus edits that are now part of the surrounding files. Newer versions are listed at the end.

| old builder | module(s) | adds |
|---|---|---|
| build.py | cars.js | car models, traffic cars |
| build3.py | ext/mocap.js, people2.js, anim.js | humans, Rocketbox people, mocap animation (`mocapPose`) |
| build4.py | ext/ezt.js, nature.js, ext/tex | trees, bushes, roofs/solar/dishes, nature props |
| build5.py | rbload.js, rbgame.js | Rocketbox loader + game hookup. **Also holds the version label** |
| build6.py | aoenv.js | AO / environment lighting |
| build7.py | weather.js | weather, rain, time of day |
| build8.py | mp.js | multiplayer via Claude artifact `room` capability (`window.claude.use`) |
| build9.py | ext/emotes.js, emote.js | emote wheel (G) |
| build10.py | air.js | `VEH` module: planes, jets, biz jet, helicopters, boats, airport/runway, map, HUD, vehicle camera, vehicle audio, decals |
| build11.py | island.js | the southern/western island |
| skywater.py | — | sky + water shaders |
| build12.py | ext/moves.js, moves.js | movement: roll, dive, crouch, swim, ragdoll falls/getups, vault/climb parkour, foot anti-crossing (`footLines`) |
| build13.py | dmg.js | car damage (dents, cracked glass), police roadblocks, police helicopter chases |
| build14.py | — | PBR/HDR post pipeline, colour grade, bloom, god rays |
| build15.py | — | animation fixes: upright stiff back, posture, skin shading |
| build16.py | ext/box.js | boxing combos, guard, slip, kick, knee |
| build17.py | forest.js | southern forest, bridge, town, lake, tower; 24-bit depth buffer |
| build18.py | bus.js | buses (Egged/Dan/Kavim liveries) and trucks in traffic |
| build19.py | — | camera motion blur, live HDR cube reflections (CENV), metallic paint flakes |
| build20.py | cars2.js | 9 more car types (see below), Israeli traffic/parking mix (`trafficPick`, `parkPick`, `CIVIL`), PEDS 56 / TRAFFIC 30 |
| build25.py | facade3d.js | real 3D facades near the camera (`FAC3`): every painted window slot (styles 0 ribbon, 1 punched, 4 office) gets modelled trim, glass (lit at night), sills, shutter boxes and 3D roller shutters. There are thermometer stairwell windows above apartment entrances and 3D shopfront frames and glass. Slots are captured in `Batch.prototype.wall`, `balcony` and `shopStrip`, filtered in `FAC3.init()` after `INT.init()`, and streamed within 150 m into InstancedMeshes (`FAC3.update`). Distant buildings keep the textured facade (LOD). |
| build24.py | fp.js | first person everywhere: `FPON` (N anywhere, C in aircraft). On foot: `footFP`, head bone hidden. Cars: `cockpitCam`; buses and trucks get a `busCk` interior. Aircraft and boats: `fpCam` in VEH, with a cockpit shell (`CKP` per kind), live canvas instruments (PFD/ND/engines/six-pack) and a fighter HUD. Opaque own-hull meshes around the eye are hidden (`skinSides`). |
| build23.py | — | roller shutters (תריסים) on the Bauhaus ribbon-window facade texture |
| build22.py | interiors.js | every building is enterable: `DOORS` registry filled by `building()`, door meshes, on-demand interiors (`INT`) |
| build36.py | realair.js, showcase.js, ext/GLTFLoader.js | real aircraft GLBs (www/models), afterburner FX, showcase platform |
| build41.py | cars3.js, ext/cars3data.js | v51: 52 real cars (see v51 notes) |
| build42.py | www/rb/hd | v52: HD player character textures + roughness, natural skin tone, 16× anisotropic filtering |
| build43.py | gear.js, liners2.js, runways.js, acoll.js | v53: real airliner types with modelled animated gear, gear animation on all aircraft, LLBG runways 08/26 + 12/30, aircraft collisions (see v53 notes) |
| build44.py | homes.js, winrooms.js | v54: a different flat and family behind every door, lobbies/landings with lift and stairs, rooms visible through the 3D windows, AC units on facades (see v54 notes) |
| build45.py | followers.js | v55: שכונת העוקבים — every Instagram follower adds a building (followers.json), bridge from the showcase deck (see v55 notes) |
| build46.py | — | v56: phones get the HD skin for the player's own avatar (`wcIsPlayerRB`, 1024 px, kept out of the shrink pass via `__wcKeep`), `__TEXMAX` 1024 world textures on phones with deviceMemory ≥ 6 (else 512); app update flow in build_app/sw.js |
| build47.py | — | v57: phones/iPads run the full PC renderer by default (`__MOB`, `__MTIER` ladder 0 full → 1 lite → 2 ultra in `wc-mtier`, one step down per load that crashed, back to full after 3 days; `?full`/`?lite`/`?ultra` and Settings quality override). `__wcNoPost()` switches on the PC colour grade as tone mapping when the governor turns POST off on touch. Test: `tests/mobilepc.js` (PC/phone/iPad same scene) |
| build48.py | — | v58: wc-boot is cleared on pagehide/hidden, so closing, switching away or an update reload no longer counts as a crash; the tier key is now `wc-mtier2` (resets devices wrongly dropped by v57); lite tier REAL nearD 600 / loadD 900 and 72 % real cars. Test: `tests/realload.js [phone]` (counts real aircraft/cars at the showcase) |
| build49.py | wild_gy.js, wild.js | v59: ארץ הנחלים — new land where the sea was, south of Tel Aviv (x −700..1142, z 720..3540; joins the forest island, the southern suburbs and the z=600/Eilat highways, exit through a gap in the x=1142 guard rail at z 1990–2014). Heights precomputed in a 4 m grid (`WL`, `wildY` in groundY right after hwyY, max-merged with eastY/forestY for z<905). Two plateaus with cliffs (`P1` רמת הנשרים, `P2` הר העופרים), rivers `WL.RIV` (levels = running min of the ground, waterfalls detected where the level drops; מפל הנשרים ~27 m, מפל העופרים ~26 m), lake `LK` אגם הצבאים (wading depth, `WILD.wet` slows the player), dirt tracks `TRK` with fords. Visuals (`WILD`): splat terrain shader (grass/dirt/triplanar rock/gravel, procedural canvas textures), double-sided flowing water, waterfall sheets + foam + spray + mist + sound, streamed 3D grass/wildflowers (8 m cells around the camera), boulders, ~2600 trees, bushes, Hebrew trail signs, benches, picnic tables, parked jeeps. Test: `bash tests/wildshots.sh` (teleport the player too: trees are culled by distance from the player, not the test camera). |
| build50.py | life.js (+ wild_gy.js/wild.js regions) | v60: ארץ חיה — land fills the map: `WLG.REG` = S (ארץ הנחלים), N (השרון והכרמל, x −700..1750, z −2420..−600, joins Haifa's Carmel) and E (הרי המזרח, east of the highways down to the southern sea; west sea kept). 9 villages `VILS` (houses with tiled/flat roofs, hedged lots, shop, hall, water tower, farm, sidewalks with peds, parked cars), paved roads `ROADS` pv 1 with traffic lanes (`LIFE.lanes`), fields `FIELDS` (wheat, crops, orchards, vineyards, flowers, pastures with fences), greenhouses, animals (`LIFE.HERDS`: cows, horses, sheep, goats, deer, boar; IMs on layer 1 to avoid the AO override pass), birds, eagles, storks, ducks, countryside sounds, map drawing. Debug: `__LIFE.WLG`. Test: `bash tests/lifeshots.sh`. |
| build51.py | ey_gy.js, evenyehuda.js, ext/eydata.js | v61: אבן יהודה — the real town from OpenStreetMap/Overture data (`tools/evenyehuda/fetch_overture.py` → `ey_build.py` → `src/ext/eydata.js`), placed 1:1 with north up: lon 34.88128 / lat 32.2678 → (3400, −750); land box x 1650..5150, z −3950..2450 (`EYG.y` in groundY before wildY, real DEM from AWS terrain tiles, west edge blends into הרי המזרח, other sides coast). `EYC` (`window.__EYC`): all 3406 real buildings (house/apartments/school/kindergarten/public/shops/industry/greenhouses; floors, hip/flat roofs, solar heaters, AC, balconies, doors → INT homes), real road surfaces, sidewalks, curbs, street names (signs + zone name), shop signs with real names, parks, playgrounds, courts, pools, cemetery, orchards, bus stops, lamps, traffic (routes → `ISR.lanes`), parked cars, peds, OBB collision (pushOut/rayBoxes hooks). Linked by כביש 553 / דרך אבן יהודה from כביש 6 (wild_gy ROADS). Credits in www/models/CREDITS.txt (ODbL). Memory (v61.2): road surfaces share vertices, normals/colours packed to bytes, tile batch arrays freed, CPU copies dropped on GPU upload (`EYC.dropCPU()` after chunks.js; lost GL context → reload); quality ladder key `wc-mtier3`. Test: `bash tests/eyshots.sh`. |
| build52.py | — | v62: always full graphics on open: desktop LITE no longer comes from deviceMemory ≤ 4, phone ladder (`wc-mtier4`, `t|ts|c`) steps down only after 2 crashed loads in a row, one-time clear of saved low/ultra/auto quality (`wc-q62`), `__TEXMAX` 1024 on every non-ultra device (iPhones have no deviceMemory), all aircraft + cockpit + main car GLBs preloaded in sequence after init (`__WCPRE` when done). Tests: `tests/fullgfx.js [pc4\|iphone\|pixel]`, `tests/headtier.js` |
| build53.py | (evenyehuda.js) | v63: Even Yehuda like the real town. House styles (`houseStyle`): old moshava core along המייסדים/בני בנימין (`CORE` 3800,−900: `old` whitewash + blue shutters, `tus` Tuscan cream + arched shuttered windows, hip tile roofs via `minRect` when the footprint fills ≥84 %), modern villas elsewhere (`mod` big glass on the longest walls, `modp`/`modw` white or wood-slat on the others, always flat). Schools inside OSM school landuse (`SCH`, `b.sch`): `sch2` Jerusalem stone + blue frames + sunshades; gates with the real names (`SCHX` signs, stone pillars, guard booth). American school (`ais`, research: Plesner + Haim Dotan, timber structure, concrete-tile roofs, open covered walkways, courtyard with trees and water, low skyline): timber/glass walls, tiled roofs with 1.4–1.6 m eaves, covered walkways between neighbouring buildings, courtyard pond, US + Israeli flags. Greener, less saturated ground. Test: `tests/ey63.json` with tests/shots.js |
| build54.py | (evenyehuda.js) | v64: everything in Even Yehuda: apartments `aptS` (stone cladding, shutter boxes, glass balcony rails; 65 %), commercial `com` (stone + glass) or `shop` when single storey, coloured awnings over every shopfront, public `pub` (stone, tall windows). Landmarks matched by name (`LM`: malls, council, library, community centre/מתנ"ס, clinics, קהילת השחר) get two-sided rooftop name signs; Israeli flags at the council. Kindergartens: yard in front of the door with a coloured shade sail, sandbox, slide, fence. Gas stations from `D.P` (`gas_station`): canopy, pumps, kiosk (collision), name pylon. Sign/flag makers shared as `signMeshG`/`flagCG`. Test: `tests/ey64.json` |
| build55.py | ey3d.js | v65: real 3D facades in Even Yehuda. Near the camera (tile within 340 m, 190 on LITE; camera below 260 m) the painted wall meshes (`FARM`, names in `N3W`) are hidden and plain plaster/stone/wood walls (`n_pl`/`n_st`/`n_wd`, `NEARM`) plus per-tile InstancedMeshes (`N3TILE`) show: window kits (`KIT`: reveal, frame, sash mullions, sill, shutter box, wooden side shutters, balcony doors with rails), `roomGlass` glass (lit at night), 3D roller shutters, shop fronts (mullions, transom, kick plate, fascia), slab bands, cornices, drainpipes. Coloured instanced meshes are on layer 1 with their own depth materials (AO override / shared shadow depth programs crash on instanceColor). Karaso centre B1115 (כיכר המייסדים) gets a rooftop sign; both malls get a paved plaza, café sets and planters; קניון ההדרים (sports) becomes commercial. Test: `tests/ey65.json`, `tests/ey65b.json` |
| build56.py | eyland.js | v66: landmarks rebuilt from Amit's photos. Karaso centre B1115 is skipped by the generic building loop (`b.cust`, `fk='cust'`) and modelled in eyland.js: smoothed (Chaikin) footprint offsets, ground and upper shop glass (`k_glass`, glows at night) between wood piers, white first-floor slab with a glass balustrade (`k_rail`) and gallery, round wood columns, the floating white saucer roof (`k_lid`) with soffit downlights, an outdoor stair. American school: round hall B66 gets a sand dome with a skylight and glazed band; AIS roofs/walls are sand/beige (`roofF`). Roundabout on דרך רבין (3257.5,−422.5): red-white curb, grass, mulch rings, shrubs, red flowers, mound and steel sculpture. Test: `tests/ey66.json` |
| build57.py | eyshops.js, eshops.js | v67/v68 (v68 = the 2026 tenants from the Carasso site / Stop Market / Simaki / LIFT / Lev listings: Karaso סטופמרקט, סופר-פארם, מכבי, שטמפפר, בוטיק סנטרל, בוקה, סימאקי סושי, שוק הרצל, הקולה בעיר, האחות הקטנה, פלאפל בריבוע, Starving, אמא אלופה; mall קולנוע לב, LIFT gym+café, בית מרקחת, מכבסה, מרכז דיאליזה, dentist, barber, books, real estate; new interiors pharm, gym, laundry; label in build57). v67: the real shops of מרכז קרסו (B1115, 13 shops) and קניון אבן יהודה (B1267, 12 shops) from OSM/Overture names (`SH` in eyshops.js: building, name, category, brand bg/fg, subtitle, variant, POI offset). POIs are projected onto the shop glass (Karaso: `chaikin(inset(chaikin(P,2),1.2),1)`, mall: footprint) and spread ≥6 m apart avoiding the main door and the Karaso stair. Each shop: glass double door, lit fascia sign + blade sign from one canvas atlas (`N3.k_sign`, glows at night), category street furniture (brand parasols, barber pole, ATMs, flower buckets, trolleys + produce, film posters, mannequin) and a LIVE entry `{k:'eshop',sh:{cat,name,bg,fg,sub,v}}`. Interiors (`ESHOP` in INT scope, before `build(D,V)`): pizza, cafe (stamp/landwer), rest (bistro/fast), fish, deli, fashion (sport), barber, bank, office (estate), florist, super, cinema (lobby + hall with screen), books, clinic — furniture, products, lit fridges, staff and customers. Generic SIGNS skip 1115/1267. Test: `tests/ey67.json` |
| build58.py | ext/eytrees.js | v69: the game always starts at מרכז קרסו in Even Yehuda (`__EYSPAWN`, 12 m in front of the B1115 door; null in #test unless `?ey`). 13,264 trees + 892 bushes traced from aerial imagery (used only as a reference, nothing shipped; `tools/evenyehuda/trees.py` + `trees_filter.js` → `src/ext/eytrees.js` `EYTR`) replace the random trees inside the town; small round crowns on open ground become palms. Tests: teleport the player (`h.x/h.z`) as well as `__cam`, trees are frustum-culled from the player's frame. |
| build59.py | facade3d.js, nature.js, realcars.js, people2.js (in-module edits) | v70 performance pass (PR #2, was v59 on its branch), same game: big world meshes and real-car models drop their CPU vertex arrays after GPU upload on every device (was lite only), and a lost WebGL context saves and reloads everywhere; `FAC3.init` uses grids; laundry settles and builds its meshes lazily per 48 m chunk; `makeBody` hoists per-vertex allocations. See "Performance (v70)". |
| build60.py | cities.js, wild_gy.js, wild.js, ey_gy.js, life.js, israel*.js, extras.js (in-module edits) | v71: one map around אבן יהודה (Los Santos style). Even Yehuda is shifted 1:1 by `EYSH=[-1500,-4800]` (box x 150..3650, z −8750..−2350; `EYG.y` blends its DEM edges into the surrounding land, wild terrain is sunk 16 m under the box). Haifa, Eilat, Jerusalem (plateau, Old City, market, tram), the old wild S/E lands, the כביש 2/90 causeways and trains are gone (`cityY` returns null, `HWYR=[]`, `TR=[]`, eastY is a flat plain to יער בן שמן). New land `WLG.REG`: השרון (x −744..5472, z −2688..840), חוף השרון (coast, Netanya/Herzliya kurkar cliffs `cliffK`), נחל אלכסנדר (river to the sea at z≈−9460), הרי השומרון (summit פסגת השומרון 4900,−5600). Towns (`TOWNS` flat pads, built in cities.js with `town`/`sFill`/`sTowers`/`sHouses`/`sPark`): נתניה (x −900..−230, z −8620..−6920, cliff-top towers at x −860), הרצליה + הרצליה פיתוח (x −560..300, z −2300..−1160), רעננה with אחוזה shops (z −1760), כפר סבא with ויצמן. Villages `VILS`: קדימה, צורן, תל מונד, כפר יונה, הוד השרון, ראש העין, כפר סירקין. Roads: כביש 2 (coast, Tel Aviv x 480 → Netanya → נחל אלכסנדר → EY north edge), כביש 4 (EY south edge → Ra'anana/Kfar Saba → צומת גלילות 480,−900): a ring through EY; כביש 553, בן גוריון, דרך תל מונד, הרצל, דרך הפסגה, 444. Jobs: משלוח למרכז קרסו, מרוץ הטבעת של השרון. NAV/LAB/SAFE/map bounds (x −2700..5600, z −9800..1300) updated. Phase 2 (todo): real OSM cores for the neighbouring towns. |
| build61.py | ext/eyroofs.js (+ evenyehuda.js) | v72: real roofs in Even Yehuda. `tools/evenyehuda/roofs.py` (with `roofgeo.py`, footprints dumped from eydata to bl.json, aerial mosaic ey_full.png used only as a reference) classifies each building's roof pixels: `EYRF[i]` = [0 flat, colour] / [1 tile, colour] / [2 part tile, tile colour, dx,dz,w,d,ang of the tile area rel. to the centroid, flat colour] / [3 solar panels, colour]. Counts: 1902 flat, 914 tile, 355 part tile, 136 PV. Whole tile roofs use `hipRoof` on the min rectangle when the footprint fills ≥84 % of it, else `polyRoof` (eaves out 0.45 m, faces rising to an inset ring, tiled cap; inset shrinks until inside the footprint); part tile = flat roof + hip over the measured area. House styles follow the roof (tile → no `mod`, flat → no `tus`). Vertex colours = measured colour / texture mean. Heights are NOT measured (noon imagery, shadows too short/hidden): floors still come from Overture or the kind defaults. |
| build62.py | preup.js (+ evenyehuda.js, ey3d.js, wild.js, ext/eydata.js, ext/eyroofs.js) | v73: Even Yehuda like the street photos. `ey_build.py --around` adds the 1756 buildings around the town inside the land box (northern industrial zone x 4250–4800/z −2830…−2150 original coords → industrial/commercial, Kfar Netter/HaHadarim farms; `D.NIN`=3406 town buildings, `b.out` for the rest) and sidewalks for roads in residential landuse; eyroofs regenerated for all 5162. Greyer weathered wall palettes, muted tile roofs, red-white curbs on main roads, modern curved lamps + green lanterns in the core, concrete poles with wires and HV pylons (`wires()`, ribbon meshes), red-brown paver sidewalks, `inTown()` (EY or residential landuse) for trees/lamps/cars/peds, hedge rows along sidewalks, `WEATH` dirt/streak shader on ey3d plaster/stone, streamed 3D grass on every green ground pixel (`EYGR`, 8 m cells, uses `WILD.bladeTex`). Terrain fix: `TX0=B[0]+10` (the west 1500 m of the box had no ground mesh since v71). `__wcPreUp` (preup.js) draws not-yet-seen big meshes into a 1×1 target a few MB per frame so their CPU arrays are dropped (iPad memory; progress `__PREUPN`). Tests: `tests/memtop.js`. |
| build63.py | — | v74: iPad crash loop. iPhone/iPad (`__MT0`='1') start on the lite tier (full peaked at ~1.57 GB JS heap under iPad emulation, lite ~0.98 GB peak / ~0.57 GB settled); Android/PC unchanged. Ladder key `wc-mtier5`, one crashed load steps down (was 2), the 3-day reset goes back to the device default. Crash detection: on touch devices wc-boot stays set all session (refreshed every minute, re-set on return to visible) and is cleared on pagehide/hidden only after the game started, so crashes while playing and hung loads count. v74.1: lite skips the eager car/aircraft GLB preload (`__WCPRE`); `__wcPreUp` draws proxy meshes sharing the pending geometries in a private scene, then calls the drop callback itself (geometries uploaded by the menu camera before `onUpload` was set never fired it) and rescans every 8 s (12×) for meshes built later. iPad emulation lite: peak ~0.9 GB, settled ~0.6–0.7 GB. v74.2: `__wcPreUp` is OFF on `__MOB` (pushing the whole map to the GPU at once crashed iPad Safari — GPU memory is shared; probe: 2844 vs 7949 GPU geometries), procedural car templates (`bkGeo`, 37 types × ~4.2 MB) drop CPU copies after upload on lite and `dentCar` skips cars whose arrays are gone, a saved game continues straight away instead of the start menu (sound starts on the first touch/key). Tests: `node tests/ipadmem.js [query] [page]` (iPad UA, heap peak, tier; `SER=1` series, `SHOT=name` screenshot), `tests/memwho.js` (meshes still holding CPU arrays and why), `tests/bufwho.js` (live typed arrays by creating site), `tests/heapsample.js` (live allocations by function). |
| build64.py | app_src/diag.html | v75: iOS (`__MT0`) diet, the same on every tier (the crash came during the init peak, which is tier-independent: iPad emulation renderer RSS peak 2.4 GB → ~1.9 GB, settled 1.84 → 1.25 GB): 10 procedural car types via `SUB` in trafficPick/parkPick, no extra real-car types; only the town's own `D.NIN` buildings (`BL` sliced); PEDS 34 / TRAFFIC 18; the v73 additions off (EYGR grass, `WEATH`, roof bumpMap, wires, hedges). Boot breadcrumbs: localStorage `wc-ph` (head/ey/eydone/frame1/play30 + tier + time), `wc-phprev`, `wc-err`; `diag.html` (copied by build_app, cached under its own URL by sw.js) shows them plus device/GPU info and a quality reset. Tests: `tests/rssphase.js [page] [secs]` (renderer/GPU RSS timeline), `tests/memipad.js`, `tests/ipadey.js` |
| build65.py | (evenyehuda.js) | v76: Mac (`window.__MAC`: platform Mac, no touch) starts at pixel ratio 1.2 (was 1.6), 2048 shadow map, CENV every 1.5 s, the governor reacts after 1.4 s and may turn POST off (like touch). Even Yehuda: finer asphalt (small gravel, hairline cracks), muted pavers, hedges are leafy bushes (`HQW`, not on iOS) added AFTER the v69 filter that removes random bushes inside the town (it had removed every v73 hedge too). Test: `tests/macsim.js` (fakes MacIntel) |
| build66.py | eyaddr.js, ext/eybiz.js | v77: every business in Even Yehuda on its real spot. `tools/evenyehuda/biz.py` takes Overture Places (CDLA-Permissive-2.0) inside the town (confidence ≥ .45, deduped by name, pins stacked on one spot or with another town's address dropped, home offices on houses dropped), snaps each to its building (offset from the area centroid) and maps the category to an ESHOP interior + Hebrew subtitle + colours (chain brand colours in `BRAND`, look-alike signs, no logo artwork) → `EYBIZ.S` in the v67 `SH` format. eyshops.js now runs for `[1115,1267,...EYBIZB]` (sign atlas 8 cols, 256 px cells on iOS); generic SIGNS skip those buildings. House-number plates (`EYBIZ.H` [building, street, number]; street = nearest named road, numbers by order along the street, odd/even side and direction from address anchors; real numbers where a business address names the building) in eyaddr.js: blue lit plate beside the front door. Rerun `python3 tools/evenyehuda/biz.py` after eydata changes; OSM addresses are used when `data/raw/osm/ey_osm.json` exists. Test: shots in the v77 work (`__INT.LIVE().filter(d=>d.k==='eshop')`, `__EYBIZ`). |
| build67.py | surf.js, cars4.js | v78: detail up close + car fixes. `SURF` (after the v73 WEATH line in ey3d, not on iOS): procedural surface detail on the near EY walls `N3.n_pl/n_st/n_wd` — hairline/branching cracks (patches, denser at window corners), dust, splash zone, rain streaks, green-grey mould at the foot and under sills, chips and small holes, chipped stone block edges, wood grain + knots + plank grooves; a height field bends the normal (screen-space bump, fades by 60 m). Shader locals are `sf*`-prefixed (short names like `g` collide with game macros). Cars: procedural types no longer get the borrowed Logan interior from outside (it poked through hoods/roofs); in first person (`carZoom===3\|\|FPON`) ANY car shows the whole real Logan (`attach` for every type) so the cockpit is real; real car materials are DoubleSide (outside-only models were see-through from the seat); darker tinted real glass; race/open-wheel/off-road real cars weigh 0 in traffic (showcase only), street class weight 5. `CAR4`: 10 family types (`f_corolla`, `f_i30`, `f_prius`, `f_cross`, `f_tucson`, `f_7seat`, `f_mpv`, `f_octavia`, `f_city5`, `f_caddy`; scaled parent profiles) take ~50 % of civilian traffic/parking (not on iOS). On-foot FP: the eye rides on the animated head bone (`FPH`, `window.__FPH`), pushed forward when looking down so chest, legs and feet show. Test panels: `window.__N3` materials on planes. |
| build68.py | — | v79: iOS (`__MT0`) crash fix: `THREE.Texture.prototype.needsUpdate` setter shrinks every drawable texture to ≤512 px at upload (GLB ImageBitmaps, images, canvases; shrunk canvases redraw from a WeakRef'd source on later updates; `__wcKeep` HD skin 1024), `__TEXMAX` 512 on iOS. iPad emulation: texture memory ~1.1 GB → ~0.43 GB, settled renderer+GPU RSS ~3.8 GB → ~1.8 GB; init peak (~2 GB renderer) unchanged. Tests: `tests/gpuregion.js` (GPU bytes by map region + biggest textures), `tests/rssphase.js` |
| build69.py | (ey_gy.js, evenyehuda.js, ey3d.js, eyland.js in-module edits) | v80: מרכז קרסו no longer floats: `KP` flat pad in `EYG.y` (mean DEM of the footprint, blended over 28 m; the site dropped ~4 m). B1115 footprint ×1.12 at decode (real ~55×44 m on the aerial), floors H1 5.2 / H2 10.0 / lid 1.3 (`b.top` base+11.4), slab/gallery/columns/roof follow the smoothed convex hull (`HU`/`offH`), 496 rooftop PV panels on the `k_lid` batch (putting them in that tile's `det` batch made the whole det batch vanish). Plaza paving: 2 m cells, skipped on the road/sidewalk mask, lift .12 (was .07 = asphalt → z-fighting). Zebra crossings: stripes span the real asphalt (mask probe to both kerbs), every corner on `meshY`+.115 (flat 3 m stripes sank under the asphalt on slopes). |
| build70.py | (evenyehuda.js) | v81: garden boundaries are real: `GT` types (plaster `gwP` / Jerusalem-stone `gwS` walls with copings and pillars every 3rd bay, metal bar railings `rail` and wood/aluminium slat fences `slat` as alpha-cut double-sided `panel()` quads with `customDepthMaterial` shadows, hedges; gates = stone pillars + bar gate). `triMat` = world-space triplanar texture (no UVs needed) used for the walls, `det` boxes (plaster grain) and kerbs (stone blocks). Soft soil/dust `fringe` strips (1.25 m, noisy alpha) on paving/road edges facing grass. Crosswalks only at junctions touching a main street (w≥8 or trunk..tertiary), sidewalk at both ends, ≥45 m from another junction's (147 of 1217 approaches). Debug: `__EYGW` = wall runs [type,x,z,nx,nz]. |
| build71.py | (nature.js, evenyehuda.js) | v82: trees regenerate with 1.6× leaf clusters at 1.22× size (`t.generate()` after changing options — `loadFromJson` already generated) and a leaf colour per variant (`VCOL`); bushes/hedges use a drawn small-leaf texture `BUSHT` and 24 cards (16 on iOS). EY lawns: terrain shader adds a top-down blade texture `LAWN` (two scales, tinted by the painted ground, `uLM` mean) where the ground is green, and worn soil patches with pebbles (`tDM` noise; `dmAt(x,z)` is the same mask in JS so 3D blades skip bare soil and dry out around it). `EYGR`: fine-bladed cards up to 420 per 8 m cell (PC), nearest cells first, own fade radius `uR2`; tufts lean over every paving/road edge from `EDG` (`window.__EDG`, filled by the fringe pass, fringe now .95 m with gravel). Test hooks: `__TRS` (all trees), `__EDG`. |
| build72.py | (evenyehuda.js, rbload.js) | v83: the lawn IS the ground: `EYGR` is now a shell-grass carpet (one 1 m-grid patch around the camera re-centred every 4 m on `meshY`, drawn NL times as an InstancedMesh: PC 16 / phone 10 / iOS 7 / lite 6 layers, R 32/24/20/16 m, height 7.5 cm; strand map `tS` decides which strands reach each layer; only where the painted ground is lawn and not on `dmAt` soil). No grass card objects. Garden walls/fences/hedges get OBB collision per bay; each door facing a garden wall gets an open gate (stone pillars + swung rail panel, `GATED`). Rocketbox avatars: one level of Phong tessellation in `decode()` (not lite/iOS); desktop heads MeshPhysicalMaterial with skin clearcoat + procedural pore normal (`RBPORE`). Test camera: `window.__cam=T=>[new T.Vector3(..),new T.Vector3(..),fov]` (Vector3s, not arrays). |
| build73.py | eshops2.js, eyuser.js, bus2.js, seats.js (+ evenyehuda.js, ext/eydata.js via tools/evenyehuda/widen.py) | v84: Amit's shop list on the real addresses (`EYUSER`: resolves street + number through `EYBIZ.H`, replaces/creates `EYBIZ.S` entries; Karaso tenants updated; B1267 is קניון ההדרים) with new ESHOP interiors bakery/patisserie, grill/shawarma, wine & beer bar, photo shop (eshops2.js) and street furniture (`EXT_FURN`: A-frames, bread crates, plastic tables, barrels, string lights, coffee cart). Looks are from text descriptions (Google/Wolt are blocked from the cloud box). **Buses** (`BUS2`, bus2.js replaces `dressBus`; old one is `dressBus0`): hollow 12 m low-floor body, 9 operator liveries (`BUSOPS` egged, dan, kavim, metro, afikim, superbus, extra, nateev, electra — look-alike text, no logos) on alpha-cut side planes with see-through glass, 3 kerb-side plug doors that open when stopped (`c.dO`, `c.dHold`), interior (moquette seats per operator, yellow poles/rails, stop buttons, Rav-Kav validators, light strips, next-stop screens, driver cabin; shared merged geometry, drawn within 75 m, dark backing `c.bk` beyond). `c.seats` (0 = driver), `c.walk` floor rects, `c.busDoors`. **Seats** (`SEAT`, seats.js): rider state on the human `h._rs={v,s,lx,lz,lh,rem,o}`; E at a bus door boards (walk inside, E sit/stand), F leaves, Ctrl (touch: 💺 button) switches to the next free seat, seat 0 = drive (local car: `enterCar`). Friends (MP): F next to a friend's car/aircraft boards it; presence `rd:{p,s,lx,lz,lh,i}` for riders, `c.ds/c.sl/c.bo` for owners; a friend at seat 0 of my car sends sticks `rd.i` and my game drives the car (`c.driver=SEAT.RD`). Car passengers render through `SEAT.pax` (seat offsets `h.psx/psz`, arms down `h.pax`). **Even Yehuda streets**: `widen.py` widened primary..living_street asphalt (residential 6.6→8.4 m) in eydata and moved the sidewalks out (indices unchanged); main-road threshold is now `w>=10`. Curbs (`CURBS()` after the crosswalks): red-white at junctions, around every crosswalk (`XW`) and bus stops and on main roads; blue-white paid bays in the centre; grey free bays; parked cars only in marked bays (`PKS`, white bay lines; one side of residential streets), traffic lanes 1.3 m off the axis on streets with parking. Tests: `tests/seatmp.js` (two players, local tracker), `__PKS`, `__XW`. |
| build74.py | mallx.js, mall.js, house2.js, traffic2.js | v85: קניון ההדרים (B1267) is an enclosed mall: two glass entrance vestibules outside (`MALLX`, LIVE kind `mall`), inside (`MALL`) a two-level concourse with gallery, skylight, escalators, glass lift, kiosk, fountain, directory and every B1267 shop as a unit (E enters its ESHOP, `K.back` returns to the mall). `HOUSE2` (inside HOMES): EY houses get one of 12 interior styles (`ARCH`) with their own layouts, levels = `D.floors` (+ basement in ~35 % of big houses), stairs acts between levels; ~52 % of flats use a style too (`flat2`). Collect a house (act on the ground floor) → saved in localStorage `wc-home`; H (touch 🏠) teleports home; at home `ED` editor (#wced): name, add floor/basement, floor finish, wall colour, ~50 furniture items in 11 categories (place/rotate/colour/delete), family members with names and roles. Trees/bushes on asphalt removed (`__nRd`). Traffic: `nextLn` continues to a nearby lane at route ends (no stopping), rare short stops. More EY wall palettes. No real heights yet (needs GovMap). |
| build75.py | hadpre.js, hadassim.js, classroom.js | v86: כפר הנוער הדסים (campus x 2195..2472, z −7748..−7528, `HADIN`) rebuilt from Amit's walking video, from the school gate (2386.5,−7553) to his class (B3298). `HADO` overrides heights/facades/colours of the campus buildings (white plaster school blocks, brick 3288, turquoise 3290, light-blue and blue-grey single-storey classes; 3294/3296 removed to open the narrow path). `HAD` (hadassim.js) lays the route on the real footprints: herringbone/red-square/grey/crazy/cream paving following `meshY` (canvas textures, `PAVED` areas keep trees off), lawns, dirt yard with picnic tables, yellow stone wall, wooden deck + red pergola, steps with rails, planters, benches, bar fences, palms, village sign. The class is a LIVE entry `k:'class'` (door on the edge nearest the path, normal flipped to face it) whose interior `CLASSR` (classroom.js) is a full classroom: whiteboard lesson, smart board, teacher, 12 desks with students, lockers, boards. Zone name `כפר הנוער הדסים · בית הספר`. Debug `__HAD`, `__HADC`. |
| build76.py | inplace.js (+ house2.js) | v87: real houses. EY houses (LIVE `inp:1`: b.k house, 35–650 m², h<11.5; entries carry `bi`) are no longer teleport rooms. `INP` (inside the INT scope, `window.__INP`) builds the nearest house within ~16 m in place: min-area rect frame (u long side), interior ring walls 0.01–0.21 m inside the real footprint with window openings (frames, glass, sills, curtains) and the front door gap, floors `NF`=round(h/3.05) ≤3 with porcelain/parquet slabs, ceilings, straight stairs (`ST`, ≥1 m landing at both ends) with banister and a glass rail round the hole, partitions with door frames, rooms (living/kitchen/office/guest, bath/kids/master upstairs) furnished by `place()` (against walls, clear of doors/stairs/windows for tall items), family NPCs + talk prompts, stoop steps. The front door leaf swings on a hinge (auto when within 1.9 m, E toggles). **Cut box**: built-in ShaderLib standard/physical/basic/lambert/phong carry an opt-in `#ifdef WCCUT` discard of fragments inside an oriented box (`wcCut` uniform = shared Float32Array); `tagAll()` adds the define to static EY materials (not skinned, not under bones, not `userData.inp`). Outside: a door-sized hole; camera inside the footprint: the whole shell from the floor up to `b.top` is cut, so the window openings show the street. Collision: the building's own OBBs (tagged `bi` in collide) get `off` (pushOut/EYC.ray skip `q.off`); interior walls/furniture are runtime OBBs in `cells.o`. Floors: `__INPGY` in groundY (ground floor + stoop), `__INPF(x,z,y)` in moveHuman (y-aware upper floors and stairs). First person turns on inside (`FPON`, restored on leaving); AO off inside (`__INPIN`); INT's point lights `LT` light the rooms of your floor. Collect (H / button) works inside these houses too. Test: walk with `__wc.step` (the cloud box renders too slowly for timed walks). |
| build77.py | (inplace.js, house2.js) | v88: no reboot loops on phones/iPads + walk-in apartment blocks and shops. Reload guard: a lost WebGL context reloads at most once per 3 min (`__wcLostReload`, localStorage `wc-rl`; otherwise a "continue" button), and on `__MOB` it steps the ladder down itself (`wc-mtier5`). The ladder has a 4th step: tier 3 = `__MIN` (also `?min`): ultra + PEDS 16 / TRAFFIC 9, pixel ratio .85, no in-place interiors. A crash drops any saved `wc-quality` except ultra (a saved 'high' used to bypass the ladder forever). iOS pixel ratio capped at 1.5 (1 on ultra). `tagAll(H)` now runs when a building is built and only recompiles materials of meshes that can overlap it (no more whole-town recompile at play start). INP modes from the LIVE entry: `inp` 1 house, 2 apartments (`b.k==='apartments'`, A 60–1800, h<44), 3 shop (eshop entries with `bi`, grouped per building in `shopsByB`, Karaso 1115 and the mall 1267 excluded; a building's own door entry goes to `inp` 0 when it has shops). Apartments: the frame is turned so the door is on a long side; a hall band `CO` (uA..uB, 4.2 m) holds scissor stairs (two 1.1 m flights per storey, half landing, `floorAt` lane-aware) and a lift (E: next floor up, from the top back to the lobby); one flat each side of the band per floor (living+kitchen near the corridor, master/kids/bath behind), families per flat (max 6, 3 on phones). Shops: ground floor only (`TOP`=base+storey), one unit per business split along u, automatic sliding glass doors (`doors[].slide`), shop window bays, category fit-outs (`shopFit`: food counters/menus/ovens/tables, retail gondolas/wall shelves/till, barber chairs+mirrors, gym, laundry, office desks), stock room in deep units, lit name panel on the back wall, staff talk acts. |
| build78.py | (evenyehuda.js) | v89: streets checked against 613 KartaView street photos (`data/raw/ground/kv`: list.json all 2656 nearby, pick.json one per 40 m cell, img/; reference only). Compare by putting `__cam` at the photo's spot (lat/lng → EY coords with `ey_build.py` KX/KZ, then +EYSH) and heading (compass → dx=sin h, dz=−cos h), eye 1.45 m, fov 59. Changes: OSM catch-all `other` landuse, grass/meadow/greenfield/village_green are dry straw (`LCOL`), the town base is dry, green halos only round houses/apartments (9/6 m), a dry verge stroke outside sidewalks; sidewalks faded red + 30 % grey pavers; green swan-neck lanterns (`lampO`) on every street inside `inEY`; generated low-voltage poles every ~38 m along one side of each town street (`POLE`, wired by `wires()`, not on iOS); red-yellow curbs within 16 m of bus stops (`nearBS`); tan block noise walls (`ey_noisewall`, 3 stretches traced from KartaView sequence 11573169, offset to the asphalt edge with `mask`). Debug: `__EYGC` (ground canvas, `.__B`, `.__GR`), `__EYLU` (landuse polys). |
| build79.py | (evenyehuda.js) | v90: garden walls/fences are placed at the real outer sidewalk edge (probe `mask(..)&3` from the axis; the fixed `R.w/2+2.3` offset sat on the sidewalks after the v84 widening, so most runs were skipped; ~3900 runs now). Mediterranean cypresses `ey_cypress` (InstancedMesh of a noise-displaced spindle, 9–15 m, ~1000 PC / 500 iOS / 300 lite / none ultra; 30 % of town houses/apartments get 1–3 beside the footprint, `__EYCY`). Paler hazy summer sky: day palette `PAL.y` top `#5d9bd2`, horizon `#dfe9ec` (fog takes the horizon colour). |
| build80.py | (evenyehuda.js) | v91: whole-town pass against the KartaView street photos. `KVL` = 30 hand-labelled residential photo spots [x,z,dx,dz,left,right,cypress side] (P plaster, S stone, H hedge, Pr/Sr with rail, W wood slats, A aluminium slats, Ph plaster+hedge, O open = no wall); `kvLab(x,z)` (nearest photo within 30 m, side from its heading) sets the garden-wall type `GTC` or removes walls on open lots. 1–2 cypresses per photo that shows them; the smallest aerial EYTR crowns (r ≤ 2 m) in house gardens (40 %, ≥4.5 m from road/sidewalk) become cypresses (`__EYCYA`, extra capacity in the `ey_cypress` InstancedMesh); cypress colour much darker. `window.__EYR` = EY roads (name `n`, points `P`). KartaView has no photos within 600 m of the town centre: the centre follows the map/aerial data only. |
| build81.py | mall2.js | v92: קניון ההדרים interior rebuilt from Amit's walk-through video (`MALL2` replaces `MALL` for `k:'mall'`): corridor of shop units (cream 40 cm diagonal tiles `TT.diag`, 45 cm terracotta strips, grey open-cell grid ceiling `gridCeil` with downlights, yellow columns on red/black/white striped drum seats, mint glass fronts with frosted lower panels in black frames; gym/cafe/super fronts clear), square three-storey atrium (24 m, galleries at 4.4/8.8 m, void 12 m) with a terracotta floor canvas `TT.atr` (piano-key band, white + sage/cream sawtooth bands, terrazzo medallion with rosette), parapets with sawtooth bands over a dark downlight band, 4 yellow columns, glass pyramid skylight with globe pendants, dark steel stair to the first gallery (E at its foot = the cinema ESHOP, back returns to the stair, `V.at==='c'`), קולנוע לב front + B&W billboard + banners, lift (E → cinema), fire exits, A-frame boards, trolleys, bins. Atrium side units = 6 slots, the rest along the corridor. Debug `window.__MALL2` (CL, AZ, AC, G1, G2, H). |
| build82.py | mallout.js (+ mallx.js) | v93: קניון ההדרים from the street (Amit's bus photos): B1267 is custom (`b.cust=2`, generic walls skipped): brick ground floor (`N3.m_brick` canvas + normal map, 1.5 m tile), cream slab band, cream upper floor with small square windows, grey coping, roof plant + glass pyramid. Podium: terrace ring at `b.base` (depth per edge up to 3 m, stops before the sidewalk mask), brick retaining wall + 0.32 m concrete coping + steel railing, planters with bushes on the long sides; stair along the east wall (foot north, landing 3.6 m before the SE corner) with brick cheek wall and handrails; broad steps at both entrances. Entrances (mallx.js): dark-framed glass doors, thick cream canopy on grey/white striped columns, yellow downlights (`N3.m_dl`). Red "לב אבן יהודה" sign + posters on the east brick. Walkable via `window.__MALLGY` in groundY; parapets/cheeks are OBBs. Mall batches use `m_det` (the `det` batch of that tile vanished). Debug `__MALLX2`, `__MALLG`. |
| build83.py | eysigns.js (+ evenyehuda.js) | v94: רחוב העצמאות like Amit's walk videos: red herringbone paver sidewalks (`walkC`, 90° herringbone with darker bricks, tiles seamlessly), black/white striped street-sign poles, give-way / STOP signs (`EYTS`, `window.__EYTS`, `__EYTSP` [x,z,dx,dz,stop]) on the sidewalk right of every side street that meets a main road (STOP on primary/secondary or w≥12 when steep enough). |
| build84.py | (evenyehuda.js) | v95: the right side of רחוב העצמאות from Amit's bus-ride video (IMG_0619, אולם רלף קליין B2791 → הדסים, reference only). Route = shortest drive from the hall to the Hadassim gate (השרון → העצמאות). Video time maps onto route distance piecewise (0→0, 19 % → 600 m at the המייסדים shops, 90 % → 1780 m at the industrial zone, 100 % → 2200 m). `BUSL` holds one label per 3 s of video [x,z,dx,dz,'',right type,'',frame,1] and is appended to `KVL`. `kvLab(x,z,dx,dz)` only uses bus labels on runs parallel to the route. New boundary types (GT 10–16, codes B/F/Wh/C/G/K/BR): tall sand block wall, fieldstone base + white plaster top, white slats on stone, construction hoarding, green shade cloth, black fence on a white plinth, brick + rail. `FORCE` types skip the inTown/house checks so the industrial zone gets fences. The random pick stays over the first `NGT0`=10 types. Bus shelters have an orange roof and an ad panel. |
| build85.py | ext/eyadd.js, ext/eyground.js (+ ext/eyroofs.js, ext/eytrees.js regenerated) | v96: Even Yehuda re-derived from the GovMap 2026 orthophoto (Survey of Israel; viewed as a visitor in the public viewer www.govmap.gov.il, 56 screenshots ~15 s apart at z=11, which draws web-mercator z18 pixels 1:1 → `tools/evenyehuda/gm_mosaic.py` stitches `data/raw/govmap/gm_full.png` in the ey_full frame; raw never shipped). Roofs: `roofs.py` with `EYIMG`, per-building lean alignment (`roofgeo.align`, smoothed by the median of 15 neighbours, `EYSMOOTH`) and colour calibration (`EYTB/EYFB/EYTS/EYTRG/EYTH`). Trees: `gm_trees_mask.py` (classifier) + `gm_trees.py` (crown packing, lean-corrected) → `trees_filter.js` (now even-odd scanline fill: the sidewalk multipolygon's outer ring used to mask the whole town, which dropped most trees) → ~34k trees. Missing buildings: `gm_missing.py` (tile/bright roofs off every footprint and road, east-shadow test; reviewed on sheets) → `gm_add.py` → `EYADD` (255 houses/sheds, appended to `D.B` after the original records, `D.N0`; kept on iOS too). Ground: `gm_ground.py` → `EYGND` 3 m class grid (RLE, classes A..H: lawn, straw, sand, dark soil, paving, garden trees, red soil; cast shadows take the nearest lit class) painted into the EY ground canvas. Heights are not measured from the photo (shadows unreliable): they still need the GovMap building layer via `govmap.html`. Credits line `#wccred` in the menu. `tools/evenyehuda/dumpra.js` dumps RA/SW polygons (rings per polygon) for the tools. |
| build86.py | (evenyehuda.js, worldmap.js) | v97: tap/click (no drag, <600 ms) anywhere on the big map (M) teleports the player there, on foot or with the car (`teleport` in worldmap.js, `window.__wcTP(x,z)`; exits interiors/aircraft first). Surfaces blend: faded red sidewalk pavers with ~22 % grey ones, darker cleaner asphalt, a 0.75 m dusty gutter strip on the asphalt along every kerb that faces a sidewalk (fringe texture, tint `#7c776e`), the GovMap ground classes are box-blurred (alpha-weighted, 2 passes) before painting, lawns 16 % less saturated, comp-shader saturation 1.07 → .97. |
| build87.py | (ey3d.js, surf.js, evenyehuda.js) | v98: clean Israeli plaster on the near EY walls: `plC` speckle 60 → 16, normal .12 → .07, `n_pl.color` ×1.06, env light on n_pl/n_st .95/.85 (shaded walls no longer read as grey concrete), SURF amounts plaster .42 → .17 / stone .3 → .2 (WEATH on iOS .2/.18), dust ±3.5 %. SURF plaster adds a stone/concrete plinth 0.45–0.6 m with joints at the foot of every wall. A grey square-paver garden path (`gpath`, `paverT`) runs from every front-door gate (`GATED`) to the door. |
| build88.py | eyapron.js, eyrbt.js | v99: even ground. The EY DEM (ey_gy) keeps its 300 m shape but only 10 % of the local bumps; buildings sit 0.15 m (was 0.3) over the highest ground under them, and an apron of the terrain material (`terrMat`, batch `apron`, same world uv so it is seamless) fills the ground up to `b.base-.08` over 2.4 m round every building, never over road/sidewalk (`mask&3`). `window.__EYAP(x,z)` (lazy 20 m grid, re-entrancy guarded: meshY→groundY→EYG.y→__EYAP) is used by `EYG.y` (player walks on it) and the v98 garden paths. Roundabouts (`window.__EYRBT` [x,z,island r,approaches]): circle fits of drivable road centrelines (>200° in total, r 4.5–27 m, inTown, not the v66 one) get a red-white kerbed island, cobbled truck apron when r≥6.5, a domed lawn bed (terrain material over a disc painted into the ground canvas, mulch/gravel ring), planting by hash (palms, a tree, shrubs+flowers, boulders; aerial trees inside are kept), splitter islands on approaches ≥8 m wide, dashed give-way lines and a give-way + blue roundabout sign post on the right sidewalk of each entry. |
| build89.py | bush3d.js, relief.js | v100: nothing flat in the plants and paving. Bushes/hedges (the global `bushes` list) were alpha leaf cards; `BUSH3` draws every bush as a lumpy solid body (indexed displaced icosphere, smooth normals, AO vertex colours, triplanar leaf texture over a deep-shadow green) and, near the camera (PC 34 m / phone 22 / iOS 16, nearest first, cap 480/260/140), an InstancedMesh of 900 real 3D leaves per bush (rosettes of 4–6 leaves, each folded along the midrib, 6 tris; 380 phone, 220 iOS; no shadow cast, wind shader mode 2). EY bougainvillea `FLOW` (was pink icospheres) = `BUSH3.add(list,{pink:1})`: tall body with magenta patches (`pk` attribute) + leaves with papery magenta bract triples. `relief.js` (PC only, spliced after MATS in EY): parallax occlusion mapping + normal bending from drawn height maps (same layout as the colour canvases) on `MATS.walk` (herringbone, 3 cm), `MATS.gpath` (square pavers) and `MATS.roofT` (clay tiles, 4.5 cm), fades out 20–32 m. Debug `__BUSH3` (`n` = near counts), `__RELIEF` (height canvases). |
| build90.py | — | v101 phase 1 (rendering): warm Israeli afternoon (start hour 15.5, warmer sun `#ffe3bd`, paler hazy horizon), sparser clouds (`cov` .62), quality setting `med` (בינונית: pixel ratio ≤1.15, 2048 shadow map, no SSAO), anisotropic filtering also on phones (4×, not iOS). Already present before: sRGB output, ACES in the comp shader, PCFSoft shadows, HDRI env + sun, SSAO (`AO`), bloom, 4× MSAA target, mipmaps. |
| build91.py | pbrey.js, tools/tex/ph_prep.py, www/tex/ey/ | v102 phase 2 (textures): Poly Haven CC0 scans (white_stucco_02, white_sandstone_blocks_02, clay_roof_tiles_02; raw in data/raw/ph, `tools/tex/ph_prep.py` tiles/resizes to 1k JPG) loaded at runtime on the near EY walls `N3.n_pl/n_st` (colour+normal+roughness), clay roof tiles `MATS.roofT` (+ height map into the v100 relief POM, `__RELIEF.RU.roofT`) and the garden walls `gwS/gwP` (colour only: triplanar, no uv). Colour is rescaled so the mean matches the old palette (`meanOf`), plaster lifted ×1.14. Roof uv 2.5 m per tile repeat. Not KTX2 (no basisu on the box; JPGs ~1.8 MB total). |
| build92.py | eydet.js (+ ey3d kits, index sol) | v103 phase 3 (building details): ground-floor window bars (`<kit>B` variants, ~55 % of houses / 70 % of apartments, `put` swaps on f===0), entrance pergolas on ~30 % of houses (wood / white aluminium / dark grey, `__EYPG`), real-size דוד שמש (150 l tank with domed ends and straps on a galvanised stand, two tilted collectors, copper pipes). Fewer cypresses (house share .3→.09, aerial crowns .4→.12) and faded sidewalk pavers, from the photo comparison. |
| build93.py | ilcars.js, tools/models/ilcars.py, www/models/car_il_*.glb | v104 phase 5 (cars): six Israeli street cars built in Blender (bpy 5.3 as a Python module; `tools/models/ilcars.py [names] [--render dir]`): city hatch, family hatch, sedan, crossover, small van, double-cab pickup at real sizes; lofted cross-sections → creased Catmull-Clark subdivision, boolean wheel arches + black liners, flush tinted glass by region, inner lining, ray-cast decals for LED headlamps/DRL, grille, intakes, tail lamps (+ `brake_` copies), arch flares and sill cladding, door shut-lines, handles, mirrors, yellow plates, seats/dash/steering wheel, 10-spoke rim (one mesh, radius 1). GLB post-processed to KHR_mesh_quantization (~1.3–1.6 MB each) with root extras (wheels, tireR, rimR, eye, steer). `realcars.js` paint without a mask texture = plain clearcoat paint. `ILC` (not iOS/ultra): ~68 % of civilian traffic and ~76 % of parked cars, street colours (`carCols` replaced: white/silver/grey/black lead). |
| build94.py | karaso2.js | v105 phase 4: מרכז קרסו (B1115) from Amit's two night videos (IMG_1030/1031, reference only) + the GovMap aerial. The footprint notch P0..P3 is a SUNKEN COURTYARD open to the south street (`b.pit`, floor `b.pitY` = street `b.pitS` − 3.4; `__KPIT(x,z)`): lower shop fronts, café tables + closed parasols, strings of bulbs (`N3.k_bulb`), a stone stair along edge 0 (from the main door) and an escalator along edge 2, low cream wall + black bar railing on the sidewalk, "שוק הרצל" banners on the gallery railing. Walkable via `__KARGY` in groundY; the terrain shader discards inside the 4 half-planes `__KHOLE` (uniform `uKH`). The old v66/v80 block is skipped when `b.pit` is set. Outline = footprint with sharp corners kept (courtyard zigzag) and the SW curve smoothed; per-edge offsets `offE(dOut,dCourt)`. Thick white slabs with a chamfered underside (`N3.k_wh`), wood-slat soffits (`N3.k_slat`, uv across/along) with linear LED strips (`N3.k_dl`), shop glass with a painted lit interior (`N3.k_shop`, emissive by night), round wood columns, rooftop PV. Street: string-light poles, flower planters, green bins on the SW terrace; plaza paving/café sets skip the courtyard, the bus shelter moves to the kerb. |
| v106 (no builder) | build.mjs, src/page.html, src/core/*, src/page/*, src/test/panel.js | the stack change: 94 patch builders flattened into real source files with `/*@include*/`, `/*@base64*/` and `/*@if test*/` directives; byte-identical output; `npm run dev` live reload; package.json scripts. See "Source and build". |
| v107 (no builder) | eystrip.js (+ evenyehuda.js, eyshops.js, eyland.js) | the shop strip east of מרכז קרסו from Amit's video IMG_1033 (reference only) on B1104 (`b.strip`, `b.cust=3`, single storey h 4.3, front = edge P1→P2 facing the south street): continuous canopy over 7 units east→west החמישייה (grill), MATCH (burger, black awning terrace with white tables + orange chairs, palm planters), הכובס (laundry), סופר מרקט לחיות מחמד, two shuttered units (`N3.s_shut`), גוטלה (bakery: raised wood deck, slat fence, pergola with bulb strings, wooden kiosk hut, artificial grass, A-frame). Lit signs from their own atlas `N3.s_sign` (night glow in the evenyehuda night hook), shop glass `k_shop`, herringbone paving to the kerb, green lamp posts, OBBs; open units are LIVE eshop entries (teleport interiors). eyshops skips `b.strip`. Debug: `BL[1104].sU` (units) / `.sB` (bulbs). |
| v108 (no builder) | ey_gy.js, eyapron.js, eyrbt.js, evenyehuda.js, karaso2.js, eyshops.js, interiors.js, core/24-player-update.js | real elevation + the walk from בית אבי to מעלה הרתמים (Amit's videos IMG_0889–0896, reference only) + a bigger מרכז קרסו. DEM smoothing now keeps the real relief (σ 1.2 cells instead of 15, no 10 % flattening). `meshY` = max(bare terrain `meshY0`, the `__EYAP` building terrace); paving/curbs/marks/poles use `meshY0` so they never lift. Terraces (`eyapron.js`: flat 4.4 m, bank to 6 m, never over road/sidewalk `pave()`), garden walls stand on the lower side with a retaining face down to the sidewalk, plain stone retaining walls where a lot is >.2 m above the sidewalk, gates get steps. `WALKL` (83 labels from the walk, pushed into `KVL`, bus labels within 14 m dropped) and the stepped block-wall type `T` (GT 17, tiers with bushes). Karaso: footprint ×1.2 more (to the north/east, B1103 removed in hadpre), H1 5.9 / H2 11.5, clear street glass `N3.k_sg` with shop interiors behind it (floor, ceiling, painted stocked back wall 5 m in, and per shop in eyshops `fitOut`: partitions, light panels, gondolas full of products, counters + menu boards + tables, clothing racks, reception desks), an outdoor stair on the longest street edge up to the gallery (`b.kST`), railing with a gap there, y-ranged OBBs (ground floor up to the gallery, upper floor from it), walkable stair/gallery `window.__KARF(x,z,y)` in the player floor. Super-Pharm, Maccabi and Bouquet are upstairs (eyshops pass `UPp`, LIVE `up:1`, interiors `exit()` returns to `D.y`). `#buildtag` fades out after 12 s. Debug `__KARB` (B1115), `__EYMY`, `__EYMY0`, `__EYMASK`. |
| build21.py | israel_gy.js, israel.js, liner.js | the eastern mainland (LLBG airport, Route 1, Jerusalem), flyable airliner, Tel Aviv street/district names, zone pedestrians, Route 1 traffic |

`air.js` already contains the code formerly in `jet2.js` (F-16-like fighter) and `heli.js`. Those originals are in `src/legacy/`. **Edit `air.js`, not the legacy files.**

## Key systems and where to find them

- **Main loop / globals.** These are in `src/core/*` (state in `19-state.js`, input `38-input.js`, the loop `41-loop.js`): `game`, `player` (`player.hum`, `player.car`, `player.veh`), `humans`, `cars`, `inp`, `act(code)` key handler, `POST` (render pipeline), `CT` car types.
- **Vehicles (`air.js`, `VEH`).**
  - `planeStep` uses CFG per kind. Fields: `m, S, AR, cd0, cl0, CLa, stall, flaps, pr, rr, yr, crash, rot, vr, mb, tr, thrust, pts`.
  - Turning is **bank-to-turn with a coordinated-turn assist**. `mb` is the max bank and `tr` is the turn rate in rad/s. Current values:
    - light: tr 1.05, mb .62, rr 3.6
    - jet: tr 1.65, mb 1.25, rr 5.2
    - biz: tr .88, mb .72, rr 3.2
  - The user explicitly wanted planes to "turn in 1 second" and **loves the current flight feel ("THE PLANES ARE SO GOOD")**. Don't make it more simulation-like without asking.
  - Other pieces in `air.js`:
    - `heliStep`: attitude targets, collective altitude hold, rooftop landing via `roofAt`.
    - Chase camera.
    - `skyEnvSync`.
    - Spawns:
      - Main plane P0 (342,272).
      - Jets near x≈±290.
      - Biz jets (342,±235).
      - Helipads (338,±118).
- **Damage / police (`dmg.js`).** Includes `dentCar` (skips `c.custom` meshes such as buses), `updateRoadblocks`, and wanted stars.
- **Buses and trucks (`bus.js`).**
  - `BUSOPS` liveries:
    - Egged: white, green low band, lime sweep, text "אגד".
    - Dan: white, blue, cyan, text "דן".
    - Kavim: grey, blue, text "קווים".
  - Buses have LED route signs and a custom boxy body (`dressBus`).
  - Trucks use `dressTruck` and `TRUCKCOL`.
  - Traffic mix is about 6% buses and 6% trucks. Collision uses multiple circles.
- **Animation.**
  - Rocketbox skeleton, driven by mocap (`mocapPose`), with phase from `h.asp`.
  - Posture is upright: spine and chest are slerped toward identity.
  - Feet are kept apart by `footLines`, with `FOOTW=.09` in `moves.js`.
  - Leg history: crossed → too wide → measured `footLines`. The user finally said it "looks fine". **Be very careful touching leg or foot code.**
- **Rendering.**
  - `POST` uses an MSAA HalfFloat render target with a 24-bit depth texture. 16-bit depth caused z-fighting stripes of water through land.
  - The comp shader does: ACES, saturation, split-tone, vignette, grain, sharpen, god rays, and depth-masked camera motion blur.
  - `CENV`: a 256 HalfFloat cube camera, PMREM'd every 0.5 s, used for vehicle reflections. Vehicles are hidden during capture.
  - `XENV`: an array of extra materials that get CENV.
  - Aircraft use a skin shader with panel seams, rivets and soot.
- **More cars (`cars2.js`).**
  - New CT types: `mini`, `suv`, `jeep`, `ev`, `wagon`, `super`, `minivan`, `muscle`, `police2` (police SUV).
  - Each new type has `like:'<parent>'`, so `carGeos` builds its body with the parent's shape rules (`id=t.like||id` at the top of carGeos) but with its own profile (`low`, `cab`, `roof`), size, wheels and handling.
  - Optional per-type lamp/grille heights: `hl` (headlamps), `gy` (grille), `pf` (front plate), `ty` (tail lamps), `pr` (rear plate). Use them for tall bodies.
  - `t.cop:true` makes a type a police car.
- **Eastern mainland (`israel_gy.js` + `israel.js`, module `ISR`).**
  - Geography: `eastY(x,z)` is a `groundY` branch for land east of the runway (x 350–~895) plus a strip south of the runway connecting the city's SE corner. The sea is west of the city, so geography roughly matches Israel: Jaffa SW, Herzliya (island) north, airport east, Jerusalem further east.
  - LLBG (x 350–535): apron, Terminal 3 concourse (x 412–426) and hall (x 428–466) with a curved roof, 5 jet bridges (gates B1–B5 at z −88,−44,0,44,88) with static airliners, control tower (505,−165), parking lots, flags, green Route 1 gantries.
  - Route 1: the road `CONN` from the city corner (256,262) south of the runway to the terminal road (x=476), then east along z=0. It climbs from y .12 to `JH`=16 between x 545 and 640 through the Judean hills (`r1Y`, `eHills`). The Chords Bridge is at x 628.
  - Jerusalem plateau: x 640–835, |z|≤235, flat at `JH`. It has Jaffa Road (z=0) with a moving light-rail tram (`TRAM`), N-S streets at x 680/715/750, E-W streets at z ±115, stone buildings (`fillBlock`), Mahane Yehuda market (`MKT`), and the Old City walls (`OLDC` x 770–830, z ±55) with Jaffa Gate, Tower of David and stone houses.
  - Pedestrians: `SEG` sidewalk segments. Zone peds have `h.ai.zone=[x0,z0,x1,z1]` and walk along their segment (see the `pedRoute`/`pedTarget` patches). They spawn via `ISR.ped()` at the start of `spawnPed`.
  - Traffic: `LANES` (right-hand lane polylines) with AI mode `'road'` driven by `ISR.drive`. Cars reaching the city end call `joinTraffic` and become normal city traffic.
  - `ISR.zone(x,z)` names; `zoneName` now shows Tel Aviv street names when you stand on a road (`STR_NS`/`STR_EW`) and district names otherwise.
- **Neighbourhoods (`hoods.js`, spliced into `israel.js` at `/*HOODS*/` by build21).**
  - The mainland now reaches z ±750 (`eCoastN`/`eCoastS`/`eCoastW` in `israel_gy.js`). North and south of the hills it is a flat coastal plain (`az>355` blend).
  - The street grid is `HX` × `HZN`/`HZS` (10 m streets, sidewalks with ped segments `HSEG`, crossing patches). The arterial x=476 joins the terminal road and the Route 1 connector.
  - Blocks (`HBLK`):
    - רמת גן: mid-rise perimeter plus a tower.
    - פתח תקווה: שיכון slabs with gardens.
    - סביון: villas with red hip roofs, gardens, walls, gates, pools and palms (`villa`).
    - מודיעין: attached cottages with gables (`cottages`).
  - Villas and cottages push their own `DOORS` (kind `house`). `HPARK` cars are parked in `park()`. Traffic lanes are appended to `LANES` (speed 12.5 m/s when |z|>352).
- **Interiors (`interiors.js`, module `INT`).**
  - Every `building()` call registers itself in `DOORS`, except the walk-in shop buildings, which have their own interiors.
  - The terminal (3 doors on the curb) and the control tower are added by hand.
  - `INT.init()` runs after `parkCars()`:
    - It picks the most open facade for each door (`resolve` / `openness`, using `pushOut`) and draws instanced door meshes.
    - `opt.door` buildings keep their own entrance.
  - Walk to a door and press E (`INT.prompt` is hooked into `updatePrompt`). `INT.enter` fades out, builds the interior and teleports you there.
  - Interiors are built far away at (3000, y=60, 3000). `groundY` returns `INTB.y` while `INTON` is set.
  - Interiors are built from `solidBox` walls and furniture, so the camera collides with them.
  - There are 3 always-present point lights plus a hemisphere light; they're 0 outdoors, so shaders never recompile.
  - NPCs are `keep:true` (zone walkers, sitters, standers).
  - Interior types (`kindOf`):
    - `home`: lobby plus apartment.
    - `house`: an apartment without the lobby.
    - `old`: a stone house; style-3 buildings.
    - `office`: lobby, reception, lifts and an open-plan office; style 4 and podiums.
    - `terminal`: check-in hall with FIDS, security, the rotunda with the rain fountain and duty-free shops, then the gates with an apron view.
  - Leave by pressing E at the inner side of the entrance door (local 0,0). `INT.clear` removes the meshes, boxes and NPCs.
- **Airliner cabins:** interior kind `cabin` (jet bridge, galley, business and economy seats with passengers, cockpit). Entered from the service stairs under each gate's jet bridge (5 `LIVE` entries added in `INT.init`) or from the gates B2–B4 inside the terminal (`K.links`).
- **LLBG look:** stone-clad T3 facade, elevated departures deck with a glass canopy, the round rotunda on the concourse, runways numbered 03/21.
- **Airliner (`liner.js`, inside the `VEH` module).** Kind `'liner'`, `makeLiner(li)` with liveries `LLIV` (fictional Israeli airlines KANAF / YAM AIR / SABRA), CFG `liner`. Flyable ones are at (378,±190). One AI airliner circles at 430 m. Static ones at the gates come from `makeLinerStatic`.
- **Far cities (v38, `cities.js`, spliced into `hoods.js` before `mesh(hRoad.geo()...)` by build21; terrain `cityY` in `israel_gy.js`, wired into `groundY` by build26).**
  - חיפה, box x 120–1020 / z −3200…−2300: port with gantry cranes, container yard and a container ship (x 180–380); runway along x at z −3041 (x 400–985) with an apron and small terminal; lower town street z −2990; הדר rows on the slope z −2945…−2730; Carmel centre grid on the 100 m plateau (z −2660…−2420).
  - אילת, box x 300–1120 / z 3680…4620: desert town grid x 560–960 / z 3940–4260, promenade z 4346, beach hotels z ≈4366 with pools and palms, marina x 700–752 (z>4358), red mountains west (x<510) and north (z<3840, flattened near the runway), runway N–S at x 1030 (z 3865–4396).
  - City traffic uses `CLANES`→`CLN` (picked when |focus.z|>1500); peds walk the city sidewalks via HSEG; `cityName` feeds `zone()`.
  - The sea plane is 14000×14000 (UVs scaled to keep the old tiling).
- **Aircraft added in v38:** liners at LLBG (378,±150); Haifa liner, biz, light, heli and two boats; Eilat two liners, biz, light, heli and two boats (see `build26.py` SPAWN). `NAV` HUD (left side) shows arrows and distances to the airports while flying.
- **Phones (v38.1, `build27.py`).** `window.__LITE` (set in `<head>`: phone/tablet UA, iPadOS, deviceMemory ≤ 4, or `?lite`) builds a fifth of the laundry lines and, after init, drops the CPU copies of big static scene meshes once they're on the GPU (`onUpload`). On every device the geometry builders (`bFac`, `bPlain`…, the hood `GB`s, `lineB`) are emptied after meshing (JS heap ~1.2 GB → ~0.65 GB desktop, ~0.3 GB phone). A `#wcload` overlay shows while the world builds. The 🌐 touch button opens the friends panel. Tests: `tests/mobiletest.js`, `tests/mobiletap.js`, `tests/perf.js`.
- **Smoother (v38.2, `src/chunks.js`, spliced by build27 after init).** Huge world batches are split into 120 m chunks (children of the original mesh) so frustum/shadow culling works; `inst()` props (tagged `userData.wcInst`) are re-packed into 160 m InstancedMesh cells and `WCCULL()` (called in the update loop) hides cells off-screen and far from the player. Phones: 200/260 m cells, no prop shadows, chunk draw distance 620 m (unlimited when flying), trees beyond 300 m skipped, no post-processing (POST/AO), CubeCamera env at 128 px 8-bit. Per-frame triangles: ~7.9M → ~2.6M (phone), ~2.75M (desktop). On a lost+restored WebGL context, phones reload (their CPU geometry copies were dropped); desktop recovers in place.
- **Landscape phones (v38.3, `build28.py`).** Compact HUD for touch screens in landscape (max-height 520px): small minimap, mission text left of it, zone name above the speedometer, button cluster spread sideways. Portrait phones get a "rotate your phone" screen (`#wcrot`). The first touch asks for full screen and locks landscape where the browser allows it (Android, installed app; iPhone Safari can't, so there the installed app is the full-screen way). Manifest orientation is landscape. Test: `tests/landscape.js [device]`.
- **Phone memory (v38.4).** LITE: textures ≥1024 px shrunk to 512 (images through a patched `TextureLoader.load`, canvases in a post-init pass; sources freed), no laundry, no 3D window frames (FAC3 off), pixel ratio 1, Batch arrays freed right after `geo()`, vertex colours/normals packed to bytes. Crash guard: `localStorage['wc-boot']` is set at load and cleared 25 s after the first frame; if a phone load finds it still set (crashed last time) it starts in `__ULTRA` (also `?ultra`): textures 256, no shadows, Haifa/Eilat buildings skipped (terrain kept). Tool: `tests/rss.sh URL` (renderer/GPU RSS timeline).
- **v40 military aviation + round world.**
  - `src/milair.js` (spliced into VEH before `planeStep` by build30): `MIL` with 7 types (f22, f35, f117, sr71, f15, f16, fa18). Models are lofted fuselages with extruded wing/tail planforms, and `MIL.make(type)` returns the same object shape as `makeJet`. Flight models come from `MIL.cfg(type)`: cd0 is solved so that full afterburner balances drag at the real top speed (measured: F-22 2383, SR-71 ~3330 after 200 s and still climbing toward 3540, F-117 985, F-16 2109 km/h). Planes carry `V.cfg`, and air.js reads `(V.cfg||CFG[V.kind])`.
  - Spawns (build30): 10 jets on the carrier (2 on the catapults), 9 at the Nevatim airbase.
  - The carrier `CV` (deck y 18, bow toward -x, centred near (-1200,900)) and the airbase `AB` (island x -2470..-1330, z -1580..-920, runways along x at z -1000 and along z at x -1600) come from `milY` in israel_gy.js (checked first inside hwyY). Their visuals are in `src/extras2.js`.
  - Catapults: lanes at z 889/899, x -1185..-1120. Facing the bow at full throttle gives 22 m/s² until the bow. Arresting wires: on the deck at x > -1140, the plane decelerates at 30 m/s².
  - Ocean: a 40 km segmented plane that follows the camera (snapped to 520 m so the texture doesn't swim).
  - Round world: positions wrap at ±20 km. The NAV HUD uses wrapped distances. `THREE.ShaderChunk.project_vertex` bends everything down by d²/(2R) (R ≈ 6.4 km) once the camera is above 250 m, fully above 3 km.
- **v41 jets + first-person fixes.**
  - `milair.js` was rewritten. Fuselages are lofted from real cross-sections (`loft`, with a superellipse whose top and bottom exponents differ). Wings, stabilisers and fins are NACA airfoils on the real planforms (`wing`, `finG`). There are lofted intake ducts (caret/DSI/box/D/chin/grid), round nozzles with petals, 2D nozzles, the F-117 slot exhaust and SR-71 nacelles with spikes. Also: a bubble canopy with rails, seat and pilot, detailed gear, AIM-9s, tanks, and box-mapped panel-line paint with normal maps (`paint`). Markings are IAF/USAF/USN decals plus tail codes.
  - The fuselage is split into forward, aft, sills and belly, so first person (`skinSides` hides meshes whose bbox holds the eye) still shows the aircraft around you.
  - Lift is cl0 .12 / CLa 4.2. The airbase island now runs to z -700 (room to take off straight from the apron).
  - First person: `camera_` calls `place(V)` before positioning the camera, because the model used to be a frame behind the physics and the cockpit jittered at speed. The car cockpit view is now locked to the car's heading with a mouse offset that decays (`c._fh`), so it no longer lags when turning.
- **v44 flight feel (build35.py + flytouch.js).**
  - The touch stick has an expo curve (v*(.4+.6v²)) for planes and helicopters. It is 164 px while flying, and stick() now scales with the element size.
  - An SVG drawing in #stick follows the finger: a yoke for light, biz and liner aircraft, and a fighter grip for jets and the helicopter cyclic.
  - The 3D cockpit gets a moving control next to the pilot (built on demand from the `m.pil` bbox, `m._ck`). Jets and helicopters get a stick, everything else a yoke column with a turning wheel (`userData.wh`). It is driven by V.ctl: e<0 = pull = nose up, a>0 = right roll.
  - Jets (V.kind==='jet', which includes the MIL jets) use fly-by-wire roll: rate command c.a*rr, holding bank when released, with auto-level under 8°. Their turn coordinator uses sin(bank) and is weakened when inverted.
  - Default touch: finger up = nose up. ⇅ flips it to real-stick behaviour.
- **v43 phone flight controls + phone graphics (build33.py + `src/flytouch.js`).**
  - `FLYT` shows only on touch while flying (`#game.wcfly`, plus `.wch` for helicopters; `body.wcflyb` for the HUD that lives in body). It hides fire/jump/run/use/gun/enter/pedals.
  - Planes get a throttle lever `#wcthr` that sets V.thr directly; the top 8% is afterburner. Helicopters get ▲▼ collective (inp.tb.run / KeyZ).
  - Rudder ◀▶ (KeyQ/KeyE), a stick-inversion toggle (`wc-inv`, `__wcInv` multiplies stick y in plane+heli control), a 🧭 NAV toggle (`.wcnav`), and exit/camera/gear/flaps/brakes buttons.
  - On touch, the Mach HUD (`.wcmach`) and the instruments (`.wcins`) move or shrink. enter() shows a touch hint instead of the keyboard one. Test: tests/flytouch.js.
  - LITE look: `renderer.toneMapping=CustomToneMapping` with ACES plus the desktop grade (saturation, warm highlights, cool shadows, contrast), at exposure 1.05, plus a CSS vignette div after the canvas. Desktop is unchanged because it uses POST. Test: tests/litelook.js.
  - Touch resolution climbs +0.2 pr every 5 s while the mean frame time is <18.5 ms and <2% of frames are >28 ms, up to min(dpr,2). A governor drop sets `tick.cap=pr-.2` so it won't climb back into lag.
- **v42 world map, no stretching, faster quality drop, real jet colours (build32.py + `src/worldmap.js`).**
  - `WM` (after drawBig) samples `groundY` over x -2800..1750, z -3500..4650 into a hill-shaded canvas (5 m/px, 10 m/px on LITE/ULTRA), then draws the `boxes` footprints outside the core. On desktop it is built in 4 ms slices; on phones only while the map is open, so it never costs frames in play. `drawBig` now calls `WM.open()`: whole world by default, wheel/drag/pinch, buttons + − / כל העולם / איפה אני, labels, scale bar. `drawMini` draws WM under mapBase.
  - Stretch fix: `resize()` sizes from the canvas' `getBoundingClientRect` (`vpSize`, `VPW/VPH`), not innerWidth/innerHeight, which lag on phones. It re-runs on orientationchange, fullscreenchange and visualViewport resize (+120/450/1000 ms). A watchdog every 20 frames in `tick` resizes when the box changes. `postResize` uses VPW/VPH. Test: tests/stretch.js.
  - Governor: steps down after 1.4 s of slow frames on touch (2.5 s on desktop); the touch pr floor is .6.
  - Jets: FS-595-based schemes (F-22 two-tone Have Glass greys, F-15 two-tone, F-16I sand/brown/green with light-grey belly, F/A-18 36320/36375). `skinMat` countershading uses `opt.under` (onBeforeCompile; object-space normal.y). The F-16I has a dorsal spine (`spine`), CFTs (`cft`) and a 2-seat canopy.
- **v45 real aircraft, afterburners, showcase platform (build36.py + `src/realair.js` + `src/showcase.js`, `src/ext/GLTFLoader.js`).**
  - Real 3D models in `www/models/*.glb` (copied to app/docs by build_app). They are FlightGear aircraft, GPL-2.0; credits are in `www/models/CREDITS.txt`, the licence in `COPYING.GPL-2.0`. Keys: c172 (light), biz (Citation), a320 (liner), ec135 (heli), f16 (IAF desert, MIL f16), f16g (grey, the plain `jet`), f15, f22, f35, fa18, f117, sr71.
  - Made by `tools/models/ac2glb.py tools/models/models.json [names]`. The AC3D or glTF sources were cloned to /tmp; see `models.json` for repos, excludes and part regexes. The converter:
    - merges meshes per (part, texture), bakes material colours into vertex colours, and quantises the mesh (KHR_mesh_quantization).
    - scales to the real length and outputs +z nose, +y up, +x left wing, with the origin on the ground under the main wheels.
    - names the parts `gear`, `glass`, `mrotor`, `trotor`, `prop` and `body`. Body is split into cells along z (and centre/sides) so first person (`skinSides`) only hides the cell around the eye.
    - Check results with a three.js viewer before shipping.
  - `REAL` (inside VEH, before `window.__veh`): loads a GLB when a vehicle is within `loadD` (1600 m desktop, 420 m phone). It swaps the procedural model for the real one within `nearD` (950 m / 240 m; off in ULTRA): procedural meshes go to layer 31 (hidden from camera and shadows), the GLB clone is added to `m.G`, gear meshes go into `m.gear`, rotors and the prop spin from `m.mr`/`m.tr`/`m.pr`. Placement is by `zOf` (main-gear z of each kind); the heli is aligned by its rotor hub. Parked gate airliners (`makeLinerStatic` wrapper) and police helicopters (`heliModel` wrapper) are in `REAL.STAT`. Materials get the CENV/sky env through `REAL.envSync` (called from skyEnvSync).
  - `ABX` afterburner: per nozzle (`REAL.SPEC[k].noz` = [x,y,z,r,flatten], measured on the GLBs). It has additive lathe shells with a fake-volume shader: an outer orange plume, a hot core with Mach diamonds, a separate diamond lathe, a dry-power heat plume, a nozzle glow disc and a halo sprite. HDR colours feed the bloom. AB stage = (thr−.9)/.1. It replaces the old `m.fl/fl2` cones (kept hidden). Preview without the game: copy the ABX block (see the v45 work, flame.html).
  - Showcase platform: `SHOW` rectangle in israel_gy.js (x −1000..−400, z ±120, deck y 3). `milY` returns the deck height, plus a ramp from x −400 to −340 at |z|≤8 that leads to the seafront. `SHOWP` builds the deck, runway (south band, take off west), markings, labels and the sign. It spawns one of every aircraft (`SHOWP.AV`, noses north, main wheels z −28) and 5 boats on the north edge. Cars of every `CT` type plus a bus and a truck are `parked` entries (`SHOWCARS()` after parkCars; `p.dress` dresses bus/truck), so they appear when you're within 165 m. Zone name: פלטפורמת התצוגה.
  - First load after v45 (localStorage `wc-show45` unset; never in `#test` unless `?show`): `startGame` spawns the player at (SHOWP.midX, 6) facing the aircraft. Test: `tests/showcase.js` (teleport with `__SHOWP.midX`).
- **v48–v50 (build39/build40): real cars, cockpits, ocean, start menu.**
  - `src/realcars.js` (`RCAR`): VDrift cars (GPL, `www/models/car_*.glb`, converted by `tools/models/ac2glb.py` from `.car` + `.joe`). MAP: sedan→Logan, hatch→Supernova/Trabant, mini→Mini, sport→350Z, super→Ferrari 360, muscle→Challenger. Every other type (not bus/truck) gets the Logan cabin only (`attachInt`). Paint = texture alpha mask × car colour (clearcoat). Fitted to the procedural wheelbase/track; real rims on game tyres; steering wheel pivot (`steerPivot`); driver eye from the VDrift `camera` "driver" (`cockpitCam` uses `c._real.eye`); the player's body is hidden in the driver view.
  - Cockpits: `ck_*.glb` (FlightGear cockpit/panel/instrument sub-models collected from the model XML by `fg_collect`, built in the exterior's frame via `frame`). `REAL.cockpit` shows them in first person and hides the procedural CKP shell (keeps the HUD); `REAL.EYES` = pilot eye per model (checked frame by frame). No cockpit for the A320 and EC135.
  - `src/ocean.js` (`OCEAN`): 720 m Gerstner wave patch following the camera (the big ocean plane discards under it), `OCEAN.h/hs` for swimmers and boats (`place()` adds swell + pitch/roll). Diving: hold C (touch: צלילה) while swimming, Space up (`OCEAN.dive`). Sea floor mesh from groundY (depth-tinted), instanced reefs (branching, brain, table, fans, anemones, kelp, rocks) in 12 m cells, fish schools, sharks. Under water: teal fog + caustic overlay via `scene.onBeforeRender` (also runs `OCEAN.update` and `MENU.cam`).
  - `src/menu.js` (`MENU`): start-menu styling, buttons (character, settings, controls), cinematic coast camera while `game.mode==='menu'`.
- **v52 realistic player character (build42.py).**
  - The five default player avatars (`RBHD` in rbload: Male_Adult_08/04/01, Business_Male_02, Male_Adult_17) load full-resolution textures from `www/rb/hd/` on desktop: 2048 px colour and normal maps for head and body, plus 1024 px roughness (`head_r`, `body_r`) made from the original specular maps (`rough = clamp(.82 - .95*spec, .18, 1)`). They were converted from the MIT TGAs in `microsoft/Microsoft-Rocketbox` (`Assets/Avatars/Adults|Professions/<name>/Textures`), and the UVs match the existing meshes 1:1. Phones (`__LITE`/`__ULTRA`) and quality `low` keep the small set. NPCs that share these avatars get HD too.
  - The body uses the `body_r` roughness map, so shoes, leather and buttons shine while cloth stays matte. The head uses its own skin program (`SKINH`, cache key `rbskinh`), which desaturates the photo albedo slightly to remove the orange cast.
  - Desktop: max anisotropic filtering (16×) on every world texture, applied 9 s and 30 s after load and then every minute.
  - Test: `node tests/charshots.js <prefix> [outfit 0-4] [hour]` takes body, face, 3/4 face, back and gameplay shots into `shots/`, on the real GPU (`--use-angle=metal`, macOS).
- **v51 (build41.py + `src/cars3.js` + `src/ext/cars3data.js`).**
  - 52 more real cars: 33 VDrift (GPL-2.0) + 19 Speed Dreams (`.acc`, GPL-2.0+ / Free Art License) in `www/models/car_*.glb`, credits in `www/models/CREDITS.txt`. Each is its own CT type `r_<key>` (`CAR3.LIST`: glb, Hebrew name, class s/p/x/r/l/v/o → handling `CLS`), sized from the model (`tools/models/cardata.py` → `CAR3D`: L, W, H, track, wheelbase, tyre radius, eye, bbox). `trafficPick`/`parkPick` swap ~42–45% of civilian picks to a weighted random new car. The showcase has a second row (z 58) with all of them.
  - Converter (`tools/models/ac2glb.py`): `read_sd` for Speed Dreams (`.acc`, triangle strips, wheels/eye from the XML, baked drivers excluded); VDrift `[driver]` dummies skipped, mirrored `scale` parts, every mesh oriented outward (signed volume) with normals matched to the winding (fixed see-through bodies on most VDrift cars, old ones too), brake layers kept only when the texture is a black glow mask.
  - `realcars.js`: brake lights are additive copies of the texture shown only while braking (no z-fighting body copy); the game's procedural steering wheel is always hidden on a real body.
  - Waves (`ocean.js`): amplitude × water depth (`depthK`, and a 1 km depth texture `uDT` around the camera rebuilt 16 rows/frame) so swell dies out before the sand and never rides onto land, decks or the forest lake.
- **v53 airliners, gear, runways, collisions (build43.py).**
  - New FlightAirMap/FlightGear GLBs (GPL-2.0): `b788`, `a350`, `b744`, `e190` (plus `a320`). `ac2glb.py` now quantises adaptively (`qs` from the model's extent), because int16 at 1/1024 m clipped anything over ±32 m.
  - `liners2.js` (`LTM`, table `LT`): per type `lift` (the source models have no gear), `zr` (main-gear z), span/tip/fin/tail, and modelled gear (oleo, piston, torque links, bogies, doors; `R.userData.legs`). The type is `V.lt`/`m.lt`, picked by spawn position (`PICK`); REAL `keyOf` uses it. Gate statics cycle 787/E190/A320/747/A350. Remote apron with a 787, A350 and 747 at x 316, z −450/−525/−600. Nav/strobe/landing-light halos fade in at night only.
  - `gear.js` (`GEAR`): `split` cuts any gear (procedural or real GLB) into nose/left/right legs with pivots; `step(V,m,dt)` replaces `m.gear.visible=!V.gearUp` (state `V.gT`, 0 down → 1 up; liner 5.5 s, biz 4 s, others 3.2 s). Gear contact uses `V.gT>.6` as up.
  - `runways.js` (`RWY2`): 08/26 (x 25–462, z −389…−353) and 12/30 (x 221–259, z −1002…−402) on reclaimed pads `RWYPADS` (`rwyY` in israel_gy, checked first in `milY`, y .13), markings, edge/approach lights, PAPI, taxi lines, windsock (264,−410). The animated airport liners (`planeLife`, `window.__PLN`) now land on 12/30 from the north and depart east from 08/26, with gear moving.
  - `acoll.js` (`ACOLL`, `__ACOLL`): every aircraft (and the parked/animated `REAL.STAT` liners) is a set of spheres (fuselage, wings, fin; heli rotor ring). The player's aircraft or car is tested each frame (wrapped into `REAL.update`): faster than 7 m/s relative = both crash/wreck; slower = pushed apart. Aircraft sphere points also hit buildings (`pushOut`). `ACOLL.last` records the last contact.
  - Traffic: ~72% of civilian picks (50% on phones) are the v51 real cars; real bodies swap in within 150 m.
- **v54 homes and families (build44.py + `src/homes.js` + `src/winrooms.js`).**
  - `HOMES` (inside the INT scope, `window.__HOMES`): `INT.enter(D,{f,a,from,by})` — f floor, a flat index (-1 = landing/lobby), by 'stairs'/'lift'. `home` buildings open on a lobby (mailboxes, ועד הבית board, lift, stairs, 2 flat doors); every floor has a landing with 2–4 doors (`aptsOn`) with name plates. `house` doors go straight to a flat.
  - Each flat is seeded by `aptSeed(D,f,a)`: `family()` (kids/couple/old/single/students/religious, surname, members) and `flat()` (room list, widths, mirrored plan, open/closed kitchen, balcony, style from `STY`, furniture). Family NPCs sit/stand at spots by role; kids use `h.hk` (head scale) and small `look.k`.
  - Context fields: `K.acts` (E actions within r: talk, knock, lift, stairs; nearest wins over the exit), `K.back`/`K.backT` (leave the flat to the landing), `K.noDoor`, `K.li`/`K.hemi`/`K.env` (interior lights). `window.__intDim` dims sun/hemi while inside (except bright kinds such as the terminal); AO is off indoors.
  - Interior NPCs spawn with `y:IY` (they used to fall through before INTON was set).
  - `winrooms.js`: FAC3 window glass is `roomGlass(lit)` — Fresnel reflections plus a parallax interior-mapped room per window (seeded, curtains/blinds, lamp at night; `ROOMU.n` = nightF). `IM.ac` instanced AC units under ~30% of punched and ~16% of ribbon windows.
- **v55 followers neighbourhood (build45.py + `src/followers.js`, `FOLW` / `window.__FOLW`).**
  - Deck `FOLP` (x −966..−510, z 236..526, y 3) in israel_gy (`folY`, checked in `milY` right after `rwyY`), joined to the showcase deck's north edge by a bridge along x −900. Zone names: שכונת העוקבים / הגשר לשכונת העוקבים.
  - The follower count comes from `followers.json` next to the page (`www/followers.json` → app/docs by build_app; `{"count":N,"names":[...],"handle":""}`). In the artifact it is fetched from the Pages site via `__MODEL_BASE`. Fallback `FOL0` = the count at build time. `?followers=N` overrides; `?rise=K` makes the last K buildings rise (tests/video).
  - **Updating the count:** edit `www/followers.json` and ship, or edit `docs/followers.json` straight on GitHub (live in ~1 min; build_app copies a higher docs count back into www). The service worker fetches followers.json network-first.
  - 160 lots (8×5 blocks, 4 lots each) fill outward from the bridge; past 160, every follower adds a floor. Each building: Bauhaus facade (FAC materials, fresh Batches so FAC3 ignores them), balconies with solid parapets, solar water heaters, AC units, entrance canopy, a blue "עוקב #N" sign (name from `names[i]` if given), collision, and a `DOORS`/LIVE entry (kind `home`, so the v54 lobby/flats/families work). Next 6 empty lots get a fence and a "העוקב הבא שלנו בונה כאן" sign; the rest are lawns with trees. Billboard at the bridge shows the count.
  - New buildings since the last visit (localStorage `wc-fol-seen`) rise out of the ground over 6 s with a toast when you come within 520 m.
- **Always the newest version (v56, `INSTALL` in build_app.py + `app_src/sw.js`):** the page registers sw.js with `updateViaCache:'none'`, calls `reg.update()` on load, on every `visibilitychange` back to visible (home-screen apps are resumed, not reloaded) and every 30 min. A new SW skips waiting, deletes the old cache and claims the page; on `controllerchange` (not the first install) the page reloads at once if the start menu is showing. SW fetches: page `cache:'no-store'`, assets on a cache miss `cache:'no-cache'` (revalidated past the HTTP cache).
- **Known:** in `?lite` under swiftshader, a `uniform3fv` error appears near the city origin (weather0 materials, a Vector3 sent to a vec3-array uniform). It is older than v55; the cause is not found yet.
- **Add to home screen (app build only, `INSTALL` in build_app.py):** a green "📲 הוספה למסך הבית" button is added to `#menu .btns` unless already installed: it fires the Android install prompt when available, otherwise shows a how-to sheet (`#wcadd`, iPhone/Android/desktop steps).
- **GovMap tool (2026-12-17):** `app_src/govmap.html` → https://amitagiv.github.io/white-city/govmap.html (copied by build_app with `govmap_pts.json`; sw.js caches it under its own URL). GovMap approved the API for **amitagiv.github.io, client side only** (see `docs/permits/govmap-survey-of-israel.md`): never call GovMap from the cloud box or any server. Amit types the token into the page (localStorage `wc-gm-token`, this device only). Steps: `getPublicLayers` (layer list, building/height/floor/address layers highlighted, cached in `wc-gm-layers`), `getLayerFilterFields` per layer, then per building `getLayerFeaturesByLocation` with a point inside each EY footprint (ITM EPSG:2039 from `representative_point`, town buildings `D.NIN` first). One request at a time, 2.5 s apart, 10 s timeout stops the run, a 60 s break every 150. Results are resumable (`wc-gm-res-<layer>`), and he downloads the JSON and sends it back. Only derived numbers ship, with a Survey of Israel credit in the game.
- **Phone download page (v55):** `app_src/download.html` + `qr.png` → https://amitagiv.github.io/white-city/download.html (install button via beforeinstallprompt on Android, Safari "Add to Home Screen" steps on iPhone, QR on desktop). The SW caches it under its own URL, never as index.html.
- **Android app (APK):** `android/` is a minimal native WebView wrapper (`MainActivity.java`: WebViewAssetLoader serves the bundled game from `https://appassets.androidplatform.net/assets/www/`, sw.js is blocked, `followers.json` is fetched live from the Pages site with the bundled copy as fallback, immersive landscape, Back = Esc/pause). `.github/workflows/android.yml` copies `docs/` into the assets, signs with the `WC_KEYSTORE` (base64 .jks, alias `whitecity`) + `WC_KS_PASS` repo secrets and publishes `WhiteCity.apk` to the `app` release on every push that touches docs/ or android/. Download link (used by download.html): https://github.com/amitagiv/white-city/releases/latest/download/WhiteCity.apk. Never commit the keystore; losing it means users must uninstall to update. iPhone has no sideloading: it stays the Safari "Add to Home Screen" app unless an Apple developer account ($99/yr) is bought.
- **Unstuck (v39.1):** U or the button in ⚙️ settings leaves any vehicle, interior or train and puts the character on the nearest safe sidewalk from `SAFE` in extras.js (Tel Aviv curbs, airport, Jerusalem, suburbs, Haifa, Eilat, stations).
- **v39 extras (`src/extras.js`, spliced by build29 right after chunks.js; hooks: `EXTRA.update(dt)` after WCCULL, `__EXTRA.prompt()` first in updatePrompt, `__wcTarget()` first in target(), KeyO / ⚙️ settings).**
  - Side jobs (`JOBS`, run through the normal mission system with `k:-1` so story progress is untouched): charter flight LLBG→Eilat (372,166), port escape Haifa (392,-2995), Carmel taxi (520,-2984), Eilat promenade race (596,4340). Blue cylinders mark them.
  - Highways on causeways: `HWYR` rectangles in israel_gy.js (`hwyY` runs first in groundY). North: hood street z=-600 → x 1060 → Haifa lower town z -2990. South: z=600 → x 1150 → Eilat z 3850 → grid street x 960. Guard rails are solidBoxes; zone names כביש 2 / כביש 90.
  - Trains (`TR`): rail beside each causeway (x 1074 Haifa line, x 1164 Eilat line), stations at both ends, double-deck train shuttles, 22 s stops; E on the platform boards (player hidden, carried), auto-alight at the next station.
  - Airport life: departure board (471.5,-14), a landing and a departing airliner animated on the runway (`makeLinerStatic` clones), security queue at the terminal door.
  - Settings: quality (localStorage `wc-quality` → `__WCQ` in head: high/low/ultra/auto), look sensitivity (`__SENS`), volume (`__VOL`), vibration (`__VIBF` from sfx), progress transfer code `WC1.<base64 save>`.
  - Touch pedals (gas/brake) replace jump/run while driving.
  - Games with friends: state rides in presence (`g` field from `__wcG()`), so view-only friends can play. Race (city ring checkpoints from `RACE`, grid start + countdown) and cops & robbers (random robber, 3 min, caught when a cop is within 6 m for 1.5 s). Wins are counted per world (`wc-sc-<code>`), and the scoreboard is shown in the J panel.
- **Stand-alone app (v38.2).** `python build_app.py` (after `node build.mjs`) → `app/` + `app.zip`: local three.js, manifest, icons (`app_src/`), service worker (page network-first, assets cache-first), install banner (Android prompt / iOS "Share → Add to Home Screen" hint). Host the folder on any free static host (Netlify Drop is easiest).
- **NET (`src/net.js`, before mp.js).** Serverless multiplayer for the app: public WebTorrent trackers (`wss://tracker.openwebtorrent.com`, `tracker.webtorrent.dev`, `tracker.btorrent.xyz`) swap WebRTC offers/answers; players then talk over data channels (full mesh). Same API as the Claude room (`join` → emit/on/presence/onPeers/leave); mp.js uses the Claude room when it exists, otherwise NET. Tests: `tests/tracker.js` (local tracker on :8765), `tests/nettest.js N` (N pages, 20 connect in ~20 s), `tests/mp2.js` (two full games).
- **Friends' worlds (v38, `mp.js`).** Each player has a 6-character world code (localStorage `wc-world`). J opens the panel: copy your code, type a friend's code to join, or go back to your own world. Each world is `lobby.join('wc-world-'+code)`; max 20 players (a full world bounces you back home). Friends need access to the artifact link (Share menu).
- **Map.**
  - City core, airport to the east (x≈340), island, and a southern forest centred at (0,600).
  - Road links: bridge at x=0 over z 286–392, and a town x±75 / z 398–492.
  - Ring road radius 105, a lake and a tower.
  - Ground height comes from `groundY`/`GY`, which includes `forestY`.

## Controls (for testing and docs)

**On foot**

- WASD: move
- Shift: sprint
- Space: jump
- X: walk/jog toggle
- C: crouch
- Shift+Space: dive
- F / Enter: enter or exit a vehicle
- E: interact
- Q / 1–6: switch weapon
- R: reload
- G: emote wheel
- M: map
- P / Esc: pause

**Boxing (fists)**

- LMB: combo
- RMB+LMB: guard combo
- V: kick
- B: knee
- RMB+Space: slip

**Car**

- WASD: drive
- H: horn
- R: radio station
- C: camera distance
- T: taxi job

**Plane**

- Shift/Ctrl: throttle
- W/S: pitch
- A/D: bank-to-turn
- Q/E: yaw
- G: gear
- V: flaps

**Helicopter**

- Shift/Ctrl: collective
- WASD: tilt
- Q/E: yaw

## Build and run

```bash
node build.mjs             # -> BUILD OK, dist/index.html (~6.8 MB), www/index.html
node build.mjs --dev       # build + serve www/ on :8080 with live reload (or: python serve.py, no reload)
```

- The page uses `#test` to expose test hooks and a separate multiplayer room: `http://localhost:8080/index.html#test`.
- Node 18+ is required to build (no packages). All sources are UTF-8; the build reads and writes UTF-8 on every OS, so Hebrew is safe on Windows too.

## Testing (Playwright)

```bash
npm i -D playwright && npx playwright install chromium
python serve.py            # in another terminal
node tests/v24.js          # screenshots into shots/ (create the folder first: mkdir shots)
```

- Scripts launch Chromium with swiftshader flags (`--use-angle=swiftshader`). That was needed in a GPU-less cloud box. On a real Windows machine you can remove those flags for much faster rendering.
- Pattern:
  1. `goto('http://localhost:8080/index.html#test')`.
  2. `waitForFunction(()=>window.__go)`.
  3. `__go(9)`.
  4. Teleport the player or set the camera.
  5. `waitForTimeout`.
  6. Screenshot.
- `v24.js` takes a JSON list of `[name, jsCode]` shots as `argv[2]`.
- **Test hooks:**
  - `window.__wc`: `step`, `frame`, `player`, `cars`, `game`, `inp`, `act`, `setCam`, `newCar`, `setStars`, `groundY`, `exitCar`, …
  - `window.__veh`: `LIST`, `enter`, `exit`, `P0`, `J0`, `BZ0`, `H0`, `MAT`.
  - `window.__mv`: moves.
  - `__strike`, `__slip`: boxing.
  - `__spawnBus`.
  - `__dent`, `__BLOCKS`, `__nodeP`: damage and roadblocks.
  - `__footw`: foot width.
  - `window.__cam = T => [pos, target, fov]`: camera override.
- Other tests:
  - `turntest.js` / `flytest.js`: flight. Prints turn rate in °/s and altitude hold.
  - `helitest.js`: helicopter.
  - `mvtest4.js`: movement moves.
  - `dmgtest.js`: damage.
  - `bustraffic.js`: buses driving.
  - `walkstrip3.js`: side strip of walk frames. Check legs and back here.
  - `shots.js`: generic screenshot runner. `node tests/shots.js '[["name","js run in page; may set window.__cam",waitMs]]' [w h]`.
  - `linertest.js`: airliner takeoff and turn.
  - `isrtest.js`: Route 1 traffic, Jerusalem pedestrians, district names.
  - Interiors: `__INT.LIVE()` lists doors, `__INT.enter(D)` / `__INT.exit()`; see the shots used in the v34 work (enter, walk with `inp.k.KeyW`, `act('KeyE')`).
  - `shdbg.js`: finds shader compile errors.
- Caveat: when you call `step` without `frame`, the animation doesn't advance, so strips look frozen. Use both.

## Multiplayer note

- `mp.js` uses `window.claude.use('room')` when the page runs inside a claude.ai artifact, otherwise the serverless `NET` (WebTorrent trackers). On GitHub Pages and in the app it is always `NET`.

## Assets and licences (keep it free)

- **Rocketbox avatars** (Microsoft, MIT): converted to JSON in `www/rb/`.
- **CMU Graphics Lab Motion Capture** (free for any use): retargeted with `tools/mocap/mocap.py`.
  - Source BVH came from the GitHub repo `una-dinosauria/cmu-mocap` via a sparse checkout. It is not included because it's huge.
  - `moves.py`, `box_clips.py` and `emotes.py` regenerate `src/ext/*.js`. Their paths were absolute cloud paths, so adjust them before re-running.
- **Poly Haven** HDRIs and textures (CC0): `www/env/*`, `www/tex/*`, bark.
- **ez-tree** (MIT): `src/ext/ezt.js`.
- three.js r128 (MIT).

## Performance (v70, measured on the PR branch as v59 vs v58) — rules for keeping the game fast

Measured on the cloud box (4 CPU cores, swiftshader, so absolute numbers are ~5-10× a real PC; compare before/after only):

| | v58 | v59 |
|---|---|---|
| page script done (`domcontentloaded`) | ~83 s | ~50 s |
| JS heap during a tour (tests/tour.js) | 843–914 MB | 579–714 MB (about −30 %) |
| laundry geometry | 84 MB | 11 MB |

Phones on the default full tier (v57) run the desktop code path, so desktop memory is phone memory: keep it low.

**Rules**
- **No O(N·M) loops at init.** `FAC3.init` tested 61k window slots against every balcony (19 s). Bucket in a grid (`ck2(a+2048,b+2048)` keys, as `FAC3`, `pushOut` and `CELLS` do) and only test nearby cells.
- **Build per chunk, on demand.** Anything city-wide that is only visible up close (laundry: 28k garments) should store compact data at init and build meshes the first time its chunk comes near (`chunkMesh`/`settleCh` in nature.js: settle on view, pre-settle 260–360 m away within 1.5 ms per frame). Keep the original bounding sphere so culling is unchanged.
- **CPU vertex arrays are dropped after upload** (`onUpload` → `array=null`) for:
  - static meshes that are direct `scene` children (≥20000 verts) or `__CHUNKS` (≥2000);
  - real-car GLB templates (`RCAR.prep`, bounds computed first).
  - Never read `geometry.attributes.*.array` of those after the first frame. Use `boundingBox`/`boundingSphere`, or keep your own copy, or set `usage` to `DynamicDrawUsage` on geometry you need to edit (dynamic is never dropped). Aircraft GLBs are **not** dropped: `GEAR.split`, `ACOLL.fromModel` and `skinSides` read their vertices.
- **Textures are not freed after upload**: the desktop anisotropy pass (build42) re-uploads every texture at 9 s, 30 s and then every minute.
- **Shader warm-up was tried and rejected.** `renderer.compile(scene,camera)` before the first frame compiled 65 extra unused variants (180 → 245 programs) and made the first frames slower.
- **Frame time is GPU-bound, not JS.** `tests/fpsprof.js` measured game JS (cars, AI, cloth, HUD) at about 60 ms in 8 s of driving or flying. Everything else was rendering and one-off shader compiles; the `CENV` reflection cube capture compiles its own variants on its first capture. A Rust/WASM port of game logic would gain nothing measurable. FPS work means fewer draw calls or triangles, or cheaper post/CENV, and that changes visuals, so ask first and measure on a real GPU.
- Hoist constants out of per-vertex loops (`C('#hex')` parses a string every call; `x.clone()` and `arr.set([a,b,c])` allocate).

**Tools** (long browser runs take 1–3 min each under swiftshader; run them in the background and keep working)
- `node tests/fingerprint.js [page]`: loads with a seeded `Math.random` and prints hashes of FAC3 window slots, the laundry pose and doors, plus load time and heap. Copy the old build to `www/base.html` (gitignored) and compare: an optimisation must give the same hashes. The whole-scene `geo` hash varies between runs because of async streaming.
- `node tests/loadprof.js [query]`: startup CPU profile, by self and inclusive time.
- `node tests/fpsprof.js drive|fly|walk [page] [secs]`: gameplay CPU profile.
- `node tests/memscan.js [query]`: where the heap goes (static, dynamic, instanced, skinned geometry).
- `node tests/tour.js <prefix> [query]`: Tel Aviv, Jerusalem, Haifa, Eilat, drive (and first person), fly, showcase, interior. It prints page errors other than the known `uniform3fv` one, plus heap per stop, and takes screenshots.
- `node tests/bodybench.js [page]`: `makeBody` timing plus an output hash (`window.__makeBody`).
- `node tests/firstframes.js [page] [query]`: time to ready, the first 60 frames, and the shader program count.
- `tests/shots.js` takes `PAGE=base.html` to shoot the old build for before/after pairs.

## Known issues / ideas

- Buses don't dent: `dentCar` skips custom bodies.
- The user once said walking looked like "Parkinson's". It was never reproduced. The step rhythm was smoothed and the lean reduced, and he later said it looks fine.
- The page is large (~3.4 MB, mostly mocap/people data inlined). Startup is slow on weak machines.
- Possible next steps the user may ask for:
  - More realistic graphics: SSR, better car interiors, wet roads, headlight shadows.
  - More vehicles: motorbikes, trains, light rail.
  - Missions.
  - Better police AI.
  - Interiors.
  - Mobile controls.

## Working style for this project

- End every message to Amit with the game link: https://amitagiv.github.io/white-city/
- Amit asked to always work on `main`: commit and push straight to main (Pages deploys from it).

- Make the change, build, take screenshots, look at them, iterate, then report briefly. The user wants results, not explanations.
- When the user complains about something visual, take frames (strips) before and after the change and compare them.
- Keep the version label updated for every shipped change so the user can confirm he's on the new build.
