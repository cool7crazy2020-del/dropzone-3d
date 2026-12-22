# DROPZONE: WILDS

A browser-based 3D open-world exploration and building adventure, powered by Three.js + Vite.

## Run
```bash
npm install
npm run dev
```

## Controls
- WASD — move, mouse — look, Shift — sprint, Space — jump
- E — interact / gather / talk
- B — toggle build mode, 1–4 — choose build piece, click — place
- Q — deploy / stow glider, M — atlas, Esc — pause

## World systems
- Procedural island terrain, forests, rivers, cliffs, caves and points of interest
- Day/night cycle, dynamic weather and ambient world effects
- Third-person movement, sprinting, jumping and gliding
- Resource gathering, inventory, collectible discoveries and persistent progress
- Quest journal, NPC encounters, hidden relics and exploration rewards
- Freeform building: beacons, walls, platforms and cabins
- World atlas with discovered landmarks and player location
- Autosave in browser storage; reset option in pause menu

This is a single-player browser adventure. Multiplayer and cloud saves are not included.

## Deploy
Vite build output is `dist`. The GitHub Pages workflow deploys the built site automatically on pushes to `main`.
