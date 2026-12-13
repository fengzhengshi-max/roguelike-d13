# Emberlight Descent — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fengzhengshi-max/roguelike-d13/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fengzhengshi-max/roguelike-d13/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The tower drowned. The clocks rusted. One lantern still burns — yours.

**Emberlight Descent** is a complete, original roguelike deckbuilder that runs
in a desktop browser from static files, with no network requests. You are the
last lantern-keeper climbing a flooded clockwork tower: pick your path up a
branching map of battles, elites, hearths, shops and strange events, draft a
stronger deck after every fight, and face **The Extinguisher** at the top.

## How to play

- **Map** — click a glowing room to enter it. Every path ends at the boss on floor 8.
- **Combat** — you draw 5 cards a turn and spend **energy** (the flames, bottom left)
  to play them. Click a card, or press `1`–`9`. Attack cards ask you to click a target.
- **Intents** — the badge above each enemy is its next move: attack damage, defending,
  buffing, or a hex. Block the big numbers, burn the rest.
- **End turn** with the button, `E`, or `Space`. Burn ticks, enemies act, you redraw.
- **Draft** — after each victory choose 1 of 3 cards (or skip for gold). Elites drop relics.
- **Rest** to heal, temper your lantern, or burn a weak card out of your deck.
- **Shop** for cards, relics and potions. Potions sit in the top bar — click to drink.

Statuses interact: **Burn** ticks every round, **Vulnerable** takes +50% damage,
**Weak** deals −25%, **Strength** adds to every hit, and multi-hit cards multiply it.
Powers like *Everflame* and *Second Dawn* bend every following turn. Eight relics,
three potions, twenty cards, nine enemies — no two runs draft the same deck.

## Run it

Serve the `game/` folder with any static file server and open it in a desktop
browser, for example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Everything is self-contained: inline SVG art, no images, no fonts, no CDN,
no network. Keyboard and mouse both work.

## Layout

- `game/index.html` — page skeleton (title, map, combat, overlay)
- `game/style.css` — the indigo-and-amber look, fanned hand, intent badges
- `game/src/cards.js` — card pool, relics, potions, reward rolls
- `game/src/enemies.js` — enemy roster, move patterns, intent wording
- `game/src/map.js` — branching tower generation
- `game/src/combat.js` — turn engine: energy, piles, statuses, enemy phase
- `game/src/art.js` — every illustration as inline SVG
- `game/src/render.js` — DOM rendering for each screen
- `game/src/main.js` — game flow: rooms, rewards, shop, events, endings
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes `dossier.json`
- `screenshots/` — real renders of the game (combat, map, reward draft, boss)

<sub>Entered on [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=cgq1ed20)</sub>
