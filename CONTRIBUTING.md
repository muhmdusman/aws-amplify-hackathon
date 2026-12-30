# Contributing to Nodal

Nodal's lessons are guided tours: short explanations a student watches step by step, then plays with. A new tour is mostly content plus one small scene. You need Node.js 22.12 or later and `npm ci`.

## Add a guided tour

1. **Pick a topic** from `content/coverage.json` with `"status": "planned"` (they are listed under "Coming next" on `/learn`).
2. **Put new physics in `src/sim/`** as pure functions (no React or three.js imports), with a Vitest test against a known answer: a closed form, a textbook value, or a conserved quantity.
3. **Write the scene** in `src/tours/scenes/<name>.ts` and add it to `src/tours/scenes/index.ts`. A scene is a `SceneDef`:
   - `frame(t, params, cue)` returns the primitives to draw at time `t` (boxes, balls, rods, springs, arrows, labels, bars, graphs) and the numbers for the readouts. It must be pure: the same inputs give the same frame.
   - Each **cue** is one animation (for example `pull`, `graph`, `try`) with a `duration` and a `hold` before it loops. Within a cue, every frame has the same primitives in the same order (only their numbers change); the tests check this.
   - Use the helpers in `src/tours/scenes/kit.ts`. Arrows take a tone, and the tone is the meaning: `force` red, `velocity` blue, `accel` green, `momentum` purple. Never use those colours for anything else.
   - Tag primitives (`tags: ["weight", "lane-ice"]`) so steps can show or highlight them by name.
4. **Write the tour** in `content/tours/<slug>.ts`, typed `TourInput`, and add it to `content/tours/index.ts`. Copy an existing tour as a template. The schema and the content tests enforce:
   - The seven sections in order: one `what` (with an everyday `example`), one `see`, 3 to 6 `how`, 1 or 2 `law` (the first one has the `law` card), one `where` (2 or 3 `examples`), one `try` (1 to 3 `controls` and a `suggestion`), one `recap` (exactly 3 `takeaways`, `quiz` optional).
   - At least one step with a `misconception` (`wrong` and `right`).
   - Sentences of at most 22 words, averaging under 14. Every new word goes in the step's `terms` once, the first time it is used.
   - No symbols or equations before the first `law` step: say it in words first.
   - Each beat's `at` time matches the animation: anything a beat `highlight`s must be drawn for the whole time that beat is on screen, and anything a beat `show`s must not be dimmed.
   - At least 2 `sources` with URLs and what each was used for, and 1 to 4 short `simplifications` (shown on the recap step).
   - `status: "built"`. Only set `verified` after the checks below pass on a deployed preview.
5. **Use a 2D diagram when it explains better.** Graphs and free-body diagrams go in steps with `stage: "diagram"`; the 2D renderer sizes them to the screen.
6. **Add it to the catalogue and coverage**: an `illustration` key with a drawing in `src/components/catalog/LessonArt.tsx`, and an entry in `content/coverage.json` with `"kind": "tour"`, the same `status` and `"lessonId"`. `content/coverage.test.ts` fails if they disagree.
7. **Test the physics through the scene** in `src/tours/__tests__/`: read `scene.frame(...)` and check the numbers students will see (readouts, arrow lengths, positions).
8. **Check it like a student.** Run `npm run typecheck && npm run lint && npm test && npm run build && npx playwright test`, then `node scripts/shoot-tours.mjs http://localhost:3100 /tmp/shots <slug>` with `npm start` running, and read every step on the phone screenshots as someone seeing it for the first time.

## Translate a tour

Lessons are in English, Urdu (`ur`, right to left) and Spanish (`es`). A translation is a file per tour and language that lines up with the English steps item by item ([D-28](docs/DECISIONS.md)).

1. **Print a skeleton**: `npx tsx scripts/i18n-dump.mts <tour-id>` prints every string of the tour in order, shaped like `TourText` (`content/i18n/types.ts`).
2. **Write `content/i18n/<lang>/tours/<tour-id>.ts`** and add it to `content/i18n/<lang>/tours/index.ts`. Keep every list the same length as in English (beats, terms, examples, goals, takeaways, quiz options, law symbols, control options). In `law.latex`, keep every `\sym{key}{...}` so the symbols still light up; translate only words such as subscripts.
3. **Translate the scene's labels** in `content/i18n/<lang>/labels.ts`, phrase by phrase ("spring pull", "Stretch (cm)"). Numbers and units stay as they are; in Urdu, numbers with units are kept in left-to-right order automatically ([D-30](docs/DECISIONS.md)).
4. **Use the same words as the other lessons** (D-30 lists them), and keep sentences as short as the English ones.
5. **Check it**: `npm test` fails if a list is a different length, a sentence was left in English, a formula lost a symbol, a scene draws an untranslated word, or the translated tour breaks a lesson rule. Then shoot it: `node scripts/shoot-tours.mjs http://localhost:3100/<lang> /tmp/shots <slug>` and read every step.

## Science rules

- Check every formula, constant and number against at least two reliable sources (OpenStax, NASA, NIST and similar) and record it in `docs/SCIENCE_VERIFICATION.md`.
- Never hide a simplification. If something is not to scale, or a value is typical rather than measured, say so in `simplifications`.
- If a rule only holds approximately (the pendulum's T ≈ 2π√(L/g) is only for small swings), the lesson says when it fails.

## Advanced experiments

The five original lessons in `content/lessons/` use the older six-step player (`src/components/lesson/`). They are kept as advanced experiments. New lessons should be guided tours.

## Commits and pull requests

- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `perf:`, `chore:`), small and focused.
- Open pull requests against `main`. CI must pass, and each pull request gets an Amplify preview deployment to check on a phone.
- Student-facing text: plain English, short sentences, every new word explained.

## Privacy

Never add analytics, trackers, ads or third-party requests. Never store personal data for guests; progress stays in the browser.
