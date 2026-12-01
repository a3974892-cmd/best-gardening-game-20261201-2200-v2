# best-gardening-game-20261201-2200-v2

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/a3974892-cmd/best-gardening-game-20261201-2200-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/a3974892-cmd/best-gardening-game-20261201-2200-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunnybrook Garden** — a complete gardening game in plain static files. Plant five crops on twelve beds, water them with the can, and harvest for coins across a 32-day year of four seasons. Crops pay off on different schedules and grow twice as fast in their favourite season, so the calendar is a real planting choice. Rain waters the beds for free; two dry days wither a crop.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 in a desktop browser
```

No build step, no network requests: `game/index.html` and its ES modules only.

## How to play

- **1** hand (harvest ripe crops / clear withered ones), **2** watering can, **3–7** seeds
- Click a bed to plant, water, or harvest. Click the stone well (or press **R**) to refill the can.
- **Space** ends the day: watered crops grow overnight. **M** mutes the sounds.
- Lettuce is ready tomorrow; pumpkin takes four days but pays $18. Tomatoes and sunflowers love Summer, pumpkins love Autumn.

## Layout

- `game/src/config.js` — constants: plots, seasons, prices
- `game/src/crops.js` — the five crops and their schedules
- `game/src/state.js` — game state and rules (plant / water / harvest / end day)
- `game/src/render.js` — canvas drawing: beds, crops at every stage, well, weather
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — tiny WebAudio sounds, no files
- `game/src/shots.js` — `?shot=` scenes for the screenshots
- `game/src/main.js` — boot, frame loop, HUD
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=7yd20ms9&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
