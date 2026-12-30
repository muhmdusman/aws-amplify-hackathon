# Checks on a deployed preview

The ten guided tours were checked on the Amplify Gen 3 preview of [pull request #4](https://github.com/muhmdusman/aws-amplify-hackathon/pull/4) (`https://pr-4-ls3e--nodal.amplify.app`, commit `cb77cfd`, 30 December 2026). This is the step that moves a lesson from *built* to *verified* (`docs/DECISIONS.md` D-26).

| Check | Command | Result |
| --- | --- | --- |
| End-to-end suite, desktop 1440×900 and phone 390×844 | `E2E_BASE_URL=https://pr-4-ls3e--nodal.amplify.app npx playwright test` | 113 passed, 3 skipped (desktop- or phone-only tests), 0 failed |
| Every step of every tour, desktop and phone, three.js | `node scripts/shoot-tours.mjs <preview> <dir> <all ten slugs>` | 206 screenshots, 0 console errors, 0 page errors |
| Every step without WebGL (2D fallback), Newton's first law | `node scripts/shoot-tours.mjs <preview> <dir> newtons-first-law --webgl=0` | 20 screenshots, 0 errors |

The end-to-end suite on the preview also exercised the backend that the advanced experiments use: prediction votes and short share links were created and read through the preview's own backend branch.

**Springs and stretching** (lesson 8) was checked the same way on the same preview at commit `833330e`, after it was added:

| Check | Command | Result |
| --- | --- | --- |
| End-to-end suite, desktop and phone | `E2E_BASE_URL=https://pr-4-ls3e--nodal.amplify.app npx playwright test` | 117 passed, 3 skipped, 0 failed |
| Every step, desktop and phone, three.js: Springs and stretching, plus Mass and weight and Newton's third law, whose springs were redrawn | `node scripts/shoot-tours.mjs <preview> <dir> springs-and-stretching mass-and-weight newtons-third-law` | 60 screenshots, 0 console errors, 0 page errors |
| Every step without WebGL, Springs and stretching | `node scripts/shoot-tours.mjs <preview> <dir> springs-and-stretching --webgl=0` | 22 screenshots, 0 errors |

The contact sheets in this folder show every step from those runs (`<tour>-phone.jpg`, `<tour>-desktop.jpg`, `newtons-first-law-phone-2d.jpg` and `springs-and-stretching-phone-2d.jpg`). The full-size local screenshots are in `docs/evidence/tours/`.

Not covered here: the five advanced experiments stay *built* until `npm run test:rls` has run against a deployed backend, and production was not checked because its URL can't be read from this sandbox (no AWS credentials).
