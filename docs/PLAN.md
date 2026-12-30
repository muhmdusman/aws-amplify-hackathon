# Nodal — Build Plan

Deadline: **Jan 15, 2027 11:59 PM PST**. Feature freeze: **Jan 10, 2027**. Target submit: **Jan 14, 2027**.
Updated: Dec 30, 2026 → 16 days left.

Re-read this file, `PROGRESS.md` and `DECISIONS.md` at the start of every session.

## Architecture (one paragraph)

Next.js 16 App Router, every page prerendered and served from Amplify Gen 3's CDN. A guided tour is a Zod-validated TypeScript object in `content/tours/`: steps made of timed sentences (beats), a camera view and a scene cue. Scenes (`src/tours/scenes/`) are pure frame functions built on tested physics kernels (`src/sim/`); a three.js renderer and a 2D canvas renderer draw the same primitives, and the 2D one draws first. The five original lessons (`content/lessons/`, six-step player) are kept as advanced experiments and use the Amplify backend (PostgreSQL, Data API, row level security) for anonymous prediction votes and share links. Progress stays in the browser.

## Milestones

### M0–M2 (done Dec 29)
Phase 0, scaffold, first five lessons, backend migrations, RLS test script, CI.

### M3 — Guided-tour redesign (done Dec 30, merged in PR #3)
Tour engine, two renderers, 10 tours, landing page, `/learn` index, player fixes for the experiments, evidence, docs.

### M4 — Verify on a deployed preview (Dec 31)
Run the end-to-end suite and every-step screenshots against a preview; set tours to `verified` when they pass (D-26). Production check once the owner shares its URL.

### M5 — More tours and student features (Dec 31 – Jan 8)
1. New tours from "Coming next", reusing scenes: springs and stretching, speed–velocity–acceleration graphs, work and energy, waves, gravity and orbits.
2. No-backend features for students and classrooms: read-aloud narration in step with the animation, links to a single step, a presenter mode, offline use after the first visit.
3. Each in its own small pull request with a preview check.

### M6 — Freeze and submission (Jan 10 – Jan 14)
Student tests (`USER_TEST_PLAN.md`), fixes, ARTICLE, VIDEO_SCRIPT, JUDGE_RUBRIC_MAP, SUBMISSION_CHECKLIST, final production deploy with the owner's approval.

## Human actions needed

1. Share the production URL (no AWS credentials in this sandbox to read it).
2. Approve production deploys (merging to `main` deploys production).
3. A machine with Docker, or approval to run `npm run test:rls` against a preview backend (it creates two test users).
4. Record the video and write the personal parts of the article.
