# Contributing to Nodal

## Add a Grade 8–12 lesson in about 15 minutes

You need Node.js 22.12+ and `npm ci`.

1. **Pick a concept** from `content/coverage.json` with status `planned`, and its NCP 2022-23 SLO code. Find the SLO in the official PDF (links in `docs/CURRICULUM_SOURCES.md`) and note the page number.
2. **Write the model** in `src/lessons/models.ts`: a pure function from control values to outputs. Put new maths or physics in `src/sim/` (no React or three.js imports) and add a Vitest test that compares it with a closed-form answer.
3. **Write the lesson file** `content/lessons/<id>.ts`, typed `LessonInput`. Copy an existing lesson as a template. Rules the schema enforces:
   - 1–3 controls; every range control is bound in the equation with `\bind{token}{symbol}`.
   - 3–4 predict options, exactly 3 check questions, and misconception feedback for **every** wrong option.
   - At least 2 `sources` with URLs, and at least one `curriculumRefs` entry with an SLO code.
   - 1–4 short `simplifications` shown on screen.
   - `status: "built"`. Only maintainers set `verified`, after the QA gate.
4. **Register it** in `src/lessons/registry.ts` and pick a scene: reuse an engine in `src/scenes/` or add one (3D in `src/scenes/<scene>/`, 2D fallback in `src/scenes/fallback2d.tsx`, both entries in `src/scenes/registry.tsx`).
5. **Update** `content/coverage.json` (set `lessonId` and `status`), add the predict options to a new migration's `lesson_options` insert, and add a `SOLVED` preset to `e2e/lessons.spec.ts`.
6. **Prove every hint is true**: add a case to the "challenge hints are true" block in `src/lessons/__tests__/lessons.test.ts`.
7. Run `npm run typecheck && npm run lint && npm test && npm run build && npx playwright test`.

## Science rules

- Use g = 9.80665 m/s² in code; show "9.81" in text and say which value a question uses.
- Every formula, constant and unit must match at least two authoritative sources (OpenStax, NIST, MIT OCW, Paul's Online Math Notes, the NCP/FBISE textbook). Record them in `docs/SCIENCE_VERIFICATION.md`.
- Never hide a model limit. If the scene is not to scale, say so.

## Commits and PRs

- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `perf:`), small and atomic.
- Open PRs against `main`. CI must be green.
- Student-facing text: plain English, short sentences, no jargon without explanation. Keep numbers and formulas inside `dir="ltr"` so Urdu can be added.

## Privacy

Never add analytics, trackers, ad scripts or third-party requests. Never store personal data for guests.
