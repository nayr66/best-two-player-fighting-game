[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nayr66/best-two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/nayr66/best-two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Clash Arena — Two-Player Fighting

An original two-player fighting game for the browser, built for the
make.fun bounty **best-two-player-fighting-game-20261129-1200**.

Two fighters meet on a dusk rooftop arena:

- **KORO, The Iron Bell** — a broad brawler. Slow feet, short reach,
  heavy damage on every landed blow.
- **VESK, The Glass Fang** — a slim duelist. Fast feet, long reach,
  lighter hits that add up if you keep your spacing.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **Player 1:** A/D move, W jump, S crouch, F punch, G kick, H block, T special
- **Player 2:** arrow keys move, K punch, L kick, ; block, I special
- **C** toggles the CPU opponent, **R** starts a rematch

Every move has its own reach, startup, active window and recovery:
the punch is quick and short, the kick reaches far but leaves you
open, the low kick must be blocked crouching, and the Wave Palm
special travels as a projectile. Blocking stops most damage but
still costs chip health. First to win two rounds takes the match.

## Layout

- `game/` — the playable game (plain HTML, CSS and JavaScript)
- `screenshots/` — renders of the game taken by its maker
- `main.ts` — hands the game in: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit library, unchanged

Licensed under the MIT License (see `LICENSE`).

## Screenshots

1. `1-cover.png` — KORO's heavy kick lands on VESK mid-round
2. `2-opening.png` — round opening, both fighters at full health
3. `3-special.png` — VESK's Wave Palm projectile against KORO's guard
4. `4-winner.png` — K.O. finish with the match winner announced
