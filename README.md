# Sunset Sprocket Grand Prix 🏎️🌇

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/viseweb3/kartracer-makefun-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/viseweb3/kartracer-makefun-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

An original pseudo-3D kart racer that runs offline in a desktop browser from static
files — no build step, no libraries, no network requests. Every kart, palm tree,
grandstand and sunset is drawn with canvas shapes at runtime, and every sound is
synthesized with WebAudio.

![Starting grid](screenshots/1-grid.jpg)
![Mid-race](screenshots/2-race.jpg)
![Drifting](screenshots/3-drift.jpg)
![Winning finish](screenshots/4-finish.jpg)

## How to play

Open `game/index.html` in Chrome, or serve it locally:

```sh
node serve.ts        # then open http://localhost:8080
```

Pick one of 8 drivers, choose a track and a mode, and hit **START RACE**.

| Input | Action |
|---|---|
| ↑ / W | Accelerate |
| ↓ / S | Brake / reverse |
| ← → / A D | Steer |
| Shift + steer | Drift — hold it to charge a mini-turbo boost |
| Space / E / click | Use item |
| P / Esc | Pause |
| M | Mute |

## Features

- **8-kart Grand Prix** over 3 laps from the back of the grid, plus a solo **Time Trial**
  with best-lap tracking.
- **Two golden-hour tracks**: *Sunset Coast* (palms, sea, grandstands) and
  *Pinewood Circuit* (pines, rocks, twilight climb), each with hills, curves and
  its own palette.
- **Item boxes** with a roulette: 🌶 Turbo Pepper boost, 🫧 Bubble Shield,
  🧼 Soap Slick dropped behind you, ⭐ Star Magnet invincible boost. Trailing
  racers draw stronger items; AI rivals pick up and use items too.
- **Drifting** with spark particles and a charge bar — release for a boost.
- AI opponents that follow the racing line, overtake, dodge soap, spin out when
  hit, and rubber-band gently so the pack stays honest.
- Checkpoint-validated laps (no shortcut lap-skipping), live position 1st–8th,
  standings list, lap counter, race timer, best lap, speedometer, minimap with
  kart dots, wrong-way warning, countdown lights and a results screen with podium.
- Off-road slowdown and rumble, trackside collisions, kart-vs-kart bumps,
  screen shake, exhaust flames, confetti, and synthesized engine hum, item
  jingles, countdown beeps, fanfare and a background music loop.
- Deterministic screenshot scenes: `?shot=grid|race|drift|finish&seed=1`.

## Project layout

- `game/` — the playable game (`index.html` + ES modules in `game/src/`:
  `main.js` simulation/renderer/HUD, `art.js` procedural artwork, `audio.js` synth sound)
- `main.ts` — Node 22 entry that copies `game/` + `screenshots/` to `/output` and
  writes the judge dossier via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game (1280×800)
- `shots.json` — the screenshot scenes used to produce them

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier locally
```

## License

MIT — see [LICENSE](LICENSE).
