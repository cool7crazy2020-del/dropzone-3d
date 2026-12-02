# DROPZONE 3D

A browser-based, Fortnite-inspired third-person battle royale prototype built with **Three.js** and **Vite**.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Controls

- **W A S D** — move
- **Mouse** — look / aim
- **Left click** — fire
- **Shift** — sprint
- **Space** — jump
- **R** — reload
- **E** — collect nearby loot
- **Esc** — release mouse pointer

## Current prototype

- Procedurally populated island with trees, rocks, water and small settlements
- Third-person player and follow camera
- Eleven simple enemy bots
- Basic hits, eliminations, health and shield
- Ammo pickups, health pickups and shield pickups
- Closing storm boundary
- Start screen, HUD, minimap and match-end screen

## Notes

This is an early single-player prototype. Bot combat and the storm are game systems, not online multiplayer. Multiplayer, building, animation rigs, sound, proper weapon models and mobile controls are planned for later iterations.

## Deploy

Import this repository into Vercel. The default Vite build command is `npm run build` and the output directory is `dist`.
