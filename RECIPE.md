## Tools

Claude Code with Claude Fable 5.2 wrote the story, the code and the SVG art; headless Chrome driven by Playwright was used to play-test it and to render the cover.

## Concept

A one-room detective game you can finish in about five minutes. A potter's prize vase lies smashed on the showroom floor the night before it was to be judged. You tap things in the room, each one becomes a clue in a notebook, and when the pieces fit you name who did it, with what, and why.

The feeling it goes for is a quiet "oh, of course". Nothing is hidden behind a puzzle lock or a timer. All eleven clues are in plain sight in one picture, and the game is in reading them against four short statements. A broken vase instead of a body keeps it light enough for anyone. It can be played in English or Korean, and the language can be changed at any point without losing the case.

## Ideas

The case was written backwards from one image: a freshly washed floor that keeps every footprint and has none near the plinth. That fact forces the method (something long), the method points at a place (the hatch), the place and a smear of blue glaze point at a person, and a letter gives the reason. Each of the three answers has its own evidence, so none of them has to be guessed from the other two.

Every wrong option has a clue that rules it out, and the suspicious-looking things are dead ends you can prove dead: a visitor's glove lies under the unbroken floor film, the insurance was not yet in force, the obvious mallet has a cobweb on it, and the ominous note to the apprentice turns out to be good news. The culprit's own statement is literally true, which is the last small click.

Dropped along the way:

- A murder. It added weight the five-minute format could not carry.
- Questioning suspects in dialogue trees. Four fixed statements in the notebook do the same job with much less text to tap through.
- Hidden-object hunting with tiny targets. On a phone it becomes a test of fingers, so every spot is a large, distinct object and a free Hint button points at one you have missed.
- A word-for-word Korean translation. The Korean text was written as its own detective prose in one formal register, then checked clue by clue that every fact a deduction needs (the times, the colours, who uses what) says exactly the same thing. Initials do not survive Hangul, so where the English leaves "W.O." and "T. Reyk" for the player to match, the Korean writes the full names.
- Telling the player which part of a wrong accusation was wrong. Only the number of correct parts is given, so three tries cannot be used to brute-force 64 combinations.

What could come next: a second case in the same room at another time of day, clues that only appear after another clue has been read, and a way to pin two clues together in the notebook to draw a conclusion.

## Game flow

The game opens on a short briefing: where you are, what was broken, who was around, and that you may accuse three times. The briefing also offers the two languages; the game has already picked Korean for a Korean browser and English for any other. Then the room is yours. Tapping an object shows what you notice about it under the scene (beside it on a wide screen) and adds it to the notebook; a green tick marks what you have examined.

The notebook holds the four statements and every clue found so far. Accusing unlocks after six of the eleven clues. On the accusation sheet you choose one of four people, four tools and four reasons. A wrong accusation costs one of three stars and says how many of the three parts fit the evidence. It does not get harder over time; the pressure is the shrinking number of tries.

A correct accusation closes the case with a rank for the stars you kept and a walk through how the clues fit, including why each red herring leads nowhere. Three wrong ones and the case goes cold without revealing the answer, so you can reopen it and try again. A small EN / 한국어 button in the top bar and on every sheet changes the language on the spot, with the same clues, tries and open sheet. On Forkomos, progress is saved to the player's account and picks up where it left off on any device; elsewhere it stays in the browser. The language choice stays in the browser.

## Implementation tips

- **The case is data, in two files.** `CLUES`, `SUSPECTS`, `WEAPONS`, `MOTIVES` and `ANSWER` at the top of `game/game.js` hold ids, tap areas and the solution. Every word is in `game/strings.js`, one block per language with the same keys: interface text, clues, statements, options and the `solution` walkthrough. To write a new case, change both and redraw the scene. Check fairness the way this one was checked: for each of the three answers, list the clues that prove it, and for each wrong option, the clue that kills it. Do that again in every language.
- **Adding a language is one block.** Add its code to `order` in `strings.js` and copy the `en` block under that code. Sentences with a number in them are small functions, so each language keeps its own word order and plurals. `KESTREL_TEXT_CHECK()` lists every key that is missing, extra or empty compared with English; the game runs it at start and logs an error, because there is deliberately no fallback to English that could hide a gap. Names that repeat go in a small glossary (`K` for Korean) so one spelling is used everywhere. The switch buttons are built from `order` and step to the next language.
- **Switching redraws, it does not restart.** The game remembers what is on screen as data (which clue the text panel shows, which sheet is open, how many parts of the last accusation were right) instead of as finished sentences, so `setLang()` can draw the same screen again in the other language and keep the scroll position and the picked options.
- **Korean layout.** `:lang(ko)` sets `word-break: keep-all` with `overflow-wrap: anywhere`, so lines break between words and a long word still cannot widen a box. The font stacks only name system fonts; Korean headings use the same sans face as the text, because the Latin serif has no Hangul and would fall back unevenly. Korean runs longer than English, so on a small phone a long clue scrolls inside the text panel: the panel shows a shadow at the edge that has more text, and the "added to the notebook" line sits above the clue text where it is always in view.
- **The scene is one inline SVG with an 800×800 viewBox.** Art is plain shapes in `index.html`; tap areas are not in the markup but are built by `buildSpots()` from each clue's `x, y, w, h`. Keep every tap area at least 94 units on each side (44 px when the scene is 375 px wide) and do not let two overlap. A square scene was chosen on purpose: it fills the width of an upright phone with room for text below, and fills the height of a wide window with room for text beside it.
- **Filling the window is CSS only.** `#app` is `position: fixed; inset: 0`. Upright, it is a column: bar, scene (`flex: 0 1 100vw`, so it shrinks before the text does), text panel. When the window is wider than tall (`min-aspect-ratio: 1/1`) it becomes a grid with the scene on the left. The SVG letterboxes itself, so there is no resize code to break.
- **SVG groups as buttons.** Each tap area is a `<g tabindex="0" role="button">` with a click handler and an Enter/Space handler. The hint ring animates with `transform-box: fill-box`, otherwise it scales around the SVG's corner instead of its own centre.
- **One sheet for everything.** The briefing, notebook, accusation and both endings share one overlay; `openSheet(kind)` rebuilds its body. All text goes in with `textContent`, never `innerHTML`.
- **Saving.** The save is `{ v, found, left, phase }`: found clues, tries left and the phase, all as ids, so a save works in any language. `index.html` loads the Forkomos save script with a plain tag before the game's scripts; on the site it keeps the save on the player's account, and anywhere else it uses `localStorage`. The game waits for `forkomos.load()` behind an "Opening the case file" sheet with no timeout, because starting over while it waits would replace the save, and calls `forkomos.save()` when the investigation begins, a clue is found, an accusation is made or the case restarts. A save that is not kept only logs a warning. If the script does not load, the game keeps its own `localStorage` save under `SAVE_KEY`, wrapped in `try/catch` so it still plays where storage is blocked. `readSave()` checks every field because players can edit their saves. A new deploy keeps players' saves, so if you change the clue list or the fields, raise `SAVE_VERSION` and teach `readSave()` to read the older shape. The language has its own `localStorage` key and survives "Play again".
- **No favicon request.** The page declares an inline `data:` icon so the browser does not ask the server for a `favicon.ico` that is not there.
