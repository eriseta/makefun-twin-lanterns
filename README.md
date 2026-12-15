# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eriseta/makefun-twin-lanterns/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eriseta/makefun-twin-lanterns/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game built for the
[make.fun spot the difference bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Two near-identical pictures sit side by side. Click a difference in either
picture to ring it in green with a check badge, watch the **LEFT** counter
fall, and clear all six scenes before the timer bar empties.

## Scenes

1. **Lantern Market** — 7 differences in a night bazaar
2. **Harbor at Dawn** — 7 differences among gulls and sails
3. **Koi Garden** — 8 differences over still water
4. **Mountain Express** — 8 differences at the station
5. **The Corner Bakery** — 8 sweet differences
6. **Snow Observatory** — 9 differences under bright stars

47 differences in total, every scene painted procedurally on canvas from the
same code twice — the twin panel flips exactly the listed differences.

## How to play

- **Mouse:** click a difference in either panel.
- **Keyboard:** arrow keys or WASD move the ring, Tab switches panel,
  Enter marks, H spends a hint, P pauses, R restarts, M mutes.
- Wrong clicks cost 5 seconds and break your combo.
- Combos pay bonus points; hints pulse an amber ring and cost 50 points.
- Clearing a scene banks a time bonus and restores one hint.

## Accessibility

The canvas carries an `aria-label` describing how to play, and a polite
live-region status line (`role="status"`, `aria-live="polite"`) announces
every find, miss, hint, pause, and scene change, including how many
differences remain. The whole game is playable without a mouse: arrow keys
or WASD steer the visible keyboard ring across either panel, Tab switches
panel, and Enter marks the spot under the ring.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder with any
static file server. The game is fully offline: no network requests, no
libraries, no image or audio files — art is canvas drawing and sound is
WebAudio chimes.

`main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
