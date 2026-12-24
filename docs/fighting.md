# Street fighting (v160)

A mix of boxing, kickboxing and self-defence that replaces the old boxing (`ext/box.js`, `__strike`, `__slip`). Written before the code; the numbers are the ones in `src/fight.js`.

## Idea

One attack button is enough. The game picks the move from the situation: how far the opponent is, what you threw before, whether they are blocking, dazed, on the ground, have their back to you, and whether you are running. The same move is never thrown twice in a row. Extra buttons let you choose yourself.

Every strike is a recorded or modelled clip with one **contact moment**. The fighter turns to the opponent, the body steps so that the fist, elbow, knee or foot is on the opponent at that moment, and the last centimetres are corrected by bending the arm or leg to the real place of the head, belly or thigh.

## Controls

| | PC | phone |
|---|---|---|
| hit (chains 2-5 hits) | left mouse | 👊 |
| heavy hit | hold left mouse | hold 👊 |
| kick | V (with W / A,D / S: front, round, back) | 🦵 |
| elbow or knee, close | B | (chosen by 👊 when close) |
| guard | hold right mouse | 🛡️ (stays on until pressed again) |
| parry | guard just before the hit lands (0.22 s) | same |
| dodge: slip, duck, step back | Space while guarding, with a direction | jump while guarding |
| push | right mouse + V | 🛡️ + 🦵 |
| grab and throw | Z | 🤼 |
| finisher | any hit on a dazed opponent | same |
| stomp | any hit on an opponent on the ground | same |

## Moves

Damage on 100 health, balance = how much it shakes the opponent (100 = dazed).

| group | clips | damage | balance | reach | source |
|---|---|---|---|---|---|
| jab | jab1, jab2, jab3 | 6 | 9 | 1.0-1.3 m | CMU 14_02, 143_23 |
| cross | cross1, cross2, cross3 | 10 | 16 | 1.1-1.5 | CMU 13_17, 14_02, 143_23 |
| hook | hookL, hookR, hookL2 | 12 | 22 | 0.8-1.1 | CMU 79_08, 14_02 |
| uppercut | upL, upR, upR2 | 14 | 28 | 0.8-1.1 | CMU 15_13 |
| overhand | over | 17 | 36 | 1.5 | CMU 17_10 |
| body shot | bodyL, bodyR, bodyR2, bodyL2 | 9 | 14 | 0.9-1.1 | CMU 13_17, 14_02 |
| elbow | elbR, elbL | 14 | 30 | 0.6 | hook with a folded arm |
| knee | kneeR, kneeL | 14 | 26 | 0.6 | CMU 86_06 |
| front kick | teep, frontH, frontL, kstep | 12-15 | 24 | 1.2-1.5 | CMU 144_05, 144_09, 135_04 |
| round kick | roundH, roundM, roundL | 13-18 | 24-40 | 1.2 | CMU 135_07 |
| low kick | lowR, lowL | 8 | 14 | 1.1 | CMU 135_07 |
| side kick | side, sideL | 16 | 34 | 1.3 | CMU 135_11, 143_24 |
| back kick | back | 20 | 50 | 1.4 | side kick after a full turn |
| running | flyk (jump kick), over | 20 | 60 | 2-3 | CMU 90_05, 17_10 |
| from behind | sweep, grab | 10 | knocks down | 1.0 | modelled on round kick |
| finisher | flyk, back, upR2 | 40 | knocks out | | |
| ground | stomp | 16 | | 0.6 | CMU 135_02 |
| push, throw | push, throw | 2 / 18 | 20 / down | 0.7 | keyed by hand |

Chains (each press goes on; every step takes one of its clips that fits the distance and was not used in the last three):
1. jab, cross, hook, uppercut, round kick
2. jab, jab, cross, low kick, hook
3. cross, hook, body, uppercut, elbow
4. low kick, cross, hook, side kick
5. jab, body, hook, uppercut, spinning back kick
6. cross, body, cross, round kick
Close (under 0.78 m): elbows, knees, hooks, throw. Far (over 1.6 m): front or side kick; over 2.1 m a jump kick or an overhand while leaping in. Holding the button adds a heavy hit.

## Timing

Contact after 0.13-0.2 s (punches), 0.3-0.4 s (kicks), 0.5 s (turning kick). The next press may cut in 0.08 s after contact, so a chain runs at the speed of a real combination. Walking cuts the way back to the guard. A press during a move waits for up to 0.35 s.

## Being hit

By area, side and strength: head back, head left, head right, head up, belly fold, ribs, thigh buckle; stagger back; push; knockdown forwards, backwards and with the feet swept; dazed (hands down, swaying, 2.4 s); getting up. On top of the clip a spring bends spine, neck and arms along the real direction of the blow, so two hits never look equal. A blow into a raised guard only rocks the arms and does 20 % damage. A parry opens the attacker for a second.

## People fighting back

Some passers-by (about a third of the adults who are not old) put their hands up and fight when you hit them with bare hands; the others run or cower as before. Children cannot be hit. Bare hands knock passers-by out; they come round and leave. Thugs fight with their hands when you are close and unarmed. They circle, at most two attack at once, block (more often after being hit the same way), dodge, get dazed, fall and get up, and run when they have little health left.

## Cheap on phones

Clips are 30 frames a second in one shared table (about 0.25 MB), decoded on first use. No physics engine. People further than 40 m use the pose without the bending corrections.

## Licences

CMU Graphics Lab Motion Capture Database (free for any use). Keyed moves are our own work. Mixamo is **not** used: its terms do not clearly allow handing out the animation files in a public open repository.
