# Harvest Hollow

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dikadion55-cmd/harvest-hollow-gardening/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dikadion55-cmd/harvest-hollow-gardening/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A quiet garden of seasons — an original 2D gardening game built for the
[make.fun best-gardening-game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

Plant seeds in twelve beds, water them with your watering can, and harvest
before the season turns. Four original crops pay off on different schedules —
fast Ember Radish, steady Sun Tomato, sweet Star Berry, grand Moon Pumpkin —
and each season doubles the price of one of them, so the best plant changes
with the calendar. Soil moisture carries between days: a thirsty bed does
not grow overnight. Earn 400 coins before the 28-day year ends to become
Master Gardener of the Hollow.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — the game loads nothing over the network.

```sh
cd game && python3 -m http.server 8213
# open http://localhost:8213/
```

- **Mouse:** click a bed with the tool in hand; click the toolbelt, the seed
  pouch rows, Sell all, or End Day.
- **Keyboard:** `1–4` pick a seed · `W` watering can · `H` harvest hand ·
  `B` buy the selected seed · `S` sell the harvest · `Space` end the day.

## Layout

- `game/index.html` + `game/styles.css` — the page and its chrome
- `game/src/main.js` — bootstrap and frame loop
- `game/src/state.js` — game state and the end-of-day step
- `game/src/crops.js` — the four crops and their growth stages
- `game/src/seasons.js` — the season calendar and season bonuses
- `game/src/plots.js` — beds, soil moisture and overnight growth
- `game/src/inventory.js` — seed pouch, harvest basket, shop and market
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/layout.js` — every rectangle the renderer and input share
- `game/src/demo.js` — deterministic setups behind `?shot=…` for screenshots
- `game/src/audio.js` — tiny synthesized sounds (WebAudio, no files)

Screenshots in `screenshots/` are real renders of the game in headless
Chromium (`?shot=cover`, `plant`, `harvest`, `dayend`); the first by name is
the cover.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored make.fun
library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
