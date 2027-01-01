# Nodal

**Understand science by watching it work.**

Nodal is a free set of short, guided physics and maths lessons for students aged about 13 to 18. Each lesson explains one idea a step at a time while an animation shows it happening, and only then hands the student the controls. No sign-up, no ads, no trackers.

Built for the AWS **Amplify Your Ideas** competition, category `#social-good`.

![The simple pendulum tour on a desktop: the 2 m pendulum swings half as often as the 0.5 m one](docs/evidence/tours/simple-pendulum/06-length-desktop.jpg)

> **Status (30 December 2026).** All 13 guided tours are *verified*, in English, Urdu and Spanish: the end-to-end suite and a screenshot of every step passed on a deployed Amplify preview, on desktop and phone, with no console errors ([evidence](docs/evidence/preview/)). The 5 advanced experiments are *built*: they also passed there, but stay *built* until the backend's security test (`npm run test:rls`) has run. Live at **https://nodal.amplify.app**, where the tour and offline tests and every-step screenshots also passed after each merge ([production checks](docs/evidence/production/)).

## Why

Many students meet forces and motion as words and formulas to memorise, often without a lab to try anything in. The ideas never get a chance to make sense, so the classic mix-ups survive: "moving things need a force to keep moving", "a heavier pendulum swings faster", "the ball is thrown outward when the string is cut".

Nodal shows each idea happening, explains it in plain words, and then lets the student change it. It runs in a phone browser, works without WebGL, needs no account, and once the lessons are saved on the device it works with no internet at all.

**Languages:** English, Urdu (اردو, right to left) and Spanish (Español). Pick one from the globe in the header; lessons, buttons, scene labels and the Read aloud voice all change. All 13 guided tours are translated into both. A lesson added later opens in English until its translation is written.

## How a guided tour works

Every tour has the same seven parts, so students always know where they are:

1. **What is it?** An everyday example and the idea in one sentence.
2. **See it happen.** The animation runs; each sentence lights up as its moment plays.
3. **How it works.** 3 to 6 small steps, one idea each, each saying *why*. At least one step tackles a common mix-up.
4. **The rule.** The law in words first, then the formula. Tap a symbol to light up what it stands for in the scene.
5. **Where you see it.** Two or three real-world examples.
6. **Now you try.** 1 to 3 controls and one suggestion ("Make the string four times longer. What happens to the period?").
7. **Recap.** Three takeaways and an optional quick check that explains its answer.

Play, pause, replay, ½× and ¼× speed, and the keyboard (← → Space R) work in every step. **Read aloud** reads each sentence in time with the animation, then explains the step: what the picture shows (as a caption too), new words, the common mix-up, the rule and what each symbol means (the symbol lights up while it is explained), examples, challenges and the recap. Arrows keep one colour everywhere: **red for force, blue for velocity, green for acceleration, purple for momentum**. Graphs and free-body diagrams are drawn as flat 2D diagrams, because they explain better that way.

## What exists today

| Unit | Lessons |
| --- | --- |
| 01 Describing motion | Speed, distance and time |
| 02 Forces | What is a force? · Types of force |
| 03 Newton's laws | Newton's first law and inertia · Newton's second law, F = ma · Newton's third law |
| 04 Forces in everyday life | Mass and weight · Friction |
| 05 Oscillations | Springs and stretching · The simple pendulum |
| 06 Momentum and circular motion | Momentum and collisions · Circular motion |
| 07 Maths in real life | Area and volume: how much fits? |
| 08 Advanced experiments | Limits via Δt · Projectile motion · Derivatives · Integration with disks · Break it & fix it pendulum |

New students start with the path speed → what is a force → Newton's first and second laws → the simple pendulum. Maths lessons explain the maths through a job it does: *Area and volume* counts floor tiles and cubes in a box before it writes l × w × h, then works out how many litres a fish tank holds.

Coverage comes from [`content/coverage.json`](content/coverage.json) (`npm run coverage:table` prints it); `content/coverage.test.ts` fails if it disagrees with the code.

| Status | Guided tours | Advanced experiments | Planned topics |
| --- | --- | --- | --- |
| verified | 13 | 0 | – |
| built | 0 | 5 | – |
| planned | – | – | 10 |

*built*: playable, and the unit, end-to-end and screenshot checks pass on a local production build. *verified*: the end-to-end tests and every-step screenshots also passed on a deployed preview with no console errors. *planned*: listed under "Coming next" on `/learn`, not built.

## How the science is kept right

- **Every animation is computed from physics, and tested.** Scenes are pure functions of time; the tests read the same frames students see. For example: a hanging spring settles at stretch mg/k (Hooke's law); the pendulum's period is the exact large-swing period (not only T ≈ 2π√(L/g)) and does not depend on mass; total momentum is the same before and after every collision; static friction matches the pull until μ<sub>s</sub>N; air resistance grows until it equals the weight. Details: [`docs/SCIENCE_VERIFICATION.md`](docs/SCIENCE_VERIFICATION.md).
- **Every lesson cites at least two sources** (OpenStax, NASA, NIST) and lists its simplifications on screen.
- **Content rules are tests.** Sentences of at most 22 words (average under 14), every new word defined once, no symbols before the rule step, exactly three takeaways, and every arrow a sentence talks about is drawn while that sentence is read.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    Pages[Next.js 16 pages<br/>all prerendered] --> Player[Tour player]
    Player --> Engine[Tour engine<br/>steps, beats, cues]
    Engine --> Scenes[Scene frame functions<br/>pure TypeScript]
    Scenes --> Sim[src/sim kernels]
    Player --> R2D[2D canvas renderer<br/>draws at once]
    Player --> R3D[three.js renderer<br/>loads after first tap]
    R2D --> Scenes
    R3D --> Scenes
    Player -- localStorage --> Prog[(progress on this device)]
  end
  subgraph Amplify Gen 3
    CDN[CDN: static HTML, JS, CSS]
    API[Data API] --> PG[(PostgreSQL<br/>row level security)]
  end
  Pages -. served by .-> CDN
  Exp[Advanced experiments] -- "prediction votes, share links" --> API
```

- **A lesson is data.** A tour (`content/tours/*.ts`) is a list of steps; each step names a scene cue, a camera view, and sentences ("beats") with the time each one starts and what it shows or highlights. A new tour is mostly content.
- **One scene, two renderers.** A scene (`src/tours/scenes/`) returns a list of primitives (boxes, balls, arrows, springs, labels, graphs) for any moment. The three.js renderer and the 2D canvas renderer draw the same list, so the 2D fallback (`?webgl=0`, no WebGL, or a lost context) shows every step.
- **Static pages.** Every page is prerendered (`generateStaticParams`), so viewing a lesson uses CDN requests, not server compute. `/explore` and `/map` redirect to `/learn`.
- **Offline.** "Save lessons for offline" on `/learn` stores every guided tour and the pages around them on the device (about 7.6 MB), through a small service worker (`public/sw.js`). Saved lessons open, play in 3D and link to each other with no connection; a page that isn't saved shows `/offline`. Nothing is stored until the student asks. Each saved page is kept with the files of its own build, and a saved copy is refreshed in the background after the site is updated ([D-27](docs/DECISIONS.md)). Nodal can also be added to a phone's home screen.
- **Backend.** The advanced experiments use the Amplify Gen 3 backend for anonymous prediction votes and short share links, behind row level security. Without a backend they fall back to on-device mode.

| Table / function | Who can do what |
| --- | --- |
| `prediction_votes` | Nobody reads rows. `cast_prediction()` checks the lesson and option, dedupes by a random nonce, and returns counts. |
| `prediction_counts()` | Anyone reads aggregate counts. |
| `shared_challenges` | Anyone reads by code. Rows are created only by `create_shared_challenge()`, which checks at most 3 numbers and a 140-character note. |
| `user_progress`, `challenge_packs` | Owner-only read and write (tables exist; the sign-in UI is not switched on). |

`npm run test:rls` signs up two users and checks through the Data API that neither can read the other's rows. It has **not been run yet**: this sandbox has no Docker for `aws amplifygen3 local run`.

## Accessibility and performance

- Keyboard control everywhere, visible focus, headings in order, and screen-reader text for every animation (each step has a written description). With reduced motion on, the camera cuts instead of flying, highlights stop pulsing and the landing animation starts paused; every animation has a pause button.
- The 2D canvas draws the first step immediately; three.js (about 240 KB compressed) loads after the first tap or key press, or after 6 seconds.
- Mobile Lighthouse, median of three runs on a local production build ([raw JSON](docs/evidence/lighthouse/)):

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 93 | 100 | 100 | 100 |
| `/learn` | 94 | 100 | 100 | 100 |
| `/search` | 96 | 100 | 100 | 100 |
| `/about` | 94 | 100 | 100 | 100 |
| `/learn/newtons-first-law` | 89 | 100 | 100 | 100 |
| `/learn/simple-pendulum` | 87 | 100 | 100 | 100 |
| `/lesson/limits-dt` | 87 | 100 | 100 | 100 |
| `/lesson/projectile-motion` | 82 | 100 | 100 | 100 |

Screenshots of every tour step on desktop and phone: [`docs/evidence/tours/`](docs/evidence/tours). Site pages: [`docs/evidence/screens/`](docs/evidence/screens).

## AWS Amplify and the Agent Toolkit

The Amplify skill (`aws-amplify` v3) was installed with the AWS CLI Agent Toolkit and used to scaffold the app (`aws amplifygen3 local init --type fullstack`), design the migrations and row level security, diagnose the failed first production deploy, and plan the pull-request preview deploys. Every use is logged in [`docs/AGENT_TOOLKIT_USAGE.md`](docs/AGENT_TOOLKIT_USAGE.md).

## Run it locally

```bash
npm ci
npm run build && npm start     # frontend only; votes and share links fall back to on-device mode
aws amplifygen3 local run      # full stack (needs Docker or Finch and AWS CLI 2.43 or later)
```

Checks: `npm run typecheck`, `npm run lint`, `npm test` (379 Vitest tests), `npx playwright test` (142 tests on desktop 1440×900 and phone 390×844; 3 are desktop- or phone-only and skip on the other; `E2E_BASE_URL=<url>` runs them against a deployed site), `node scripts/offline-check.mjs <url>` (saves the lessons, then opens every one offline), `npm run test:rls` (needs a backend).

## Running cost

The Amplify Basic plan is **$0 a month**: it stops serving instead of billing. Every page is static, so server compute is used only by builds. A student who opens about 6 lessons a month makes roughly 90 CDN requests (about 4 MB), so 10,000 students a month is about 900,000 requests, close to the Basic plan's 1 million. These are estimates, not measurements.

## Contributing

Add a guided tour by writing a scene and a content file: see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Apache-2.0. Third-party notices: [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
