# Nodal — Build Plan

Deadline: **Jan 15, 2027 11:59 PM PST**. Feature freeze: **Jan 10, 2027** (PKT). Target submit: **Jan 14, 2027**.
Today: Dec 29, 2026 → 16 days left.

Re-read this file, `PROGRESS.md` and `DECISIONS.md` at the start of every session.

## Architecture (one paragraph)

Next.js 16 App Router, statically prerendered on Amplify Gen 3's CDN. Each lesson is a Zod-validated TS object in `content/lessons/`. Physics/maths kernels live in `src/sim/` with no React or three imports and are tested against closed-form answers. A lesson page loads a shared Lesson Player (6-step loop) and lazy-loads one 3D scene with `next/dynamic({ ssr: false })`; a 2D canvas fallback renders the same kernel when WebGL is missing. A zustand store holds lesson parameters; the scene, sliders and the interactive equation all read and write it. The Amplify backend (Postgres + Better Auth + PostgREST) stores anonymous prediction votes, shared challenge presets, and optional signed-in progress and teacher packs, all behind RLS.

## Milestones

### M0 — Phase 0 (done Dec 29)
Requirements, Amplify notes, skills, toolkit log, brand, scaffold, `local init`.

### M1 — Core engine + first 5 flagship lessons (Dec 29 – Dec 31)
1. `src/sim/`: fixed-timestep integrators (Euler, semi-implicit Euler, RK4), projectile (with optional linear drag), orbit/pendulum/spring, secant/tangent, Riemann disks, + Vitest analytical tests.
2. `src/lib/schema/lesson.ts` (Zod) + `content/coverage.json` + `src/locales/en.json`.
3. Lesson Player: stepper (Hook → Predict → Play → Explain → Challenge → Check), control rail / mobile bottom sheet ≤ 35 vh, interactive equation, challenge hold-timer + 2-tier hints, misconception quiz, share.
4. Scenes: L1 Limits via Δt (orbit), L5 Projectile, L2 Derivatives, L3 Integration (disks), L6 Break-it Sandbox.
5. 2D fallback for each of the five.
6. Landing page with live hero (Δt orbit).

### M2 — Backend (Dec 30 – Jan 1; local verification needs Docker)
1. Migrations: `prediction_votes` + `prediction_counts()` RPC, `shared_challenges` + `create_shared_challenge()` RPC, `user_progress`, `challenge_packs`.
2. `src/lib/backend.ts` client with graceful no-backend mode.
3. `scripts/test-rls.ts` (A/B/anon) → `npm run test:rls`.
4. Sign-in UI (optional), progress import from localStorage, Teacher Pack builder.

### M3 — Remaining 5 Wave 1 lessons + screens (Jan 1 – Jan 4)
L7 Waves/interference, L8 E&M Lorentz force, L9 Atomic structure & bonding, L10 DNA replication fork, L4 Newton's laws. Screens: `/explore`, `/map`, `/search` + Cmd/Ctrl+K, `/c/[code]`, `/dashboard`, `/about`. Dark/light themes.

### M4 — Wave 1 Quality Gate (Jan 4 – Jan 6)
Playwright desktop + mobile, WebGL-off, reduced motion, axe, screenshots to `docs/evidence/`, Lighthouse mobile JSON. Fix everything found.

### M5 — Wave 2 via shared engines (Jan 6 – Jan 10, freeze)
Graph/calculus, vector mechanics, wave/optics/thermo, E&M circuits, matter/chemistry, life science engines. Promote lessons to `verified` only after the gate passes.

### M6 — Hardening + submission (Jan 11 – Jan 14)
Student tests, fixes, production deploy (human approval), README/ARTICLE/VIDEO_SCRIPT/JUDGE_RUBRIC_MAP/SUBMISSION_CHECKLIST.

## Human actions needed (blocking cloud steps only)

1. `aws login` (or provide credentials) in an environment that has the CLI ≥ 2.43, then the agent runs `aws amplifygen3 deploy` to `preview`.
2. A machine with Docker for `aws amplifygen3 local run` + `npm run test:rls`, or approval to run the RLS test against the `preview` backend (creates and deletes 2 test users).
3. Confirm country eligibility in the official Rules.
4. Approve each `production` deploy.
5. Record the video and write the personal-story parts of the article.
