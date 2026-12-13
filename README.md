# TIDELEDGER — every card moves the tide

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cm11w/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cm11w/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A bright-harbor roguelike deckbuilder built around one decision: **the order
you play your cards moves the tide, and the tide changes every number.**

- **The TIDE meter (−3…+3)** sits big at the top of every fight. Playing an
  **Attack raises the tide +1**; playing a **Skill lowers it −1**; Powers
  leave it. Some cards shift it further, or slam it to an extreme.
- **High tide (+2 or more):** attacks deal +2 damage — yours *and* the
  enemies'. **Low tide (−2 or less):** your Block cards gain +3 and enemy
  attacks deal −2. **Tidebound** cards gain a bonus at either extreme.
- Card faces and enemy intent numbers update **live** with the tide, showing
  the exact value each card would have after its own tide shift — so you
  sequence Attacks to flood, then cash in, or dive to low water to weather
  a telegraphed broadside.

## What's inside

- **48 cards** (Attack / Skill / Power; common, uncommon, rare; multi-hit,
  AoE, draw, energy, exhaust, heal, gold, tide-shifters, and a + upgrade
  version of every card), starting from a 10-card deck.
- **14 original harbor creatures** — barnacle crabs, robber gulls, lantern
  eels, a pickpocket octopus — including **2 elites** and the boss
  **Admiral Undertow**, who charges a telegraphed broadside and floods the
  harbor (tide set to +3, +2 Might) below half HP. Every enemy shows a numeric
  intent before it acts.
- **15-floor branching map**: battles, elites (relic reward), events, rest
  docks (heal or upgrade), and shops (buy cards/potions, remove a card),
  ending at the boss. Win and lose screens report full run statistics.
- **12 relics, 6 potions, 6 events**, status effects (Exposed, Soggy,
  Saltrot, Might), seeded runs, hover-lift cards, floating damage numbers,
  hit-shake, turn banners, and generated WebAudio sounds with a mute toggle.
- The combat and map screens carry a permanent depth strip
  (**48 cards, 14 creatures, 15 floors, 12 relics, 6 potions**) and the top
  bar labels your relic count (for example `Relics 3/12`), so the size of
  the run is readable at a glance. Fighters render large, with numeric
  intent pills and HP bars that never clip.
- Fully offline static files: original inline-SVG art and CSS, no network
  requests, no libraries.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts`).
Click a glowing map node to advance. In combat you have 3 Energy and draw
5 cards each turn: click a card, then click an enemy if it needs a target
(keys **1–5** select a card, **Enter** ends the turn, **Esc** cancels).
Potions in the top bar are clickable during combat. After a win, pick 1 of
3 reward cards or skip. Reach Floor 15 and sink Admiral Undertow.

## Layout

`game/src/` splits one job per file: `config.js` (tuning), `cards.js` (the
48-card pool), `enemies.js` (14 creatures + encounters), `relics.js`
(relics/potions/events), `map.js`, `run-state.js`, `combat.js` (tide rules),
`art.js` (SVG creatures), `render-cards.js`, `render-map.js`,
`render-combat.js`, `render-screens.js`, `audio.js`, `input.js`,
`shots.js` (screenshot staging) and `main.js` (controller).
`node main.ts` copies `game/` + `screenshots/` to the output directory and
writes `dossier.json` via the vendored make.fun library.
