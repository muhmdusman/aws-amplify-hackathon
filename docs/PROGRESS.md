# Progress

## Daily status — 2026-12-29 (session 1)

### DONE
- Phase 0: rules and rubric verified live (`REQUIREMENTS.md`), Amplify Gen 3 limits (`AMPLIFY_NOTES.md`), AWS CLI 2.44.10, `aws-amplify` skill v3 installed and used (`AGENT_TOOLKIT_USAGE.md`), 7 vetted skills reviewed (`SKILLS.md`), Watermelon MCP reached, brand **Nodal** chosen (`DECISIONS.md` D-01).
- Scaffold: Next.js 16.5.3 (`--no-cache-components`), R3F 9.8.2, KaTeX, Zod 4, `aws amplifygen3 local init --type fullstack`.
- `src/sim/`: Euler / semi-implicit / RK4, fixed-step accumulator, orbit, projectile (+ linear drag), secant, disk volumes, pendulum, spring.
- Lesson schema (Zod) + 5 Wave 1 lessons: limits-dt, projectile-motion, derivative-secant, integration-disks, break-it-sandbox. Each: NCP SLO refs with page numbers, 2–4 sources, 3D scene, 2D fallback.
- Lesson Player (6 steps, live equation with draggable symbols, hold-timed challenge, 2-tier hints, misconception check with "show me in the scene", share links).
- Screens: `/`, `/explore`, `/map`, `/search` (+ Ctrl/Cmd+K), `/lesson/[slug]`, `/c/[code]`, `/dashboard`, `/about`; light/dark themes.
- Migrations for votes, share links, progress, packs; RLS test script; CI workflow.

### METRICS
- Vitest: 67/67 pass. Playwright: 47/47 pass (desktop 1440×900 + mobile 390×844, WebGL-off, reduced motion, tampered links, sheet ≤ 35 vh, no three.js on catalog pages).
- `tsc` 0 errors, ESLint 0 problems, `next build` all routes static.
- Lighthouse mobile (local): catalog pages Perf 91–97, A11y 100, BP 100, SEO 100. Lessons Perf 77–86, A11y 100, BP 96, SEO 100.
- Screenshots: 48 in `docs/evidence/screens/`, 0 console errors or failed requests.

### BLOCKED (needs a human)
1. **AWS credentials** for `aws amplifygen3 deploy` (preview). Run `aws login` in an environment with AWS CLI ≥ 2.43, then: `aws amplifygen3 app get --app nodal` (check the name is free) and `aws amplifygen3 deploy`. Creates resources on the free Basic plan only.
2. **Docker or Finch** to run `aws amplifygen3 local run` and `npm run test:rls`, or approval to run `test:rls` against `preview` (creates 2 test users, then deletes them).
3. **Country eligibility**: confirm in the official Rules tab.
4. Spot-check the cited NCP pages (see `CURRICULUM_SOURCES.md`).

### NEXT (in order)
1. Deploy to preview and run `test:rls` once unblocked; then promote lessons that pass everything to `verified`.
2. Optional sign-in UI (Better Auth), localStorage → `user_progress` import, Teacher Pack builder (tables exist; UI says "not switched on yet").
3. Remaining Wave 1: Newton's laws, waves/interference, E&M Lorentz force, atomic structure & bonding, DNA replication.
4. Lesson-page long task (DECISIONS D-12) and FPS measurement under 4× CPU throttle.
5. `src/locales/en.json` extraction script for lesson strings (UI strings already in `ui.en.json`).
6. Submission docs: ARTICLE, VIDEO_SCRIPT, USER_TEST_PLAN, JUDGE_RUBRIC_MAP, SUBMISSION_CHECKLIST.
