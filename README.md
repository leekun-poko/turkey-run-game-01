# Gobble & Run — The Great Gravy Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/leekun-poko/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/leekun-poko/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game for make.fun's `turkey-run-game-01` bounty.
You are the turkey, dinner is at six, and the farmer, the cook, the ovens
and the carving knives all have plans for you. Yours are better.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

No build step and no network: `game/` is plain static files.

## The game

A stealth-chase escape across **three stages**, each a different place
with its own painted canvas art:

1. **Miller Farmyard** at dawn — fences, a red barn, hay bales to hide in.
2. **The Harvest Kitchen** — checkered tiles, ovens that flare on a cycle,
   and the Cook, who telegraphs and throws carving knives.
3. **Dawn Forest Edge** — pines, ferns to vanish into, and a faster chase
   to the freedom gate.

- **Farmer AI** that patrols, chases on sight, searches your last known
  spot, and falls for feather decoys.
- **Choices every run**: hide and wait, dash past, drop a decoy, or take
  the long way round for more corn.
- **HUD**: score, hearts, corn count, gate distance and lock state, an
  alert meter, and dash / decoy readiness.
- **Ends both ways**: a caught screen (under the cloche) and an escaped
  screen in the forest, each with score, time and restart.
- Synthesized sound effects (gobbles, alarms, pickups, a win jingle) made
  with WebAudio — no audio files.

## Controls

- **WASD / arrow keys** — move
- **Shift** — dash
- **Space / E** — drop a feather decoy
- **M** — mute
- **Enter / click** — start, **R** — restart

## Layout

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `game/src/config.js` — tuning, `world.js` — the three stages,
  `farmer.js` — the farmer and cook AI plus oven timing, `render.js` —
  all canvas art, `input.js`, `audio.js`, `random.js`, `shots.js` —
  staged scenes for the screenshots, `main.js` — game state and loop.
- `screenshots/` — four real renders: title, farmyard chase, kitchen
  chase, and the escaped ending.

## License

MIT (see `LICENSE`).

---

<sub>Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
