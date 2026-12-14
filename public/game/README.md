# KRONUS game source

`index.html` is based on the supplied `RKRONUS.html` and remains a standalone source file, hosted by the React shell at `/game/index.html`. The requested visual refinements are localized to the lamp falloff (dithered light fades down to the floor) and the room-transfer wire pulse (a moving pixel current follows the selected A/D/W/S wire before the tunnel animation). Chapter/story logic is unchanged.

Chapter guide folders are under `chapters/chapter-1/` and `chapters/chapter-2/`. The original game is a single inline script with shared globals/state across both chapters; it is intentionally kept whole to preserve behavior and avoid introducing migration bugs.
