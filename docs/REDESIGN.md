# Redesign: guided tours, explain first (Dec 30, 2026)

> **Status:** built and merged in [PR #3](https://github.com/muhmdusman/aws-amplify-hackathon/pull/3) on 30 December 2026. Where the build differs from this plan, `DECISIONS.md` D-14 to D-26 says why.

## 1. What I reviewed

Live deployment `https://0bpicguvzo--nodal.amplify.app/` (built from `fix/amplify-edge-routes`, preview backend `fix-amplify-edge-saxj--nodal.backend.amplify.app`). Screenshots of `/`, `/explore`, `/map`, `/about` and all 5 lessons at 1440×900 and 390×844, light theme, in `.tools/live` (not committed). Zero console errors. The backend works: a vote returned counts and **Share challenge** produced `/c/c2tmnd` (that test left 1 vote and 1 share row in the preview database).

### Findings

| # | Where | Problem |
|---|---|---|
| F1 | All lessons | They open with a puzzle and symbols (Δt, Euler, secant, Riemann) before saying what the idea is. Hard for a 13–16 year old meeting it for the first time. |
| F2 | Catalogue | No basic physics (forces, Newton's laws, mass and weight, friction, momentum). The 5 lessons are Class 11–12 extensions. |
| F3 | Home | The hero is a broken Δt orbit with an equation: jargon on the first screen. "0 fully verified" and "Judge quick-tour" also sit on the first screen. Phone: the "This orbit is broken" note overlaps the legend. |
| F4 | Player panel | Titles truncate ("Break it & fix it: the pe…", "Derivatives: the s…"). |
| F5 | Player scene | Model-limit pills sit on top of the scene and wrap into 2–3 rows on phones. Paths and the projectile launcher run off the left edge; the integration vase is cropped; the sandbox energy bar sits on the right edge. Cameras are fixed positions that don't adapt to the viewport's shape. |
| F6 | Integration disks | Disk sides coincide with the translucent vase surface, so they z-fight (jagged, flickering surfaces). |
| F7 | Player panel (desktop) | Short steps leave most of a 900 px panel empty; body text is small. |
| F8 | Site copy and README | They claim "built for / mapped to the National Curriculum of Pakistan". The new direction drops the syllabus tie-in, so these claims go. |
| F9 | About | "2π√(L/g)" in body text depends on the device having a √ glyph; it rendered as a box in headless Chromium. Body text should avoid special symbols; formulas belong in KaTeX. |

## 2. What the reference does well (os-visualized.vercel.app)

I opened the index and several lessons in Chromium, desktop and phone, and stepped through them (screenshots in `.tools/ref`, not committed). I learned from its patterns, not its code, art or text.

- **One index, always visible.** A left sidebar lists all 55 lessons in 10 numbered units ("01. Foundations 0/8"). The current lesson is highlighted, progress shows per unit, and a progress bar sits at the bottom.
- **One idea per step.** Each lesson has about 7 steps. A card shows "Step 2 of 7", a type badge (Concept, How it works), a short title and 2–3 short paragraphs. Key terms are bold the first time.
- **Text and picture change together.** The isometric diagram stays in place and the part being discussed lights up or animates. It is clear and calm, mostly 2D/isometric rather than full 3D.
- **Pacing in the user's hands.** A bottom bar has numbered step pills with the current step's title, Previous / Next, and "Lesson 1 of 55 · 8 min". Space pauses the animation.
- **"You'll learn" checklist** ticks off as you go, so you always know where you are.
- **Phone layout:** text on top, diagram, then the card, with Next as a large button at the bottom.

Where we can do better for Class 8–12 physics:
- Real physics instead of illustration: the scene is computed from tested formulas, so a sentence like "double the mass, half the acceleration" is visibly true in the animation.
- Each sentence has its own visual change (beats), not one picture per step.
- Every lesson ends with something the student changes and sees respond, with a readout.
- One fixed colour language for force, velocity and acceleration across every lesson.
- Filters by class and subject, search, and a "start here" path.

## 3. Principles for every lesson

1. Explain first, then play. Start from everyday experience, one idea per step.
2. Say **why**, not only what. Every lesson tackles one common misconception, in its own callout.
3. Short sentences (≤ 20 words, checked by a test), everyday words, every new term defined the first time and shown in bold.
4. No symbols before the law step (a test fails if `=` or LaTeX appears in What / See / How text).
5. Each sentence (a **beat**) has a matching visual change: something appears, moves or lights up.
6. 3D only where it helps. Free-body and graph steps use a flat 2D diagram drawn from the same physics.
7. Facts checked against two or more sources per lesson; all physics unit-tested.
8. Reread each step as a first-time student and rewrite anything confusing.

### One visual language (same in every lesson, shown in a legend)

| Meaning | Colour | Arrow |
|---|---|---|
| Force | red | thick, labelled with what pushes or pulls |
| Velocity | blue | medium, labelled v |
| Acceleration | green | thin, labelled a |
| Momentum | purple | bar above the object |
| Highlighted part | yellow outline | the thing the sentence talks about |

## 4. Information architecture

- `/learn`: one index of every topic in numbered units, with an illustration per lesson, class and subject filters, a "Start here" path, and review status on every card.
  - 01 Forces: What is a force? · Types of force
  - 02 Newton's laws: First law and inertia · Second law, F = ma · Third law
  - 03 Forces in everyday life: Mass and weight · Friction
  - 04 Oscillations: The simple pendulum
  - 05 Motion: Momentum and collisions · Circular motion
  - 06 Advanced experiments: the 5 original lessons (limits, derivatives, integration, projectile, pendulum debugging), unchanged in content
- `/learn/[slug]`: the guided tour. `/lesson/[slug]` stays for the advanced experiments. `/explore` redirects to `/learn`.
- Course order follows the brief's list (1–10); every tour has previous / next lesson links.

## 5. The tour format and engine

Every tour has the same seven sections: **What is it? → See it happen → How it works (3–6 steps) → The rule → Where you see it → Now you try → Recap** (optional one-question check).

Data-driven, so a new lesson is mostly content:
- `content/tours/<id>.ts`: steps, beats, camera views, controls, sources. Validated by a Zod schema and content tests.
- `src/tours/scenes/<scene>.ts`: a **pure frame function** `frame(t, params, cue) → primitives + readouts` (boxes, balls, arrows, ropes, springs, ground, labels, dots, arcs, plots). No React or three.js; unit-tested against closed-form physics.
- One generic **3D renderer** (R3F, lazy-loaded) and one generic **2D renderer** (canvas) draw the same primitives. The 2D renderer is used for diagram steps and as the full fallback without WebGL.
- Camera per step: a target and a radius to fit. The camera distance is computed from the viewport's aspect so the subject is centred and fully framed at every size. It flies between steps and cuts instead under reduced motion.
- Labels are DOM elements clamped inside the canvas, so they can't be clipped at the edges.
- Player controls: Back / Next, progress bar with section names, Play / Pause, speed 1× · ½× · ¼×, Replay step. Keys: ← →, Space, R.
- Layout: desktop has the scene left and the panel right; phones have the scene on top and the panel below, never overlapping.

## 6. Lessons, misconceptions and sources

| # | Lesson | Typical class | Misconception tackled | Sources |
|---|---|---|---|---|
| 1 | What is a force? | 8–9 | "Balanced forces mean nothing is acting" | OpenStax Physics 4.1; College Physics 2e 4.1 |
| 2 | Types of force | 8–9 | "A resting book has no forces on it" | College Physics 2e 4.5, 5.1, 5.2; University Physics 1 §5.6 |
| 3 | Newton's first law and inertia | 9 | "Moving things need a force to keep moving" | OpenStax Physics 4.2; College Physics 2e 4.2 |
| 4 | Newton's second law | 9–10 | "A steady force gives a steady speed" | OpenStax Physics 4.3; College Physics 2e 4.3 |
| 5 | Newton's third law | 9 | "Action and reaction cancel out" | OpenStax Physics 4.4; College Physics 2e 4.4 |
| 6 | Mass and weight | 8–9 | "My weight is 50 kg" | College Physics 2e 4.3; NASA Planetary Fact Sheet; NIST g |
| 7 | Friction | 9 | "Friction only acts on moving things" | College Physics 2e 5.1; University Physics 1 §6.2 |
| 8 | The simple pendulum | 9–11 | "A heavier bob swings faster" | College Physics 2e 16.4; University Physics 1 §15.4 |
| 9 | Momentum and collisions | 10–11 | "Momentum is lost when objects stick together" | OpenStax Physics 8.1–8.3; College Physics 2e 8.5 |
| 10 | Circular motion | 11 | "A force throws the ball outward" | OpenStax Physics 6.2; College Physics 2e 6.3 |

Lessons 3, 4 and 8 are built first and set the template.

Pendulum accuracy: the scene integrates the full equation θ″ = −(g/L) sin θ. A unit test checks the simulated period against the exact large-swing formula (arithmetic–geometric mean form) and shows the small-swing formula T ≈ 2π√(L/g) is within 0.5% up to about 15° and off by 7% at 60°. A graph step shows this.

## 7. Landing page

1. First screen: "Understand science by watching it work", one supporting line, one big **Start with Newton's laws** button, and a looping Newton's cradle. It renders instantly on a canvas and upgrades to real 3D when idle, to protect phone performance.
2. Topic path: Forces → Newton's laws → Pendulum → Momentum.
3. How a guided tour works, in three pictures: Watch → Understand → Try.
4. Lesson cards with small animated previews (CSS/SVG, off under reduced motion) and honest review status.
5. A short note on the problem we solve.

## 8. Fixes to the existing player (advanced experiments)

F4 titles wrap; F5 pills move into the panel, and cameras fit to each scene's bounds; F6 disk z-fighting fixed (vase shell drawn slightly larger, depth offset, no depth write); F7 bigger text and a "Model limits" and "What you'll do" block in the panel; phone layout puts the scene on top and the panel below with no overlays.

## 9. Verification and deploy

- `typecheck`, `lint`, Vitest (physics, frames, content rules), `build`, Playwright desktop and mobile: walk every tour step, screenshot each (`docs/evidence/tours/`), try controls, keyboard, 2D fallback, reduced motion.
- Lighthouse mobile on `/`, `/learn` and one tour.
- Push to a PR branch: Amplify builds a **preview** and posts its URL as a GitHub check. I verify there in a fresh browser, and ask before production.
- A lesson is `verified` only after all of the above pass on the preview URL.

## 10. Risks

- Twenty-plus new pages add routing rules; the split-artifact-routes workaround from PR #2 must keep every rule short (tested).
- Software WebGL in CI is slow, so FPS numbers there are pessimistic; I report them as measured.
- I can't watch Amplify builds directly (no AWS credentials in this session); I rely on the GitHub check run for the preview URL and status.
