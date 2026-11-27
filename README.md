[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Hadivans/mf-turkey-run-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Hadivans/mf-turkey-run-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

Entry for the [make.fun](https://make.fun/c/turkey-run-game-01) competition
**"Make the best turkey escape game"** (turkey-run-game-01).

## The game

**Gobble Dash — The Great Turkey Escape.** Thanksgiving is coming and one
turkey refuses to be dinner. Sprint across an autumn farm at sunset while the
farmer chases you from behind: jump the hay bales, fences and glowing ovens,
slide under the flying carving knives, gobble corn for points, grab golden
feathers for a shield — and run 1500 metres to reach the Wild Woods.

- **Title screen** with the turkey, the farm at sunset and the rules
- **A run in play** with a HUD of score, distance, corn and lives, plus a
  flashing warning when the farmer gets close
- **End screens** for both fates: **ESCAPED!** (you made it to the Wild
  Woods) and **CAUGHT!** (Thanksgiving dinner it is...), with a restart
- Synthesised WebAudio sounds (gobbles, jumps, pickups, crashes) — no audio
  files, no network requests, everything is drawn and played in code

## How to play

| Key / input | Action |
| --- | --- |
| `Space` / `↑` / click | Jump |
| `↓` | Slide (duck under the knives) |
| `R` | Run again after an end screen |
| `P` | Pause |
| `M` | Mute |

Three stumbles and the farmer catches you. Reach 1500 m to escape.

## Play it

The game is plain static files under `game/` — no build step, no network.
Serve the folder with any static server and open it in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshots are real renders of the game's own code (`shots.json` lists the
`?shot=` queries that pose them: title, mid-run, escaped, caught).

## Files

- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` (Node 22+, standard library only)
- `game/` — the playable game (`index.html` + ES modules under `src/`)
- `screenshots/` — 4 JPEG renders of the game
- `vendor/makefun-game.ts` — the make.fun library, copied from the kit
  unchanged

## License

MIT — see [LICENSE](LICENSE).
