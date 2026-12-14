# KRONUS — Vercel / React host

The React app hosts the supplied KRONUS game at `/game/index.html` in a full-screen iframe. The source remains a single standalone HTML runtime; chapter/story logic is preserved. Recent localized visual changes extend the lamp's dithered falloff to the floor and draw an animated current along the selected wire before the transfer tunnel.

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
