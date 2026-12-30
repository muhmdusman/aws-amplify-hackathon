# Guided tour walk-through screenshots

Every step of all 13 guided tours, on a desktop (1440 × 900) and a phone (390 × 844). Most were taken from a local production build (`next build && next start`) on 30 December 2026: commit `f767728`, with Types of force retaken after its free-body diagram step was added. Springs and stretching, Mass and weight and Newton's third law were taken on the deployed preview of pull request #4 (commit `833330e`), after the 3D springs were redrawn with round wire. Speed, distance and time and Area and volume were taken on the deployed preview of pull request #6 (commit `0497edc`), in 3D and with the 2D fallback.

| Set | Files | What it shows |
| --- | --- | --- |
| `<tour>/NN-<step>-desktop.jpg` | 114 | Every step, desktop, light theme, three.js renderer |
| `<tour>/NN-<step>-mobile.jpg` | 114 | Every step, phone, light theme, three.js renderer |
| `newtons-first-law/*-2d.jpg`, `simple-pendulum/*-2d.jpg` | 44 | The 2D canvas fallback (`?webgl=0`), desktop and phone |
| `newtons-second-law/*-dark.jpg` | 22 | Dark theme, desktop and phone |
| `_sheets/*.jpg` | 25 | Contact sheets of the sets above, one per tour and viewport |

How they were made: `node scripts/shoot-tours.mjs http://localhost:3100 docs/evidence/tours <slugs…> [--webgl=0] [--theme=dark]`. The script opens each tour, waits for smooth frames, waits about 2 seconds into each step, takes the shot and clicks **Next**. It also records console errors and page errors: there were **0** across all 294 shots.

Limits of this evidence:

- Headless Chromium draws WebGL in software (SwiftShader), so these shots say nothing about frame rate on a real phone. `scripts/measure-fps.mjs` prints frames per second per step; its numbers are from the same software renderer.
- Each shot shows one moment of an animation. Timing varies a little between runs, so arrows and readings can differ from shot to shot.
- The tours were checked on a local build. Checks on the deployed preview are recorded in `docs/PROGRESS.md`.
