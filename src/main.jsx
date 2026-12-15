import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

/**
 * React is the deployment shell. The original KRONUS canvas game remains its
 * own runtime so its timing, input, saves, audio, cutscenes and minigames stay
 * intact instead of being reimplemented as a different game.
 */
function App() {
  return (
    <main className="game-host" aria-label="KRONUS">
      <iframe
        className="game-frame"
        src="/game/index.html"
        title="KRONUS — Главы 1–3"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
