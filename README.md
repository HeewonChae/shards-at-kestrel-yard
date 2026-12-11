# Shards at Kestrel Yard

A short scene-investigation mystery for the browser. The night before the Harbour Prize judging, Ilse Varga's Heron Vase is found in pieces on the floor of her pottery showroom. Examine the room, collect eleven clues in your notebook, compare them with four statements, then name who broke the vase, with what, and why. One case, about five minutes, playable by touch or with mouse and keyboard.

## How to play

- Tap or click things in the room to examine them. Each clue is added to the notebook.
- **Notebook** shows the four statements and every clue found so far. **Hint** points at something you have not examined yet.
- **Accuse** opens once you hold six clues. Pick a person, a tool and a reason. You have three accusations; a wrong one costs one and tells you how many of the three parts were right.
- Keyboard: Tab moves between spots and buttons, Enter or Space examines, `N` notebook, `H` hint, `A` accuse, Esc closes a sheet.

Progress is kept in the browser's `localStorage`.

## Run it locally

Open `game/index.html` in a browser, or serve the folder:

```
cd game
python3 -m http.server 8000 --bind 127.0.0.1
```

## Files

| Path | What it is |
|---|---|
| `game/` | The game: `index.html` (the scene is inline SVG), `style.css`, `game.js`. No build step, no outside requests |
| `media/cover.png` | The cover image, 1280×720 |
| `RECIPE.md` | How the game was made |

## Forkomos

This game is made for [Forkomos](http://heeon-macbookair.tail19d071.ts.net:3100/), a place to publish browser games made with AI tools, play them, and fork them. It was started from the [Forkomos starter template](https://github.com/HeewonChae/forkomos-starter), and the [creator docs](http://heeon-macbookair.tail19d071.ts.net:3100/docs) explain how to publish your own.

Code, text and art are released under the MIT License (see `LICENSE`).
