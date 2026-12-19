"""Render docs/characters.md from tools/chars/specs.json (style guide text lives here, character data in the JSON).
Run: python3 tools/chars/specdoc.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = json.load(open(os.path.join(ROOT, 'tools/chars/specs.json'), encoding='utf-8'))

GUIDE = """# White City — characters (v114 redesign)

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
"""

def esc(s): return str(s).replace('|', '/')

def char_block(c, title=None):
    L = [f"### {title or c['name']} ({c.get('latin', c['id'])}) — {c['age']}, {c['height']:.2f} m, {c['build']}"]
    if 'role' in c: L.append(f"*Role:* {c['role']} · *replaces:* {c['replaces']}")
    sk = c['skin'] if isinstance(c['skin'], str) else c['skin']['tone'] + ' — ' + c['skin']['notes']
    L.append(f"- **Skin:** {sk}")
    L.append(f"- **Face:** {c['face']}")
    L.append(f"- **Hair:** {c['hair']['style']} ({c['hair']['colour']})")
    if c.get('beard'): L.append(f"- **Beard:** {c['beard']}")
    for k in c.get('clothes', []): L.append(f"- **{k['item']}** — {k['colour']}, {k['material']}")
    if c.get('shoes'): L.append(f"- **Shoes:** {c['shoes']}")
    if c.get('accessories'): L.append(f"- **Accessories:** {', '.join(c['accessories'])}")
    t = c['turnaround']; L.append(f"- **Turnaround** — front: {t['front']}; side: {t['side']}; back: {t['back']}")
    return '\n'.join(L)

out = [GUIDE, "## The player\n"]
P = S['player']
out.append(char_block(P, P['name']))
out.append(f"\n*Backstory:* {P['backstory']}\n")
out.append("**Outfits** (start-menu choice; an old save with outfit 0–4 maps to the same slot):\n")
for o in P['outfits']:
    out.append(f"{o['slot']}. **{o['name']}** (replaces {o['replaces']}): " + '; '.join(f"{k['item']} ({k['colour']}, {k['material']})" for k in o['clothes']) + f"; shoes: {o['shoes']}; " + ', '.join(o['accessories']))
out.append("\n## The people of Even Yehuda (NPCs)\n")
out.append("| # | name | age | sex | height | build | role | replaces |\n|---|---|---|---|---|---|---|---|")
for i, c in enumerate(S['npcs'], 1):
    out.append(f"| {i} | {c['name']} | {c['age']} | {c['sex']} | {c['height']:.2f} | {c['build']} | {c['role']} | {esc(c['replaces'])} |")
hm = [c['height'] for c in S['npcs'] if c['sex'] == 'm' and c['age'] >= 18]; hf = [c['height'] for c in S['npcs'] if c['sex'] == 'f' and c['age'] >= 18]
out.append(f"\nAdult average height: men {sum(hm)/len(hm):.2f} m ({len(hm)}), women {sum(hf)/len(hf):.2f} m ({len(hf)}).\n")
for c in S['npcs']: out.append(char_block(c) + '\n')
open(os.path.join(ROOT, 'docs/characters.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('docs/characters.md', len(S['npcs']), 'NPCs')
