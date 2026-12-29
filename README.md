# Nodal

**Don't memorize it. See it, break it, predict it.**

Free 3D experiments for Grades 8–12 maths and science, built for students in Pakistan's National Curriculum and open to anyone. In every lesson the equation is the controller: drag a symbol inside the formula and the experiment changes in front of you. No sign-up, no ads, no trackers.

Built for the AWS **Amplify Your Ideas** competition, category `#social-good`.

![Limits lesson: the broken Euler orbit spirals away from the exact circle](docs/evidence/screens/lesson_limits-dt-desktop-dark.png)

> **Status (Dec 29, 2026):** 5 of the 10 Wave 1 lessons are playable and pass the automated checks below. Nothing is marked `verified` yet, and the app is not yet deployed to Amplify (it needs AWS credentials; see [docs/PROGRESS.md](docs/PROGRESS.md)). This README only claims what exists.

## The problem

Most Grade 8–12 students in Pakistan's public schools learn force diagrams, waves and derivatives as text to memorize for a board exam, often in schools without a working lab. A formula on paper can't be poked, so misconceptions survive ("at the top of its arc the ball stops", "more slices means more volume").

## What a lesson looks like

Every lesson runs the same six steps:

1. **Hook**: a real mystery or an already broken simulation.
2. **Predict**: commit to an answer first, then see how other learners voted.
3. **Play**: 1–3 controls that visibly change forces, paths or shapes.
4. **Explain**: a KaTeX equation whose symbols are sliders, plus the plain-English idea and on-screen model limits.
5. **Challenge**: reach a target and hold it for 0.8 s (sweeping past doesn't count), with two tiers of hints. Share the exact setup, broken settings included, as a link.
6. **Check**: three questions; every wrong option explains the specific misconception and can replay it in the scene.

## Coverage (honest)

Generated from [`content/coverage.json`](content/coverage.json); the test in `content/coverage.test.ts` fails if it disagrees with the lesson files.

| Status | Count | Meaning |
|---|---|---|
| verified | 0 | Passed the full QA gate (including live-URL checks). |
| built | 5 | Playable; unit + E2E + screenshot checks pass; live deployment pending. |
| planned | 28 | Wave 1 and Wave 2 concepts with NCP SLO codes, not built yet. |
| roadmap | 7 | Post-freeze community roadmap. |

Playable now: Limits via Δt (Class 12 maths), Projectile motion (Class 11 physics), Derivatives: secant to tangent (Class 12 maths), Integration with disks (Class 12 maths), Break it & fix it pendulum (Class 12 physics).

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js 16 pages<br/>prerendered] --> Player[Lesson Player]
    Player --> Sim[src/sim kernels<br/>pure TypeScript]
    Player --> R3F[3D scene<br/>three + R3F, lazy]
    Player --> C2D[2D canvas fallback]
    R3F --> Sim
    C2D --> Sim
    Player -- localStorage --> Prog[(guest progress)]
  end
  subgraph Amplify Gen 3
    CDN[CDN: static HTML/JS] 
    API[PostgREST Data API] --> PG[(PostgreSQL 17<br/>RLS on every table)]
    Auth[Better Auth] --> PG
  end
  UI -. served by .-> CDN
  Player -- "HTTP: cast_prediction / prediction_counts<br/>polled every 20 s (no WebSockets in Gen 3)" --> API
  Player -- "create_shared_challenge / read by code" --> API
  Player -. optional sign-in .-> Auth
```

- Every page is static (`generateStaticParams`), so a lesson view uses CDN requests, not server compute.
- `/c/[code]` is one static shell; the code is resolved in the browser through the Data API.
- three.js loads only on lesson pages (checked by an E2E test on `/explore`, `/map`, `/search`, `/dashboard`, `/about`).
- The 2D fallback (`?webgl=0`, missing WebGL, or a lost context) uses the same kernels and controls.

### Backend (Amplify PostgreSQL + Better Auth + Data API)

| Table / function | Who can do what |
|---|---|
| `prediction_votes` | Nobody reads rows. `cast_prediction()` validates lesson/option against `lesson_options`, dedupes by a random nonce, and returns counts. |
| `prediction_counts()` | Anyone reads aggregate counts. |
| `shared_challenges` | Anyone reads by code. Rows are created only by `create_shared_challenge()`, which checks ≤ 3 numeric params and a ≤ 140-char note without `<>`. |
| `user_progress`, `challenge_packs` | Owner-only select/insert/update/delete. Every UPDATE policy has a SELECT policy and `WITH CHECK`. |
| `get_challenge_pack()` | Anyone opens a pack by class code; the owner is never returned. |

`npm run test:rls` signs up users A and B and checks, through the Data API, that B can't read, update or delete A's rows and that anon can't read private data. It has **not been run yet**: this sandbox has no Docker for `aws amplifygen3 local run`.

## AWS Amplify and the Agent Toolkit

The Amplify skill (`aws-amplify` v3) was installed with `aws agent-toolkit add-skill --skill-name aws-amplify` and used for scaffolding (`aws amplifygen3 local init --type fullstack`), migration and RLS design, and the browser-client setup. Every use is logged with timestamps in [docs/AGENT_TOOLKIT_USAGE.md](docs/AGENT_TOOLKIT_USAGE.md).

## Run it locally

```bash
npm ci
npm run build && npm start          # frontend only; votes and share links fall back to on-device mode
aws amplifygen3 local run           # full stack (needs Docker or Finch, AWS CLI >= 2.43)
```

Checks: `npm run typecheck`, `npm run lint`, `npm test` (67 Vitest checks), `npx playwright test` (47 checks, desktop 1440×900 and mobile 390×844), `npm run test:rls` (needs a backend).

## Measured quality (local production build, Lighthouse 12 mobile)

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| `/` | 91 | 100 | 100 | 100 |
| `/explore` | 94 | 100 | 100 | 100 |
| `/map` | 97 | 100 | 100 | 100 |
| `/about` | 97 | 100 | 100 | 100 |
| `/lesson/limits-dt` | 86 | 100 | 96 | 100 |
| `/lesson/projectile-motion` | 77 | 100 | 96 | 100 |

Raw JSON: [`docs/evidence/lighthouse/`](docs/evidence/lighthouse). Known gap: lesson pages still have a long task of 175–523 ms while three.js initialises under 4× CPU throttling, above the 200 ms target. Screenshots (desktop/mobile × light/dark, plus WebGL-off): [`docs/evidence/screens/`](docs/evidence/screens).

## Running cost

Basic plan is **$0/month**; it pauses or stops serving instead of billing. Estimate assumes a student opens ~6 pages per month at ~15 CDN requests per page (HTML, JS, CSS, fonts) ≈ 90 requests and ~4 MB, plus ~20 backend calls (votes, polling, shares). Pages are static, so server compute is used only by builds.

| Students / month | CDN requests | Data transfer | Plan that fits |
|---|---|---|---|
| 100 | ~9,000 | ~0.4 GB | Basic ($0) |
| 1,000 | ~90,000 | ~4 GB | Basic ($0) |
| 10,000 | ~900,000 | ~40 GB | Basic ($0), close to the 1M request cap; Pro Plus ($45) gives 10M |

Builds share the 5 vCPU-hour Basic allowance, so CI runs on GitHub and Amplify deploys happen only at milestones. These are estimates, not measurements; real numbers will come from the Amplify usage page after launch.

## Contributing

Teachers and developers can add a lesson by writing one data file: see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Apache-2.0. Third-party notices: [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
