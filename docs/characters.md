# White City — characters (v114 redesign)

This is the design document for every person in the game. The data for each character lives in `tools/chars/specs.json`; this file is generated from it by `python3 tools/chars/specdoc.py` (edit the JSON, not the tables below). The Blender pipeline in `tools/chars/` builds each character from the same entry.

## Style guide

**Setting.** A real, modern Israeli town (Even Yehuda) in summer: hard afternoon sun, pale dust, stone and plaster walls. People dress for heat. They wear light, washed, slightly worn clothes, not catalogue-new ones. Nobody is a model: bodies, ages and faces vary like a real street.

**Materials and colours.**
- Cotton jersey (T-shirts): matte, soft folds that collect at the waist, armpits and elbows, ribbed collars.
- Denim: twill weave visible at 1 m, washed lighter on the thighs and knees, whiskers at the hips, stacking over the shoes, yellow/orange topstitching.
- Linen: slub texture, crisp sharp creases, slightly translucent at the edges.
- Synthetic sportswear: a faint sheen, flat seams, mesh panels, sweat-darkened patches.
- Piqué (polos, staff shirts): a fine honeycomb in the normal map.
- Leather (shoes, belts, bags): creases at the bends, scuffed toes, edges lighter.

Palette: off-whites, washed blues, olive, sand, navy, black, with one accent colour per person at most. Saturation is kept low; the sun does the work. Text on clothes is Hebrew we write ourselves (made-up schools, clubs, shops). There are no real logos, brands or insignia.

**Skin.** Israeli range: from fair with sunburn through olive and warm tan to deep brown. Skin is never orange and never plastic. It has:
- base colour with blotches, redder cheeks, nose and knuckles, and darker elbows and knees;
- pores and fine wrinkles in a 2k normal map (face 1/3 of the atlas);
- roughness: oily T-zone, matte cheeks, wet lips and eyes;
- a thickness/SSS mask (ears, nose and fingers glow red against the sun).

Stubble is a shaded texture plus short alpha cards on the jaw.

**Faces.** Each face is sculpted from the base mesh, never a default face. Parts:
- real eye sockets, eyeballs with an iris, a separate cornea bulge (glossy), a wet line on the lower lid;
- lashes as cards, brows as cards over painted brow roots;
- teeth and tongue inside the mouth;
- lips with roughness variation.

Asymmetry of 1–3 % per face. Morphs: blink, smile, talk open/close (plus the existing fist morph on the hands).

**Hair.** Alpha hair cards with a root-to-tip gradient and a Kajiya-style anisotropic highlight, drawn alpha-to-coverage when the MSAA target is on, and alpha-tested on phones. Styles: short Israeli cuts and fades, curls, ponytails, buns, braids, beards.

**What "GTA VI quality" means here, in concrete terms.**
1. **Silhouette.** A character reads at 30 m from the outline alone: hair volume, bag, helmet, stroller, apron, uniform.
2. **Proportions.** Real anatomy from MakeHuman/MPFB2 measurements:
   - heights: men 1.76 m and women 1.63 m on average, ±7 cm;
   - head 1/7.5 of the body for adults, 1/6 at age 9, 1/5 at age 6;
   - shoulders, hips, belly and limb thickness per body type.
3. **Detail you can see at 3 m.** Modelled: collars, cuffs, hems with thickness, buttons and placket, pockets and seams, belt and buckle, shoelaces, watch, earrings.
4. **Faked with normal maps.** Fabric weave, stitching, small folds and wrinkles, pores, fine creases at the knuckles, leather grain.
5. **Clothes are modelled over the body** with thickness. The body under them is deleted to stop poke-through and save triangles.
6. **Light.** Skin uses a wrap/SSS term and spec from the roughness map. Eyes always get a highlight (the cornea catches the sun or the street lamps).

**Budgets** (from the brief):

| | PC | Android | iOS / lite |
|---|---|---|---|
| player LOD0 | ≤ 45k tris, 2k textures | ≤ 25k, 1k | ≤ 15k, 1k |
| NPC LOD0 (< 15 m) | ≤ 20k, 1k | ≤ 10k, 1k | ≤ 7k, 512 |
| NPC LOD1 (15–40 m) | ≤ 6k | ≤ 4k | ≤ 3k |
| NPC LOD2 (> 40 m) | ≤ 1.5k, one atlas | same | same |

Textures per character: one body/face atlas (colour, normal, roughness+thickness packed) and one hair atlas. Fabric detail normals are shared tiling textures across characters.

**Rig.** The game's 18-bone skeleton and rest pose (`tools/mocap/bones.json`), scaled per character (bone positions per avatar, like `rbSkel`/`hipOff`). The walk, run, boxing and emote clips stay exactly as they are.

## The player

### אלון דהן (Alon Dahan) — 27, 1.79 m, athletic-lean
- **Skin:** #b98a68 — warm olive, light sun tan on forearms and neck, faint freckles over the nose, visible pores and fine stubble shadow
- **Face:** long oval face, straight strong nose with a slight bump, dark brown almond eyes under heavy straight brows, defined cheekbones, small scar through the left eyebrow (childhood bike fall), full lower lip, three-day stubble
- **Hair:** short dark-brown curls on top (4-5 cm), tight fade on the sides (#2a1d15)
- **Beard:** three-day stubble, slightly darker on the jaw line
- **Turnaround** — front: upright, relaxed shoulders, arms slightly away from the body, face clearly readable: brow scar, stubble, curls; clothes sit with real gaps at the collar and hems; side: straight back with a slight natural S-curve, chest a little forward of the belly, jeans/shorts break over the shoes, curls add 4 cm on top; back: fade line visible on the neck, T-shirt pulls across the shoulder blades, back pockets and yoke seam on the jeans

*Backstory:* Grew up in a stone house off רחוב העצמאות, did his army service, then spent five years of odd jobs in Tel Aviv. Came back to Even Yehuda to fix bikes and phones out of his parents' storeroom, and everyone at מרכז קרסו knows him.

**Outfits** (start-menu choice; an old save with outfit 0–4 maps to the same slot):

0. **יום רגיל** (replaces Male_Adult_08): crew-neck T-shirt, slightly loose (#f1efe9, cotton jersey, soft folds at the waist and under the arms, ribbed collar); straight jeans (#7f97b3, light-wash cotton denim, twill weave, whiskers at the hips, stacked folds over the shoes, flat-felled side seams and yellow topstitching); shoes: white low-top leather sneakers, off-white rubber sole, worn creases over the toes; black digital watch on the left wrist, thin silver chain
1. **קיץ** (replaces Male_Adult_04): short-sleeve camp-collar shirt, open at the neck (#7d8a62, washed linen, slub texture, crisp creases, coconut buttons); chino shorts above the knee (#cbb895, cotton twill, turned-up hems); shoes: brown leather strap sandals (generic two-strap design); sunglasses hooked in the shirt opening, woven bracelet
2. **ספורט** (replaces Male_Adult_01): fitted training T-shirt with raglan sleeves (#6b7078, synthetic mesh knit, flat seams, slight sheen, darker sweat patch at the chest); running shorts with side splits (#1d1f22, woven polyester, elastic waist with drawcord); shoes: grey running shoes with a white foam sole and orange heel tab (no logo); black sports watch, earbuds
3. **ערב** (replaces Business_Male_02): overshirt with two chest pockets, worn open (#24262a, heavy cotton twill, stitched pocket flaps, folded cuffs); plain T-shirt under it (#e7e3da, cotton jersey); slim dark jeans (#252b38, raw indigo denim, crisp creases); shoes: dark brown leather chelsea boots; silver ring, black leather watch strap
4. **עבודה** (replaces Male_Adult_17): short-sleeve polo with printed Hebrew text 'דהן · תיקונים' on the left chest (made up) (#26364f, cotton piqué, ribbed collar and cuffs, two-button placket); cargo work trousers with knee pads pockets (#5b5a52, ripstop cotton, triple stitching, worn knees); shoes: tan suede work boots with a black rubber sole; tool loop on the belt, pencil behind the ear, dusty cuffs

## The people of Even Yehuda (NPCs)

| # | name | age | sex | height | build | role | replaces |
|---|---|---|---|---|---|---|---|
| 1 | נועה | 15 | f | 1.61 | slim | ped | Female_Adult_01 |
| 2 | עומר | 16 | m | 1.74 | lanky | ped | Male_Adult_01 |
| 3 | תמר | 14 | f | 1.58 | athletic | ped | Female_Adult_02 |
| 4 | דניאל | 17 | m | 1.80 | slim | ped | Male_Adult_02 |
| 5 | שירה | 23 | f | 1.65 | average | ped | Female_Adult_03 |
| 6 | עידו | 25 | m | 1.77 | soft | ped | Male_Adult_03 |
| 7 | מאיה | 32 | f | 1.66 | average | ped | Female_Adult_04 |
| 8 | אייל | 35 | m | 1.81 | dad-bod | ped | Male_Adult_06 |
| 9 | רבקה | 74 | f | 1.56 | heavy | ped | Female_Adult_05 |
| 10 | משה | 78 | m | 1.69 | thin | ped | Male_Adult_07 |
| 11 | ליאת | 38 | f | 1.68 | runner | ped | Female_Adult_07 |
| 12 | גיל | 44 | m | 1.78 | athletic | ped | Male_Adult_09 |
| 13 | אמיר | 29 | m | 1.75 | stocky | ped | Male_Adult_10 |
| 14 | יעל | 24 | f | 1.62 | slim | clerk | Female_Adult_13 |
| 15 | אבי | 56 | m | 1.73 | heavy | clerk | Male_Adult_14 |
| 16 | סאמי | 41 | m | 1.77 | muscular | ped | Male_Adult_11 |
| 17 | ניסים | 61 | m | 1.70 | wiry | ped | Male_Adult_12 |
| 18 | רוני | 33 | m | 1.83 | slim | ped | Male_Adult_13 |
| 19 | מיכל | 42 | f | 1.70 | average | ped | Business_Female_02 |
| 20 | יהודה | 47 | m | 1.74 | average | ped | Male_Adult_16 |
| 21 | אריאל | 20 | m | 1.78 | fit | ped | Male_Adult_20 |
| 22 | הילה | 19 | f | 1.64 | slim | ped | Female_Adult_08 |
| 23 | דנה (שוטרת) | 31 | f | 1.67 | athletic | cop | Security_Female_01 |
| 24 | יוסי (שוטר) | 39 | m | 1.80 | heavy-muscular | cop | Police_Male_01 |
| 25 | בועז (מאבטח) | 50 | m | 1.76 | heavy | cop | Police_Male_03 |
| 26 | ליהי | 22 | f | 1.60 | curvy | clerk | Female_Adult_05 |
| 27 | איתמר | 9 | m | 1.33 | kid | ped | kid look (head scale hk) |
| 28 | רומי | 6 | f | 1.16 | kid | ped | kid look (head scale hk) |
| 29 | קובי | 30 | m | 1.79 | muscular | thug | Male_Adult_18 |
| 30 | אורלי | 52 | f | 1.61 | average | ped | Female_Adult_09 |

Adult average height: men 1.76 m (14), women 1.64 m (10).

### נועה (noa) — 15, 1.61 m, slim
*Role:* ped · *replaces:* Female_Adult_01
- **Skin:** #d1a27f
- **Face:** round face, freckles, braces visible when talking, large hazel eyes
- **Hair:** long straight ponytail high on the head, loose strands at the temples (#5a3b23)
- **school polo with a made-up school crest 'תיכון השרון' embroidered** — #f2f2ee, cotton piqué
- **wide-leg jeans** — #93a6bd, washed denim
- **Shoes:** chunky white sneakers
- **Accessories:** small black backpack on one shoulder, phone in hand, hair tie on the wrist
- **Turnaround** — front: slightly hunched over the phone, ponytail visible above the head; side: backpack strap over the right shoulder, jeans pooling at the shoes; back: ponytail swings to the middle of the back, backpack with a keychain

### עומר (omer) — 16, 1.74 m, lanky
*Role:* ped · *replaces:* Male_Adult_01
- **Skin:** #c49272
- **Face:** narrow face, light acne on the forehead, thin first moustache, big ears
- **Hair:** messy medium curls falling over the forehead (#1e1510)
- **school T-shirt with the same made-up crest** — #2e4a7a, cotton jersey
- **grey sweat shorts** — #8b8e93, cotton fleece
- **Shoes:** black slide sandals with white socks
- **Accessories:** big school backpack worn low, wired earbuds
- **Turnaround** — front: long arms, T-shirt too big at the shoulders; side: forward head posture, backpack hangs to the hips; back: curls cover the neck, backpack with a hanging water bottle

### תמר (tamar) — 14, 1.58 m, athletic
*Role:* ped · *replaces:* Female_Adult_02
- **Skin:** #8c5f44
- **Face:** wide smile, dimples, strong dark brows (family from Ethiopia)
- **Hair:** tight curls pulled into a high puff with a scrunchie (#120c09)
- **cropped hoodie with a made-up dance studio name 'סטודיו אבן' printed** — #c9a3c4, cotton fleece, ribbed cuffs
- **black leggings** — #16161a, matte elastane
- **Shoes:** white trainers
- **Accessories:** drawstring gym bag, water bottle
- **Turnaround** — front: hood down, strings hanging; side: light bouncy stance, curl puff adds 8 cm; back: gym bag on the back, hood folded

### דניאל (daniel) — 17, 1.80 m, slim
*Role:* ped · *replaces:* Male_Adult_02
- **Skin:** #e0b796
- **Face:** pale with sun-reddened nose, light blue-grey eyes, sharp jaw
- **Hair:** bleached buzz cut growing out with dark roots (#c9b48a)
- **oversized graphic T-shirt with a Hebrew word 'גלגלים' in a hand-drawn font** — #1b1b1d, heavy cotton jersey
- **baggy cargo trousers** — #6b6248, cotton twill
- **Shoes:** flat skate shoes, scuffed suede
- **Accessories:** skateboard carried under the arm, silver ear stud
- **Turnaround** — front: board under the right arm; side: loose fit hides the waist; back: trousers stacking at the ankle

### שירה (shira) — 23, 1.65 m, average
*Role:* ped · *replaces:* Female_Adult_03
- **Skin:** #c8987a
- **Face:** heart-shaped face, small silver nose ring, thick lashes, no make-up
- **Hair:** messy bun with a claw clip, curtain fringe (#3d2a1d)
- **loose striped linen shirt, sleeves rolled** — #e8e2d4, linen with thin blue stripes
- **high-waist denim shorts** — #5f7591, denim with frayed hems
- **Shoes:** black strap sandals
- **Accessories:** canvas tote with a printed lemon (made up), round glasses
- **Turnaround** — front: shirt tucked at the front only; side: tote on the shoulder; back: bun with clip, shirt hanging loose

### עידו (ido) — 25, 1.77 m, soft
*Role:* ped · *replaces:* Male_Adult_03
- **Skin:** #d4a684
- **Face:** round face, short reddish beard, rectangular glasses
- **Hair:** short side-parted (#6b3e22)
- **hoodie (made-up text 'אוניברסיטת השרון')** — #3e4b3a, cotton fleece
- **chinos** — #b9a98a, cotton twill
- **Shoes:** grey knit sneakers
- **Accessories:** laptop backpack, coffee cup in hand
- **Turnaround** — front: hood down, hands busy with the cup; side: slight belly under the hoodie; back: backpack straps pulling the hoodie

### מאיה (maya) — 32, 1.66 m, average
*Role:* ped · *replaces:* Female_Adult_04
- **Skin:** #bf8e6c
- **Face:** oval face, tired eyes with light dark circles, small gold hoops
- **Hair:** shoulder-length wavy, half tucked behind the ear (#2b1d14)
- **loose short-sleeve T-shirt dress** — #56708a, cotton jersey
- **light cardigan tied round the waist** — #d8cfc0, cotton knit
- **Shoes:** beige slip-on sneakers
- **Accessories:** pushes a grey stroller (separate prop), baby bag over the shoulder
- **Turnaround** — front: hands on the stroller bar; side: leaning slightly forward; back: cardigan sleeves knotted at the back

### אייל (eyal) — 35, 1.81 m, dad-bod
*Role:* ped · *replaces:* Male_Adult_06
- **Skin:** #c08f6d
- **Face:** square face, salt-and-pepper short beard, laugh lines
- **Hair:** short, receding at the temples (#3a3029)
- **polo shirt** — #9a4b3c, cotton piqué
- **knee-length shorts** — #4b5560, cotton twill
- **Shoes:** sport sandals with velcro straps
- **Accessories:** baby carrier on the chest (soft fabric, grey), sunglasses on the head
- **Turnaround** — front: carrier straps crossing the back; side: belly and carrier make a deep profile; back: X straps of the carrier

### רבקה (rivka) — 74, 1.56 m, heavy
*Role:* ped · *replaces:* Female_Adult_05
- **Skin:** #cfa286
- **Face:** wrinkled round face, warm smile, pearl stud earrings, reading glasses on a chain
- **Hair:** short permed curls, rinsed (#b8b1a8)
- **short-sleeve floral blouse** — #2f4f6c, viscose with small white flowers
- **mid-calf skirt** — #3a3a40, polyester crepe
- **Shoes:** black orthopaedic shoes with velcro
- **Accessories:** tartan shopping trolley (prop), small handbag
- **Turnaround** — front: slightly bowed back, hands on the trolley; side: rounded shoulders, belly; back: handbag on the forearm

### משה (moshe) — 78, 1.69 m, thin
*Role:* ped · *replaces:* Male_Adult_07
- **Skin:** #b98d6e
- **Face:** long lined face, big nose, white bushy eyebrows, age spots
- **Hair:** bald on top, white sides cut short (#e3e0da)
- **short-sleeve button shirt, tucked in** — #d9cfa8, cotton poplin
- **pleated trousers with a belt high on the waist** — #6d6656, wool-poly
- **Shoes:** brown leather lace-ups
- **Accessories:** flat cap (cotton tweed, generic), walking stick, newspaper under the arm
- **Turnaround** — front: stick in the right hand; side: stooped neck, trousers high; back: cap brim and belt

### ליאת (liat) — 38, 1.68 m, runner
*Role:* ped · *replaces:* Female_Adult_07
- **Skin:** #c5926d
- **Face:** lean face, sweat sheen, focused eyes
- **Hair:** low ponytail through a cap back opening (#4a3322)
- **running tank top with mesh back** — #e36a4f, synthetic knit
- **running shorts** — #222b36, woven polyester
- **Shoes:** running shoes, white and teal
- **Accessories:** running cap, armband phone holder, sports watch
- **Turnaround** — front: lean, defined calves; side: ponytail out of the cap; back: mesh panel on the top

### גיל (gil) — 44, 1.78 m, athletic
*Role:* ped · *replaces:* Male_Adult_09
- **Skin:** #c6936f
- **Face:** tanned, sharp cheekbones, short grey stubble
- **Hair:** very short, greying (#5b534c)
- **cycling jersey with a made-up club name 'רוכבי השרון' on the back** — #1f5c7a, synthetic knit with zip
- **bib shorts** — #111214, lycra with chamois
- **Shoes:** cycling shoes (cleats click on the pavement)
- **Accessories:** helmet (generic), wraparound glasses, bike (prop) when standing
- **Turnaround** — front: half-open zip; side: flat back, helmet adds 4 cm; back: three jersey pockets with a phone in one

### אמיר (amir) — 29, 1.75 m, stocky
*Role:* ped · *replaces:* Male_Adult_10
- **Skin:** #a8774f
- **Face:** broad face, thick black beard trimmed short
- **Hair:** short crop (#120d0a)
- **high-vis softshell jacket with a made-up delivery name 'שליח מהיר'** — #2c6e49, softshell with reflective strips
- **black jogger trousers** — #17181b, cotton-poly
- **Shoes:** black trainers
- **Accessories:** insulated delivery backpack (green box), scooter helmet in hand, phone mount glove
- **Turnaround** — front: helmet in the left hand; side: big square box on the back; back: box with the made-up name

### יעל (yael) — 24, 1.62 m, slim
*Role:* clerk · *replaces:* Female_Adult_13
- **Skin:** #d8ad8c
- **Face:** small face, freckles, small tattoo of a leaf on the inner wrist
- **Hair:** short bob tucked behind one ear (#1c1410)
- **black T-shirt** — #141416, cotton jersey
- **canvas apron with leather straps** — #8b6a4c, waxed canvas
- **black jeans** — #1e1f24, stretch denim
- **Shoes:** black canvas sneakers
- **Accessories:** coffee stains on the apron, pen in the apron pocket
- **Turnaround** — front: apron strap crossing the chest; side: apron hangs away from the thighs; back: straps cross on the back

### אבי (avi) — 56, 1.73 m, heavy
*Role:* clerk · *replaces:* Male_Adult_14
- **Skin:** #c08c68
- **Face:** round face, thick grey moustache, reading glasses pushed up
- **Hair:** grey, short, combed back (#8c867f)
- **short-sleeve checked shirt, untucked** — #7f9cb8, cotton with a small white check
- **jeans** — #3b4a63, denim
- **Shoes:** black leather comfort shoes
- **Accessories:** keys on a belt clip, pen behind the ear, gold watch
- **Turnaround** — front: shirt stretched over the belly; side: belly profile; back: shirt pulls between the shoulder blades

### סאמי (sami) — 41, 1.77 m, muscular
*Role:* ped · *replaces:* Male_Adult_11
- **Skin:** #a77650
- **Face:** weathered, deep sun lines, short dark beard
- **Hair:** short, under the helmet (#1a1310)
- **high-vis vest over a T-shirt** — #f2c12e, polyester mesh with reflective tape
- **T-shirt** — #7b7f86, cotton, plaster dust
- **work trousers** — #3f4a55, canvas, cement spots
- **Shoes:** black steel-toe boots
- **Accessories:** white hard hat, work gloves in the back pocket, tape measure
- **Turnaround** — front: vest open; side: thick forearms; back: reflective X on the vest

### ניסים (nissim) — 61, 1.70 m, wiry
*Role:* ped · *replaces:* Male_Adult_12
- **Skin:** #9a6a48
- **Face:** deep tan, white stubble, squinting
- **Hair:** short grey under a bucket hat (#a39c94)
- **long-sleeve work shirt, sleeves rolled** — #6f7f5a, cotton, sweat-darkened
- **work trousers** — #4e4a3f, cotton drill, grass stains at the knees
- **Shoes:** rubber garden boots
- **Accessories:** cotton bucket hat, pruning shears, knee pads
- **Turnaround** — front: shears in a holster; side: slight stoop; back: sweat patch on the back

### רוני (roni) — 33, 1.83 m, slim
*Role:* ped · *replaces:* Male_Adult_13
- **Skin:** #d9b293
- **Face:** long face, clean-shaven, thin glasses
- **Hair:** short textured crop (#3b2c20)
- **light shirt, sleeves rolled, tucked** — #cfdbe6, cotton oxford
- **slim trousers** — #3a3e45, wool blend
- **Shoes:** brown leather sneakers
- **Accessories:** lanyard with a blank ID card, laptop bag
- **Turnaround** — front: lanyard on the chest; side: tall, flat stomach; back: shirt bloused over the belt

### מיכל (michal) — 42, 1.70 m, average
*Role:* ped · *replaces:* Business_Female_02
- **Skin:** #c99d7c
- **Face:** angular face, subtle make-up, small diamond studs
- **Hair:** straight shoulder-length, blow-dried (#2a1c13)
- **linen blazer** — #c9b79a, linen, soft shoulders
- **silk-look top** — #f3efe6, satin polyester
- **wide trousers** — #2b2d31, crepe
- **Shoes:** nude block-heel pumps
- **Accessories:** structured leather tote, phone at the ear
- **Turnaround** — front: blazer open; side: heels lift the posture; back: blazer vent

### יהודה (yehuda) — 47, 1.74 m, average
*Role:* ped · *replaces:* Male_Adult_16
- **Skin:** #c59671
- **Face:** full dark beard with grey streaks, kind eyes
- **Hair:** short, knitted kippah on top (#231912)
- **white button shirt, sleeves rolled** — #f4f3ef, cotton
- **dark trousers** — #2c2f35, poly-wool
- **tzitzit fringes at the waist** — #f4f3ef, cotton strings
- **Shoes:** black leather shoes
- **Accessories:** knitted kippah (blue-white pattern), plastic grocery bag
- **Turnaround** — front: fringes at both hips; side: kippah visible; back: kippah centred on the crown

### אריאל (ariel) — 20, 1.78 m, fit
*Role:* ped · *replaces:* Male_Adult_20
- **Skin:** #b88664
- **Face:** young, short stubble, tired eyes
- **Hair:** military short crop (#1d1510)
- **olive uniform shirt, sleeves folded (generic, no unit insignia)** — #5d6142, cotton-poly
- **olive uniform trousers bloused into boots** — #5a5d40, cotton-poly
- **Shoes:** brown leather combat boots
- **Accessories:** big duffel bag on the shoulder, beret folded under the shoulder strap (plain colour)
- **Turnaround** — front: duffel strap across the chest; side: duffel on the hip; back: duffel bag

### הילה (hila) — 19, 1.64 m, slim
*Role:* ped · *replaces:* Female_Adult_08
- **Skin:** #d6a988
- **Face:** oval face, light make-up, small earrings
- **Hair:** long braid (#4a301e)
- **olive uniform shirt (generic)** — #5d6142, cotton-poly
- **olive uniform trousers** — #5a5d40, cotton-poly
- **Shoes:** black military-style boots
- **Accessories:** backpack, sunglasses
- **Turnaround** — front: shirt tucked, belt; side: braid down the back; back: backpack

### דנה (שוטרת) (dana) — 31, 1.67 m, athletic
*Role:* cop · *replaces:* Security_Female_01
- **Skin:** #c79a78
- **Face:** serious, straight brows
- **Hair:** tight low bun (#241913)
- **light-blue police uniform shirt with dark epaulettes and a generic Hebrew 'משטרה' tab (no real badge)** — #a9c6e0, poly-cotton
- **dark navy trousers** — #1e2536, poly-cotton
- **Shoes:** black boots
- **Accessories:** duty belt with pouches, radio on the shoulder, dark-blue cap
- **Turnaround** — front: radio on the left shoulder; side: belt bulk at the hips; back: 'משטרה' text across the back

### יוסי (שוטר) (yossi) — 39, 1.80 m, heavy-muscular
*Role:* cop · *replaces:* Police_Male_01
- **Skin:** #b88663
- **Face:** broad, shaved head look, short beard
- **Hair:** buzz cut (#1c1612)
- **same blue uniform shirt (generic)** — #a9c6e0, poly-cotton
- **navy trousers** — #1e2536, poly-cotton
- **dark vest** — #1b2130, cordura
- **Shoes:** black boots
- **Accessories:** duty belt, radio, sunglasses
- **Turnaround** — front: vest over the shirt; side: deep chest; back: 'משטרה' text

### בועז (מאבטח) (boaz) — 50, 1.76 m, heavy
*Role:* cop · *replaces:* Police_Male_03
- **Skin:** #c2916c
- **Face:** heavy jowls, grey moustache
- **Hair:** grey crew cut (#7f7a74)
- **white security shirt with a generic 'אבטחה' patch** — #f1f1ee, poly-cotton
- **dark trousers** — #24272d, poly
- **Shoes:** black shoes
- **Accessories:** metal detector wand, lanyard
- **Turnaround** — front: patch on the chest; side: belly; back: 'אבטחה' across the back

### ליהי (lihi) — 22, 1.60 m, curvy
*Role:* clerk · *replaces:* Female_Adult_05
- **Skin:** #b7845e
- **Face:** round face, winged eyeliner, many ear piercings
- **Hair:** long dark curls, half up (#140e0b)
- **staff polo with a made-up mall name 'קניון ההדרים'** — #7a2f45, cotton piqué
- **black trousers** — #16171a, stretch twill
- **Shoes:** black sneakers
- **Accessories:** name badge (blank), scanner gun
- **Turnaround** — front: name badge; side: curls to mid-back; back: polo tucked

### איתמר (itamar) — 9, 1.33 m, kid
*Role:* ped · *replaces:* kid look (head scale hk)
- **Skin:** #d3a585
- **Face:** child proportions, gap tooth, scraped knee
- **Hair:** short with a cowlick (#3c2a1c)
- **football-style shirt, generic stripes** — #d9473a, polyester
- **shorts** — #202838, polyester
- **Shoes:** velcro sneakers
- **Accessories:** ball under the arm
- **Turnaround** — front: big head ratio (1:6); side: slight belly; back: number 7 on the shirt

### רומי (romi) — 6, 1.16 m, kid
*Role:* ped · *replaces:* kid look (head scale hk)
- **Skin:** #e0b496
- **Face:** child, round cheeks
- **Hair:** two pigtails with coloured ties (#6a4a2c)
- **summer dress with a lemon pattern (drawn, made up)** — #f2d65c, cotton
- **Shoes:** pink sandals
- **Accessories:** small backpack shaped like a bear
- **Turnaround** — front: 1:5 head ratio; side: dress flares; back: pigtails

### קובי (kobi) — 30, 1.79 m, muscular
*Role:* thug · *replaces:* Male_Adult_18
- **Skin:** #b07c56
- **Face:** hard face, broken nose, scar on the chin, short beard
- **Hair:** skin fade with a short top (#0f0b09)
- **fitted tank top** — #2a2a2c, rib cotton
- **track trousers** — #1a1d24, polyester tricot with a white side stripe (generic)
- **Shoes:** white trainers
- **Accessories:** gold chain, sleeve tattoo (made-up geometric)
- **Turnaround** — front: big shoulders, tattoos on the right arm; side: chest forward; back: tank top Y-back

### אורלי (orly) — 52, 1.61 m, average
*Role:* ped · *replaces:* Female_Adult_09
- **Skin:** #c49473
- **Face:** warm, laugh lines, bright lipstick
- **Hair:** short layered, highlighted (#8a5f3d)
- **loose tunic top** — #2f7a7a, viscose
- **white capri trousers** — #efece4, stretch cotton
- **Shoes:** gold flat sandals
- **Accessories:** two shopping bags, big sunglasses
- **Turnaround** — front: bags in both hands; side: tunic flows; back: tunic hem

