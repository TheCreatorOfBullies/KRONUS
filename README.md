# KRONUS — Vercel / React host

The React app is a deployment shell for the original KRONUS game. The gameplay code has been preserved as a classic-script canvas runtime under `public/game/`; it is not a replacement game or a reimplementation. React loads that runtime at `/game/index.html` in a full-screen iframe, preserving the original canvas loop, dialogue, audio, persistence, chapter beats, minigames, and stealth sections.

## Project structure

```text
src/
  main.jsx                 React entry point
  styles.css               Full-screen host styles
public/game/
  index.html               Original game document
  js/
    core.js                Shared engine / art / audio / minigames / rooms
    story-runner.js        Beat runner and save system
    boot.js                Menu and animation loop startup
  chapters/
    chapter-1/index.js     Chapter 1 events and beats
    chapter-2/index.js     Chapter 2 events and beats
```

The original was split at its existing section boundaries. Its scripts must remain ordered as referenced by `public/game/index.html` and must stay classic scripts, because the engine shares top-level state across sections.

## Local run

```bash
npm install
npm run dev
```

## Production build / Vercel

```bash
npm run build
npm run preview
```

Vercel uses `npm run build` and publishes `dist/`. The original game files in `public/game/` are copied into the production output unchanged. Import this branch/repository as a Vite project; no server-side API or environment variables are required for the game to run. Fish Audio remains an optional client-side feature configured in the in-game settings.
