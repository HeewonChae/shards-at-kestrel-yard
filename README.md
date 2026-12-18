# Shards at Kestrel Yard

A short scene-investigation mystery for the browser. The night before the Harbour Prize judging, Ilse Varga's Heron Vase is found in pieces on the floor of her pottery showroom. Examine the room, collect eleven clues in your notebook, compare them with four statements, then name who broke the vase, with what, and why. One case, about five minutes, playable by touch or with mouse and keyboard, in English or Korean.

영어와 한국어로 즐길 수 있습니다. 첫 화면의 **English / 한국어** 버튼이나 화면 위쪽의 **EN / 한국어** 버튼으로 언제든 바꿀 수 있고, 진행 상황은 그대로 남습니다.

## How to play

- Tap or click things in the room to examine them. Each clue is added to the notebook.
- **Notebook** shows the four statements and every clue found so far. **Hint** points at something you have not examined yet.
- **Accuse** opens once you hold six clues. Pick a person, a tool and a reason. You have three accusations; a wrong one costs one and tells you how many of the three parts were right.
- **Language**: the game starts in Korean when the browser is set to Korean, and in English otherwise. Change it with the **English / 한국어** buttons on the briefing, or with the **EN / 한국어** button in the top bar and at the top of every sheet. The switch is immediate and keeps your clues, tries and whatever sheet is open.
- Keyboard: Tab moves between spots and buttons, Enter or Space examines, `N` notebook, `H` hint, `A` accuse, `L` language, Esc closes a sheet.

On Forkomos, progress is saved to the player's account with the site's save script, so it follows them to another browser or device. Opened anywhere else, progress is kept in the browser's `localStorage`. The chosen language is always kept in the browser's `localStorage`.

## Run it locally

Open `game/index.html` in a browser, or serve the folder:

```
cd game
python3 -m http.server 8000 --bind 127.0.0.1
```

## Files

| Path | What it is |
|---|---|
| `game/` | The game: `index.html` (the scene is inline SVG), `style.css`, `strings.js` (all text, in English and Korean), `game.js`. No build step. The only outside request is the Forkomos save script |
| `media/cover.png` | The cover image, 1280×720 |
| `RECIPE.md` | How the game was made |

## Forkomos

This game is made for [Forkomos](http://heeon-macbookair.tail19d071.ts.net:3100/), a place to publish browser games made with AI tools, play them, and fork them. It was started from the [Forkomos starter template](https://github.com/HeewonChae/forkomos-starter), and the [creator docs](http://heeon-macbookair.tail19d071.ts.net:3100/docs) explain how to publish your own.

Code, text and art are released under the GPL-3.0 license (see `LICENSE`).
