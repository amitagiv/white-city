# Flat things a player can see up close in Even Yehuda

Made by searching the source for flat planes, circles, sprites and alpha-cut cards, then looking at each place. Line numbers are from v155 and drift a little.

## To be modelled in 3D

| what | where | plan |
|---|---|---|
| Israeli flags (school, council, house) | src/evenyehuda.js:851, 874; src/eyirus.js:103 | waving cloth with thickness and hem |
| school name signs | src/evenyehuda.js:832 | sign box with edge and raised letters |
| crosswalk sign on striped pole | src/eywalk.js:67 | pressed plate with folded rim and bracket |
| street signs, STOP, give way | src/eysigns.js:11 | plates with thickness, rim, clamps |
| camera and keep-right signs at the mall | src/mallstreet.js:9 | same plate |
| red mulch round street trees | src/eyirus.js:55 | domed bed of bark pieces |
| cinema sign, posters, mall letters | src/mallout.js:177-187 | extruded letters, framed posters |
| lamp halos at the mall | src/mallout.js:198-200 | lit lamp bodies, no sprite near |
| Karaso screens, board, banners | src/karaso2.js:155, 192, 196 | framed boxes, cloth banners |
| Hadassim creepers and leaves | src/hadassim.js:71-87 | folded 3D leaves |
| shop signs, blade signs, house numbers | src/eyshops.js, src/eystrip.js, src/eyaddr.js | boxes with edge, raised numbers |
| manholes, drain grates | src/eyroads.js | iron covers with relief, set in the road |
| playground equipment, courts | src/evenyehuda.js (playground, court) | rebuilt with the parks job |
| rugs in homes | src/decor.js:113 | pile thickness and fringe |
| bus outside panels, plates, LED signs | src/bus2.js:123-186 | plates and signs as boxes; the body itself is already curved |

## State after v157

Done: flags, school and council signs, crosswalk/STOP/give-way/keep-right signs, mulch beds, mall and cinema letters, poster cases, Karaso board, banner and screens, shop signs of the town and the strip, awnings, planters, house numbers, manholes, drain grates, bus number plates, low planting in Hadassim.
Not done: creepers on the Hadassim walls are still leaf cards; rugs are a flat print on a 1 cm slab; the glow round the mall floodlights is still a light sprite (the lamp under it is modelled); playgrounds and courts come with the parks version; second lines on shop signs stay printed on phones.

## Stays flat on purpose

| what | why |
|---|---|
| road paint, arrows, bay lines, bicycle symbols | paint is flat in real life |
| glass panes | flat in real life; framed and with reflections since v153 |
| puddles | water lies flat; they ripple and reflect |
| leaf clusters of trees | near leaves are cards in clusters; whole trees of modelled leaves are too heavy for phones |
| far trees | pictures from 64 directions (v145), not a single turning card |
| painted sky on the lowest quality | the weakest devices only |
