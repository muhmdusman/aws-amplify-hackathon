# Checks on production

Production is https://nodal.amplify.app. It was checked on 30 December 2026, right after [pull request #4](https://github.com/muhmdusman/aws-amplify-hackathon/pull/4) was merged (merge commit `19851b4`).

| Check | Command | Result |
| --- | --- | --- |
| Guided tours and offline lessons, desktop 1440×900 and phone 390×844 | `E2E_BASE_URL=https://nodal.amplify.app npx playwright test e2e/tours.spec.ts e2e/offline.spec.ts` | 76 passed, 2 skipped (desktop- or phone-only), 0 failed |
| Save lessons for offline, then open every tour with no connection | `node scripts/offline-check.mjs https://nodal.amplify.app` | 16 pages saved in 0.9 s (about 6.7 MB); all 11 tours opened offline, drew in 3D and stepped forward; 0 problems |
| Every step of every tour, desktop and phone, three.js | `node scripts/shoot-tours.mjs https://nodal.amplify.app <dir> <all 11 slugs>` | 228 screenshots, 0 console errors, 0 page errors |

The contact sheets in this folder show every step from that run (`<tour>-desktop.jpg`, `<tour>-phone.jpg`).

Not run on production: `e2e/lessons.spec.ts`, the advanced experiments' tests. They cast prediction votes and create share links through the backend, and on production those test votes would be counted in the results students see. They passed on the pull request's preview, which has its own backend branch.
