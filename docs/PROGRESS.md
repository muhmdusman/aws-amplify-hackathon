# Progress

Read this file, `PLAN.md` and `DECISIONS.md` at the start of every session.

## Daily status — 2026-12-30 (session 4: languages, the explaining voice, basics and maths)

### DONE
- The owner gave the production URL (https://nodal.amplify.app) and allowed merging to `main`. PR #4 was merged by the owner; production was checked after it (`docs/evidence/production/`).
- [PR #5](https://github.com/muhmdusman/aws-amplify-hackathon/pull/5), merged: **Read aloud explains every card** (the picture, new words, the mix-up, the rule with each symbol lit up, examples, challenges, the recap and the quiz), and **Urdu and Spanish** (D-28): `/ur/...` and `/es/...` pages, a language menu, right-to-left layout, translated scene labels and a matching device voice.
- [PR #6](https://github.com/muhmdusman/aws-amplify-hackathon/pull/6): **Speed, distance and time** (new first lesson and unit "Describing motion") and **Area and volume** (new unit "Maths in real life"), D-29; **all 13 tours in Urdu and Spanish**; numbers and units keep their order in right-to-left text (D-30); taller Urdu headings. Both new tours verified on the PR #6 preview.

### METRICS (PR #6 preview at `0497edc`)
- Vitest 379 passing. Playwright 142 tests: 139 passed, 3 skipped (desktop- or phone-only), locally and against `https://pr-6-3gcl--nodal.amplify.app`.
- `offline-check`: 18 pages saved (about 7.6 MB), all 13 tours opened offline in 3D, 0 problems.
- Screenshots on the preview: 176 (new tours in 3D and 2D, Urdu and Spanish), 0 console errors.
- Amplify adapter manifest: 283 rules after splitting, longest 200 characters.

### NEXT (in order)
1. Merge PR #6, then check production (tours and offline e2e, offline check, screenshots of the new tours).
2. More basics and maths, each with tests, Urdu and Spanish, screenshots and a preview check: velocity and acceleration, distance–time graphs, percentages and discounts, ratio and scale, negative numbers, straight-line graphs, Pythagoras, circles, averages, probability, work and energy, pressure, density, waves.
3. Better 3D models (rounded boxes, wheels, contact shadows, lighting) without raising blocking time.
4. Submission documents (`docs/REQUIREMENTS.md`), then Lighthouse again on tour and Urdu pages.

### BLOCKED
1. `npm run test:rls` (no Docker here), so the experiments stay *built*.
2. No AWS credentials: deployment logs can't be read, and deploys go through merges only.

## Daily status — 2026-12-30 (session 3: after the redesign merge, PR #4)

### DONE
- Branch `feat/platform-next`, [PR #4](https://github.com/muhmdusman/aws-amplify-hackathon/pull/4), preview `https://pr-4-ls3e--nodal.amplify.app`.
- Docs: CONTRIBUTING, SCIENCE_VERIFICATION, decisions D-14 to D-26.
- Fixes: try-step sliders have accessible names; the momentum picture stops at the end of the track.
- Challenges on every "Now you try" step, ticked off from the live readings and saved on the device.
- Read aloud (browser speech, the animation waits for each sentence) and links to a single step (`?step=<id>`).
- The 10 tours were checked on the preview and marked *verified* (D-26, `docs/evidence/preview/`).
- **New tour: Springs and stretching** (lesson 8, Hooke's law): pull and let go, hang a mass, why it stops, twice the pull, stiff and soft, the graph, F = kx, the end of the straight line, uses, try (2 challenges), recap. Verified on the preview at `833330e`.
- 3D springs are drawn as round wire that keeps its thickness when stretched (they looked like a stack of coins in Mass and weight).
- **Offline lessons** (D-27): "Save lessons for offline" on `/learn` stores all 11 tours and the pages around them (about 7 MB) through `public/sw.js`; they open, play in 3D and link to each other with no connection. Unsaved pages show `/offline`. Web app manifest and icons, so Nodal can go on a home screen. If the 3D code can't be downloaded, a lesson keeps its 2D view.

### METRICS (preview at `6f631fc`)
- Vitest 293 passing. Playwright 124 tests: 121 passing, 3 skipped (desktop- or phone-only), locally and against the preview.
- `node scripts/offline-check.mjs https://pr-4-ls3e--nodal.amplify.app`: 16 pages saved in 1.4 s, every tour opened offline in 3D and stepped forward, 0 problems.
- Preview screenshots: springs, mass and weight and third law, 60 shots with 3D and 22 without WebGL, 0 console errors.

### NEXT (in order)
1. Submission documents: ARTICLE (500+ words, with the running cost), VIDEO_SCRIPT (under 3 minutes, says #AWSAmplifyCompetition), USER_TEST_PLAN, JUDGE_RUBRIC_MAP, SUBMISSION_CHECKLIST. Rules and rubric: `docs/REQUIREMENTS.md`.
2. Presenter mode for classrooms (big captions over the scene, clicker keys).
3. More tours from "Coming next": speed and acceleration graphs, work and energy, waves, gravity and orbits.
4. Lighthouse again on tour pages (read aloud, challenges and the service worker were added since the last run).

### BLOCKED (needs the owner)
1. Merging PR #4 deploys production: waiting for the owner's yes.
2. The production URL (no AWS credentials here) and `npm run test:rls` (no Docker), as before.

## Daily status — 2026-12-30 (session 2: the guided-tour redesign)

### DONE
- **Direction changed** (owner, D-14, D-16): explain first, then play; guided physics tours for ages 13 to 18; no syllabus tie-in. Findings, the os-visualized study and the plan are in `REDESIGN.md`.
- **Tour engine** (`src/tours/`): schema, beats with timings, pure scene frames, a three.js renderer and a 2D canvas renderer that draw the same primitives, shared label placement, camera fitting, the player (Back/Next, progress, play/pause, replay, ½× and ¼×, keyboard, law card with tappable symbols, try controls, readouts, quiz, sources and simplifications on the recap).
- **10 tours**, all `built`: What is a force?, Types of force (with a 2D free-body diagram step), Newton's first, second and third laws, Mass and weight, Friction, The simple pendulum (exact period), Momentum and collisions, Circular motion. Every step reread as a first-time student and rewritten where it could confuse.
- **Site**: new landing page (Newton's cradle hero), `/learn` index (units, grade and subject filters, search, start path, "Coming next"), search, progress page and About updated; `/explore` and `/map` redirect to `/learn`; the five original lessons are "06 Advanced experiments" with their player fixed.
- **Merged**: [PR #3](https://github.com/muhmdusman/aws-amplify-hackathon/pull/3) was merged by the owner at 16:07 UTC, which deploys production.

### METRICS (local production build)
- `tsc` 0 errors, ESLint 0 problems, `next build`: every page static.
- Vitest 256 passing. Playwright 110 tests: 108 passing, 2 skipped (desktop- or phone-only), desktop 1440×900 and phone 390×844.
- Against PR #3's preview (commit `1289db3`): 106 of 108 passing; the 2 failures were the recap-sources test, whose code was not deployed yet. GitHub CI passed on every push.
- Screenshots: every tour step, desktop and phone (`docs/evidence/tours/`, 272 shots, 0 console errors); site pages and experiments (`docs/evidence/screens/`, 56 shots, 0 errors).
- Lighthouse mobile, median of 3 (`docs/evidence/lighthouse/`): catalogue pages 93–96, tour pages 87–89, experiments 82–87; accessibility, best practices and SEO 100.

### BLOCKED (needs a human)
1. **Production URL and a production check.** This sandbox has no AWS credentials, so `aws amplifygen3 app get --app nodal` can't print the production URL. Please share it (Amplify console → nodal → production), and the agent will run the end-to-end suite and every-step screenshots against it.
2. **`npm run test:rls`** has never run: no Docker here for `aws amplifygen3 local run`. It can run against a preview backend; it creates two test users that need deleting afterwards with `aws amplifygen3 backend user delete` (needs credentials).

### NEXT (in order)
1. Open the next pull request; check its preview with `E2E_BASE_URL=<preview> npx playwright test` and `node scripts/shoot-tours.mjs <preview> /tmp/shots <slugs…>`. If everything passes with no console errors, set the ten tours to `verified` in `content/tours/*.ts` and `content/coverage.json` (D-26) and update the README.
2. New tours from "Coming next", reusing scenes where possible: springs and stretching, speed–velocity–acceleration graphs, work and energy, waves, gravity and orbits.
3. Student-facing extras that need no backend: read-aloud narration, links to a single step, a presenter mode for classrooms, offline use after the first visit.
4. Submission documents: ARTICLE, VIDEO_SCRIPT, USER_TEST_PLAN, JUDGE_RUBRIC_MAP, SUBMISSION_CHECKLIST.

### How to resume in a new session
```bash
cd /projects/sandbox/aws-amplify-hackathon
export PATH=/projects/sandbox/.tools/bin:$PATH AWS_AMPLIFY_TELEMETRY=0 PLAYWRIGHT_BROWSERS_PATH=/projects/sandbox/.tools/pw
git fetch && git status && git log --oneline -5
npm run typecheck && npx eslint . && npx vitest run && npx next build
# start the server in the same command as the tests (background processes don't persist between calls):
(npx next start -p 3100 > /tmp/server.log 2>&1 &) && npx playwright test --workers=6
```
Never run `pkill -f "next start"` here: it also kills the agent's shell.

## Daily status — 2026-12-29 (session 1)

Phase 0, the first five lessons (now the advanced experiments), the backend migrations, the RLS test script and CI. Details are in git history (PR #1) and `DECISIONS.md` D-01 to D-12. The first production deploy failed on an adapter routing rule and was fixed in PR #2 (D-13).
