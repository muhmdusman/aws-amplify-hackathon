# Decisions Log

Newest last. Each entry: context, decision, alternatives, consequences.

## D-01 Brand name: **Nodal** (2026-12-29)

Candidates checked against npm, GitHub and web search:

| Name | Finding | Verdict |
|---|---|---|
| Tactum | Used by an open-source 3D scan viewer (Factum Foundation, Apache-2.0) and an MIT/Autodesk body-modelling research tool | Rejected: same "3D in browser" space |
| Kinora | iOS video editor, family photo app, media server, "Kinora AI film academy" | Rejected: crowded, and an "academy" uses it |
| Wobl | Step-counting social app (wobl.app) | Rejected: active consumer app |
| Kinema | Movie recommendation beta + kinematics calculator app | Rejected: physics calculator overlap |
| Fathom | Established statistics-simulation software for schools (Concord Consortium) | Rejected: direct edtech overlap |
| **Nodal** | npm `nodal` is an abandoned 2016 Node API framework; web search shows no learning/edtech product named Nodal | **Chosen** |

Why Nodal: a *node* is where a standing wave stands still, where two concepts meet in a prerequisite map, and where Kirchhoff's current law is applied. Two syllables, easy to say in English and Urdu (نوڈل). Tagline: *Don't memorize it. See it, break it, predict it.*

Risk: the npm package name is taken, which doesn't matter because we never publish to npm. The Amplify app name is `nodal`; Amplify adds a suffix if the subdomain is taken.

## D-02 Stack (2026-12-29)

- **Next.js 16.5.3** App Router, strict TS, scaffolded with `--no-cache-components` so prerendered pages stay static on the CDN (Amplify docs: PPR pages otherwise render per request and spend the 5 vCPU-hour Basic allowance). Adapter supports `>=16.2`.
- **React 19.3**, **three 0.188**, **@react-three/fiber 9.8.2** (stable; `10.0.0-alpha.6` exists and is excluded), **@react-three/drei 10.7.9** (deep imports only).
- **KaTeX 0.19.5** for typeset formulas; interactive symbols are our own DOM overlay (see D-05).
- **zustand 5** for render-loop telemetry, **zod 4** for lesson + preset validation, **fuse.js 7** for `/search`.
- **Tailwind 4.3** (scaffold default).
- **Vitest 5.1**, **Playwright 1.66**, Lighthouse CI.
- `@types/node` raised to `^24` because Vitest 5's peer range excludes 20, and Amplify builds on Node 24.

Alternative considered: Vite SPA. Rejected because per-lesson static HTML (SEO, instant first paint, zero SSR) is what Next's `generateStaticParams` gives us for free, and the Amplify docs' primary Gen 3 path is Next.js.

## D-03 AWS CLI version (2026-12-29)

System CLI is 2.38.0 and rejects `amplifygen3`. `/projects` outside the workspace is read-only and `/tmp` does not persist, so CLI **2.44.10** is installed at `/projects/sandbox/.tools/` (outside the repo, not committed). Every command uses `export PATH=/projects/sandbox/.tools/bin:$PATH`.

## D-04 Curriculum baseline: NCP 2022-23, with NCP-2026 noted (2026-12-29) — superseded by D-16

The brief names NCP 2022-23. While verifying, we found NCC's notification of **July 31, 2026** (F. No.1-1/2025/NCC(Acad)) approving **NCP-2026** for Grades IX–XII, a rationalization of NCP 2022-23, effective **academic year 2027** in ICT and federal institutions. We map every lesson to NCP 2022-23 SLO codes (the FBISE PDFs we could download and cite) and list NCP-2026 alignment as a roadmap task. Grade 8 has no NCP 2022-23 "PG 9-12" document; Grade 8 lessons cite the SNC/NCP primary-middle documents or the Grade 9 SLO they prepare for, labelled as such.

## D-05 Interactive equation: KaTeX `\htmlData` tokens (2026-12-29, revised)

Lesson authors write `\bind{token}{symbol}`; it becomes `\htmlData{bind=token}{symbol}` and KaTeX renders the whole formula (fractions and all) with `trust` limited to `\htmlData`. After render, bound control symbols become `role="slider"` elements (drag sideways, arrows, PageUp/PageDown, Home/End) wired to the same store as the scene sliders; output symbols highlight when their value changes. KaTeX's `aria-hidden` is lifted only along the path to bound symbols, and the figure has a spoken-text label. A second line re-renders the equation with live numbers at most ~12 times a second. Alternatives (MathLive, MathJax) rejected on bundle weight.

## D-06 No WebSockets: polling for the Predict histogram (2026-12-29)

Gen 3 has no managed realtime and refuses WebSocket handshakes. The histogram refetches after the student's vote, on window focus, and every 20 s while the Predict panel is visible (paused when `document.hidden`). Counts come from a `security definer` aggregate function, never from row-level reads.

## D-07 Watermelon UI usage (2026-12-29)

Watermelon's MCP returns shadcn-registry items. Many animated items depend on `motion` (~35 KB gz). Lesson pages already carry three.js, so we only adopt Watermelon patterns where they earn their weight, re-implemented with CSS transitions under `prefers-reduced-motion` guards and credited in `ATTRIBUTIONS.md`. If a component is copied verbatim, its file keeps an MIT header.

## D-08 Local backend and deployment blocked in this sandbox (2026-12-29)

- No Docker/Finch (`podman: docker is not available in this session`), so `aws amplifygen3 local run` and the live `test:rls` run cannot execute here.
- No AWS credentials (`aws sts get-caller-identity` → NoCredentials), so `aws amplifygen3 deploy` cannot run here.

Pivot (anti-loop rule): write migrations and the two-account RLS test exactly as the Amplify skill prescribes (SDK, users A/B/anon through the Data API), keep them runnable with one command on a machine with Docker, and build all frontend/sim work in the meantime. The app degrades gracefully when `AMPLIFY_BACKEND_URL` is unset: predictions and progress stay local, and Share Challenge falls back to a self-contained `#p=` URL fragment (no server). Human steps are in `PROGRESS.md` → BLOCKED.

## D-09 Static-first share links (2026-12-29, revised)

`/c/[code]` is one page with `dynamic = "force-static"` and `dynamicParams = true`: each code path renders once (a tiny shell that doesn't depend on the code) and is then cached; the code is resolved in the browser through the Data API. Without a backend, links use `/c/local#<base64url preset>`, so the preset never reaches a server. Both paths validate with the same Zod `presetSchema` plus the lesson's own control ranges.

## D-10 Gravity constant (2026-12-29)

Simulations use standard gravity **g = 9.80665 m/s²** (NIST/CGPM). UI shows "g ≈ 9.81 m/s²", and the curriculum SLO P-09-B-10 uses 9.8 m/s². Quiz arithmetic states which value it uses.

## D-11 PostgreSQL can't run in this sandbox; SQL checked with libpg_query (2026-12-29)

Tried `@embedded-postgres/linux-x64` 17 binaries. Postgres refuses to run as root, and `runuser`, `su` and `setpriv` all fail here (`cannot set groups` / `setresgid failed`). Three attempts, then pivoted per the anti-loop rule: every migration is parsed with `pglast` (libpg_query, PostgreSQL's own parser), PL/pgSQL bodies with `parse_plpgsql_json`, and Vitest checks structure (naming, RLS enabled on every table, UPDATE paired with SELECT + WITH CHECK, `search_path` pinned on definer functions, vote allowlist matches lesson options). Semantics (grants, policies, `auth.uid()`) still need `npm run test:rls` against `aws amplifygen3 local run` or `preview`.

## D-12 Lesson-page load performance (2026-12-29)

Fixes made: WebGL detection no longer creates a throwaway context, and scene mount waits for `requestIdleCallback` after hydration; Zod runs `jitless` (removed a CSP `eval` violation that cost Best Practices points). Result: `/lesson/limits-dt` TBT 995 → 299 ms. Still open: one 175–523 ms task while three.js compiles shaders under 4× CPU throttle. Next options: share one material set across scenes, pre-warm with `gl.compileAsync`, or render the first frame with the 2D canvas and swap to 3D on interaction (as the landing hero already does).

## D-13 Production deploy 3vkdanatzo failed on an adapter routing rule (2026-12-30)

Failure: `OUTPUT_DIRECTORY_NOT_FOUND`, message "Routing rules contain 1 rule(s) the edge would not serve: routingRules.routes[40].path". The build itself and all 3 migrations succeeded. Rebuilding locally with the same adapter (`@aws-amplifygen3/adapter-nextjs` 1.1.1, latest) shows `routes[40]` is the adapter's "prerender artifact" rule: one 1,904-character regex listing all 48 prerendered files, the only rule over 75 characters and the only one with `\$` (from Next's `$d$slug` segment files). Our code doesn't write routes; the adapter generates this rule for every app with static pages. Workaround: `scripts/split-artifact-routes.mjs` runs after the adapter (`amplify.jsonc` `deploy.build`) and splits that rule into rules of at most 200 characters with `$` written as `[$]`. A Vitest test proves the split rules match exactly the same paths. Which of the two properties the edge rejects is not confirmed (no access to the deployment logs from this sandbox); the fix removes both. Remove the script once the adapter is fixed.

## D-14 Explain first: guided tours replace the six-step loop for new lessons (2026-12-30)

The owner redirected the product: explain an idea step by step while the student watches it happen, then hand over the controls. Every tour has seven parts (What is it? / See it happen / How it works / The rule / Where you see it / Now you try / Recap). The five original lessons stay, unchanged in content, as "06 Advanced experiments" with their player fixed (titles wrap, labels never clip, no disk z-fighting, a filled side panel, scene above the panel on phones). Lessons 3, 4 and 8 (first law, second law, pendulum) were built first.

## D-15 Tour engine: pure frame functions drawn by two renderers (2026-12-30)

A scene is `frame(t, params, cue) → { prims, readouts }`, pure TypeScript. The three.js renderer and a 2D canvas renderer draw the same primitive list, so the 2D fallback shows every step and the tests check exactly what is drawn. Within a cue the primitive list keeps the same ids, kinds and order (only numbers change), so the 3D renderer mounts once per cue and updates objects in place with no React state in the render loop. Rejected: bespoke React Three Fiber components per lesson (duplicated work, no 2D parity, untestable frames).

## D-16 No syllabus tie-in (2026-12-30)

The owner asked for lessons for any student aged about 13 to 18, not limited to the National Curriculum of Pakistan. Topics and wording are chosen for clarity, not syllabus codes. `content/coverage.json` carries no curriculum codes (a test enforces it), filters say "Grade 8" with an age hint instead of the Pakistan-specific "Class 8", and the README, About page and site description no longer make curriculum claims. The five experiments still carry their original `curriculumRefs` in their data files; nothing displays them. `docs/CURRICULUM_SOURCES.md` is kept as a record only.

## D-17 Scene labels: one DOM layer and shared placement (2026-12-30)

drei's `<Html>` creates a React root per label; changing steps crashed with `removeChild` and "synchronously unmount a root" errors. Labels now live in one plain DOM layer, positioned each frame. Both renderers share `placeLabels`: highlighted labels first, then names, then arrow labels; a label that would overlap moves one row up or down or half a label sideways, never further (a label two rows away could be read as belonging to something else), and is hidden if there is no room or its anchor is off-screen. A label keeps last frame's spot when it can, so labels don't jump. Sizes are measured in one batched read per frame, with hidden labels shown first (a `display: none` element measures 0 px, which let long labels overlap).

## D-18 Cameras fit each step's box to the screen's shape (2026-12-30)

Each step's view gives a target and a box (`w`, `h`, `depth`, `pitch`); `fitCamera` picks the distance so the box fits the canvas at any aspect ratio, with `auto` fitting the scene's bounds when controls change its size. Close-ups that showed half-cut neighbours (Types of force) got cues that draw only the station in view. Rejected: fixed camera positions, which clipped on phones.

## D-19 One lessons index (2026-12-30)

`/learn` lists numbered units (01 Forces … 06 Advanced experiments), with grade and subject filters, search, a "start here" path, an illustration per lesson and an honest "Coming next" list. `/explore` and `/map` redirect there (308, `next.config.ts`; the Amplify adapter turns them into edge redirects). The concept map was removed. Tours link to the previous and next lesson.

## D-20 Landing hero: a Newton's cradle, 2D first (2026-12-30)

The Δt-orbit hero needed jargon; the owner asked for "Understand science by watching it work". A looping Newton's cradle draws on the 2D canvas at once and switches to three.js after the first interaction or 6 s. With reduced motion it starts paused.

## D-21 Pendulum: the exact period, and a graph in percent (2026-12-30)

The tour shows real large swings: T = 2π√(L/g) / AGM(1, cos(θ₀/2)), with an RK4 table for the motion, so the "rule" T ≈ 2π√(L/g) can be shown failing for big swings. The big-swings graph plots how much longer a real swing takes than the rule (%), which matches the step text. Rejected: small-angle motion only, which would teach an approximation as exact.

## D-22 Disk z-fighting in the integration experiment (2026-12-30)

The vase shell is scaled ×1.035, front faces only, no depth write, drawn after the disks (`renderOrder` 2); the disks use polygon offset and are drawn at 0.92 of their radius.

## D-23 Words and animation stay in step (2026-12-30)

Each sentence (beat) starts at a set time in the animation. Two content tests guard this: everything a beat highlights must be drawn at the start, middle and end of that beat, and nothing a beat reveals may be dimmed. They found three flashes too short to read about (lesson 1's push, pull and stopping push lasted 0.5 s) and the third-law push ending before "the two pushes are the same size"; those animations now start after a pause and last 1 to 3 s.

## D-24 three.js loads after the first tap on tour pages (2026-12-30)

Mounting three.js blocked a throttled phone's main thread for about 0.8 s, while the 2D canvas already draws every step. Tour pages now load three.js after the first tap, key press or wheel, or after 6 s (the landing page's rule). Mobile Lighthouse total blocking time on tour pages fell from 460–780 ms to 50–150 ms and performance rose from 70–75 to 87–89. Trade-off: the first seconds of a visit are drawn in 2D. The shot and frame-rate scripts press a key first so they capture 3D.

## D-25 Long lesson lists don't prefetch (2026-12-30)

Next.js prefetches the code of every visible link. On `/search` (15 results) and `/dashboard` that delayed the page's own text on a slow connection (search: performance 80, largest paint 5.4 s). Those links use `prefetch={false}`; search went to 96. Lesson cards elsewhere keep prefetching.

## D-26 What "verified" means (2026-12-30)

A lesson is *built* when it is playable and the unit tests, end-to-end tests (desktop 1440×900 and phone 390×844) and every-step screenshots pass on a local production build. It becomes *verified* only when the end-to-end tests and every-step screenshots also pass against a deployed preview with no console errors. The experiments use the backend for votes and share links, so they stay *built* until `npm run test:rls` has run against a deployed backend.

## D-27 Lessons work offline once a student saves them (2026-12-30)

Nodal is for students whose connection may be slow, shared or missing, so every guided tour can be saved on the device ("Save lessons for offline" on `/learn`, about 7 MB) and then opens, plays (in 3D too) and links to the others with no connection. A service worker (`public/sw.js`, plain script, no library) does it:

- **Nothing is stored until the student asks.** Without a saved copy, a page that can't load shows `/offline`, which lists the lessons, instead of the browser's error page. Rejected: caching every page visited, which fills small phones without asking and leaves pages whose code was never fully downloaded.
- **Pages come from the network first**, and from the saved copy when the network fails or takes over 5 s. React Server Component requests go to the network only; when one fails, Next.js loads the whole page instead, which the saved copy answers.
- **A saved page and its files come from the same build.** File names are hashed, so they are kept per build (`nodal-static-<build>`); older builds' files are deleted only after a complete save. The service worker follows each page's files, CSS fonts and the lazy chunks named inside JS (the 3D view), so nothing a lesson loads later is missing.
- **Saved lessons follow updates.** The page knows its build id (`NODAL_BUILD`, the git commit); if the saved copy is older, it is downloaded again in the background while online.

If the 3D code can't be downloaded at all, the lesson keeps its 2D view instead of failing.

## D-28 Lessons in other languages: Urdu and Spanish first (2026-12-30)

The owner asked for a language choice. Urdu comes first (the owner's language, and Pakistani students study physics in Urdu-medium schools, written right to left), then Spanish for reach. English keeps its addresses; other languages live under a prefix (`/ur/learn/friction`), so every page is still prerendered and needs no server code to pick a language.

- **One page component, several routes.** English pages sit in an `(en)` route group and the others under `[lang]`; both render the same components with a `lang`. A single root layout stays (so the 404 page keeps working); `lang` and `dir` go on `<html>` from a script in `<head>` before paint, and a wrapper carries them in the HTML too.
- **Interface text** is one dictionary per language, typed from English, so a missing string fails the build.
- **Lesson text** is a file per tour and language that lines up with the English steps item by item; anything missing falls back to English, and tests check every list has the same length and the translated tour still passes the lesson rules. A tour without a translation is listed as "in English for now" and links to the English page, rather than mixing languages on one page.
- **Scene labels** are written in English by the scene code and translated phrase by phrase in both renderers, so the physics code doesn't change per language; a test checks every word any scene draws has a translation.
- **Voice**: Read aloud speaks the page's language with a matching device voice, and says so when the device has none (many have no Urdu voice).
- **Urdu font**: Noto Nastaliq Urdu, loaded only when a page shows Urdu text (its `unicode-range` covers Arabic script only), with taller line heights for Nastaliq.

Rejected: translating on the fly in the browser (a flash of English, no prerendered HTML in the language) and a proxy that picks the language per request (server work on every page view).

## D-29 The course starts from the basics, and maths gets its own unit (2026-12-30)

The owner asked for concepts "starting from basics", easier for students, and for maths explained through how it is used. Two changes:

- **A new first unit, "Describing motion"**, with *Speed, distance and time* as lesson 1. Forces, Newton's laws and everything after use speed, so a student who starts at the top now meets it first. The start path is speed → what is a force → Newton's first law → Newton's second law → the simple pendulum.
- **A unit "Maths in real life"** (unit 7), separate from the advanced experiments (now unit 8). Its lessons explain one piece of school maths through a job it does: *Area and volume* counts tiles on a floor and cubes in a box before it gives l × w × h, then fills a fish tank in litres. Maths lessons use the same seven-part tour, the same colours and the same tests (short sentences, words defined before use, at least two sources).

Rejected: putting maths lessons into the advanced experiments (those are for ages 16+ and need the backend), and a separate maths site (two visual languages, two indexes).

## D-30 Numbers stay in reading order in right-to-left text (2026-12-30)

Urdu reads right to left, but "0.5 m" and "0.1 kg" read left to right. Without help the browser's bidirectional algorithm showed them as "m 0.5" and "kg 0.1" in scene labels and lesson sentences. Each number with its unit is now wrapped in Unicode isolate marks (LRI … PDI) in a right-to-left language only: in scene labels (the label translator) and in every string of a translated lesson (`tourIn`), but not in formulas. 3D labels take `dir="auto"` and the 2D canvas sets `ctx.direction` per label, so an Urdu label reads right to left while "0.1 kg" alone reads left to right. The voice is given the text without the marks.

Rejected: rewriting units in Urdu script ("میٹر"), which would make labels and formulas disagree (formulas stay in Latin letters, as in Urdu-medium textbooks), and wrapping numbers in `<bdi>` elements at render time, which would touch every component that shows lesson text and would not reach the canvas.

Translation terms are kept the same across lessons. Spanish: *rapidez* for speed and *velocidad* for velocity, *la bola* for the pendulum bob (so it can't be confused with *masa*), *rozamiento*, *cantidad de movimiento*, *resorte*. Urdu (Pakistani Urdu-medium terms): قوت force, کل قوت net force, کمیت mass, وزن weight, رگڑ friction, اسراع acceleration, سمتی رفتار velocity, رفتار speed, معیارِ حرکت momentum, جمود inertia, دورانیہ period, رقبہ area, حجم volume. Spanish sentences use decimal commas (0,5 m); scene labels keep the dot for now.
