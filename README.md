# Warung Senja — A point & click tale at dusk

[![Warung Senja](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/KembangPasir-dot/warung-senja-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/KembangPasir-dot/warung-senja-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point & click adventure at a small Indonesian coffee stall at dusk. A mysterious traveler arrives asking for coffee that can warm the night. Find the old key, unlock the storage drawer, grind the Kopi Senja blend, boil the water, brew with palm sugar, serve it — then light the three garden lanterns and hear the traveler's story before dawn breaks.

## How to play

- **Click** glowing hotspots to examine and use things. Hover shows what a hotspot is.
- **Inventory** (always visible at the bottom): click an item to select it, then click where it belongs — the old key opens the storage drawer, the cup goes to the traveler.
- **Hint (H)**: highlights the next thing you need to do.
- **Sound (M)**: synthesized Web Audio — kettle whistle, crickets, soft plucks, pouring. No audio files.
- **Keyboard**: `H` hint, `M` sound, `Enter` start.

## The game

- 3 scenes: the stall counter, the back storage (gudang), the lantern garden.
- Full puzzle chain: key → drawer → blend → grind → boil → brew → serve → 3 lanterns → story with choices → dawn ending with stats (time, clicks, hints used).
- Original art drawn in code (SVG) plus two painterly, original character portraits (`game/assets/keeper.jpg`, `game/assets/traveler.jpg`).
- Static files only — serve `game/` with any static server and open `index.html`. No network requests.

## Entry

Built for the make.fun bounty [best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000). `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
