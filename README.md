# Twinlight Atelier — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/geeldorus/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/geeldorus/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An entry for the [make.fun best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
(referral: https://make.fun/r/wrkfr1gn).

Every echo hides twice. Two full-bleed painted scenes sit side by side —
no side panels, only narrow HUD strips — and twelve differences ("echoes")
hide between them. Found echoes are ringed and numbered on both panels,
joined by a relation line across the seam and labelled with their kind, so
the mechanic is drawn inside the picture rather than listed beside it.

## The twist

- **Vesper's foreshadow.** The keeper tags the next two differences in the
  scene itself — NEXT, then THEN — so planning is spatial, not textual.
- **Exact PLAN forecast.** Before you commit, the HUD prices every choice:
  hint cost versus echo value, bank-now certainty versus push-on upside and
  the exact carried-echo forfeit a miss would cost.
- **Carry or bank.** Echoes ride in your carried purse at risk; banking
  locks them, pushing multiplies the stakes.
- **WHY-MISSED autopsy.** A wrong click explains the exact cost and names
  the next true echo with its value.

## Content, counted from the tables

- 12 named worlds × 4 seasons × 3 lights = **144 scene forms**
- 32 object families × 12 difference kinds = **384 difference forms**
- 342 campaign echoes, 36 achievements, a codex and a worlds map
- Scenes are seeded and deterministic: far silhouettes, mist, perspective
  ground, market stalls, depth-scaled scattered objects with cast shadows
  and rim light, foreground framing leaves and reeds.

## Play

Open `game/index.html` in a browser. Click a difference on either panel.
Keys: H hint, B bank, P push, N next scene, W worlds, C codex, Esc back.
Progress saves to localStorage. No network, no assets — canvas and
WebAudio only.

Hand in the make.fun way: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
