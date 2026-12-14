# Original KRONUS game runtime

The game's original imperative canvas engine and game logic are preserved and loaded in the same order as the submitted HTML. It is intentionally not rewritten as React components: React hosts the runtime in an iframe so the canvas loop, input, saves, audio, dialogues, minigames, and stealth levels stay intact. Two targeted presentation fixes make the large KRONUS CRT visible on the initial splash and render transfer current along the selected room wire (A/D/W/S) before room boot.

## Layout

- `index.html` — original game DOM and styling, with script tags pointing to the split source files below.
- `js/core.js` — shared canvas engine, art, audio, rooms, dialogue system, and minigame implementations.
- `js/story-runner.js` — beat sequencing, state snapshots, and save/continue logic.
- `chapters/chapter-1/index.js` — Chapter 1 events and beats.
- `chapters/chapter-2/index.js` — Chapter 2 events and beats.
- `js/boot.js` — original menu and animation-frame startup.

Scripts are classic scripts (not ES modules) on purpose: the submitted game uses shared top-level lexical state across its sections. Do not add `type="module"` or reorder these tags without converting those shared globals deliberately.
