# KRONUS — Vercel / React host

The React app hosts the supplied original KRONUS game at `/game/index.html` in a full-screen iframe. `public/game/index.html` is an exact copy of the latest supplied `RKRONUS.html`; the game logic and presentation are not reimplemented or rewritten. This keeps the original Canvas loop, saves, audio, dialogues, minigames, stealth sections, and chapter flow intact while letting Vite/Vercel serve it from the repository.

## Project structure

```text
src/
  main.jsx                 React entry point / full-screen game host
  styles.css               Host styles
public/game/
  index.html               Exact supplied RKRONUS.html
  chapters/
    chapter-1/README.md    Chapter 1 source guide
    chapter-2/README.md    Chapter 2 source guide
```

The game source intentionally remains one HTML file: its two chapters share top-level runtime state and browser globals. It is served as-is rather than split into separate scripts.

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

Vercel builds with `npm run build` and publishes `dist/`. Files in `public/` are copied to production output. No server-side API or environment variables are required; Fish Audio remains optional and configured in the game's local settings.
