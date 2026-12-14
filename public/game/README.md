# Original KRONUS game runtime

The game's original imperative canvas engine is kept intact and loaded in the same order as the submitted HTML. It is intentionally not rewritten as React components: React hosts the runtime in an iframe so the canvas loop, keyboard/mouse input, local saves, audio, dialogues, chapter beats, minigames, and stealth levels keep their original behavior.

## Layout

- `index.html` — original game DOM and styling, with script tags pointing to the split source files below.
- `js/core.js` — shared canvas engine, art, audio, rooms, dialogue system, and minigame implementations.
- `js/story-runner.js` — beat sequencing, state snapshots, and save/continue logic.
- `chapters/chapter-1/index.js` — Chapter 1 events and beats.
- `chapters/chapter-2/index.js` — Chapter 2 events and beats.
- `js/boot.js` — original menu and animation-frame startup.

Scripts are classic scripts (not ES modules) on purpose: the submitted game uses shared top-level lexical state across its sections. Do not add `type="module"` or reorder these tags without converting those shared globals deliberately.
