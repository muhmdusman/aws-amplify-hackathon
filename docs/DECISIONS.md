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

## D-04 Curriculum baseline: NCP 2022-23, with NCP-2026 noted (2026-12-29)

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
