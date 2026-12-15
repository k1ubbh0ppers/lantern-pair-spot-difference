# Lantern Pair — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/k1ubbh0ppers/lantern-pair-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/k1ubbh0ppers/lantern-pair-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two near-identical painted pictures, one secret list of changes. Find them
all before the lanterns dim.

Built for the [make.fun](https://make.fun) bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

## Play

Open `game/index.html` through any static file server. No build step, no
network: every scene is drawn procedurally on canvas and every sound is
synthesized with WebAudio.

- **8 scenes** — Lantern Night Market, Harbor at Sunset, Tea Mountain Dawn,
  Snow Village Eve, Desert Oasis, Rainforest Temple, Cherry Blossom Town,
  Coral Bay. Each is generated from a seed, so every hunt hides a fresh set.
- **4 difficulties** — Easy 5, Normal 8, Hard 12, Expert 15 differences:
  recolors, vanishings, newcomers, growth, shrinkage, flipped props,
  rewritten signboards and pattern swaps.
- **Combo scoring** — chained finds multiply; a wrong click breaks the
  chain and burns 5 seconds. Time left at the end banks as bonus.
- **Hints** — a lantern glow rings one hiding change, a few times per scene.
- **Atlas & achievements** — star ratings per scene and eight badges,
  saved locally.
- **Keyboard play** — arrows move the crosshair, Space guesses, H hints,
  P pauses. Mouse clicks work on either picture; finds ring both at once.

## Layout

- `game/index.html` — page shell and HUD
- `game/css/style.css` — chrome and layout
- `game/js/themes.js` — the eight scenes, difficulties, achievements
- `game/js/scene.js` — seeded scene building and backdrop painting
- `game/js/props.js` — every drawable prop
- `game/js/audio.js` — synthesized chimes and ambience
- `game/js/game.js` — flow, scoring, input, atlas
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed.
