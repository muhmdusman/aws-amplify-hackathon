import type { LessonInput } from "@/lib/schema/lesson";

const NCP_MATHS = "National Curriculum of Pakistan 2022-23, Mathematics Grades 9-12 (NCC / FBISE)";

export const limitsDt: LessonInput = {
  id: "limits-dt",
  slug: "limits-dt",
  wave: 1,
  status: "built",
  title: "Limits you can watch: shrink Δt",
  summary:
    "A computer moves a satellite in time jumps of size Δt. Shrink Δt and the wobbly path closes in on the exact circle. That closing-in is a limit.",
  gradeBand: "12",
  subject: "maths",
  concepts: ["limit", "limit of a function", "Euler's method", "time step", "numerical error", "orbit"],
  prerequisites: [],
  difficulty: 2,
  durationMin: 8,
  curriculumRefs: [
    { document: NCP_MATHS, grade: "12", chapter: "Limits and Continuity", slo: "M-12-A-21: Demonstrate and find the limit of a function", page: 19 },
    { document: NCP_MATHS, grade: "12", chapter: "Limits and Continuity", slo: "M-12-A-22: Theorems on limits of sums, differences, products and quotients", page: 20 },
  ],
  sources: [
    { title: "OpenStax Calculus Vol. 1, §2.2 The Limit of a Function", url: "https://openstax.org/books/calculus-volume-1/pages/2-2-the-limit-of-a-function", usedFor: "Definition of a limit used in the explanation" },
    { title: "OpenStax Calculus Vol. 2, §4.2 Direction Fields and Numerical Methods", url: "https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods", usedFor: "Euler's method update rule and its first-order error" },
    { title: "OpenStax University Physics Vol. 1, §13.4 Satellite Orbits and Energy", url: "https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy", usedFor: "Circular orbit speed v = √(GM/r) and energy E = −GMm/2r" },
  ],
  simplifications: ["Scaled units: GM = 1, r = 1", "Point masses, no air", "Not to scale"],
  template: "custom",
  scene: "orbit-dt",
  hook: {
    question: "This satellite should circle forever. Why is it spiralling away?",
    context:
      "The computer can't move it smoothly. It jumps forward in steps of time Δt, and each jump uses the velocity from the start of the jump.",
    initialCamera: { position: [0, 3.2, 3.6], target: [0, 0, 0] },
    brokenPreset: { dt: 0.25, method: 0 },
  },
  predict: {
    prompt: "You make every time jump Δt ten times smaller (Euler's method). After one lap, the drift away from the true circle will…",
    options: [
      { id: "vanish", text: "Disappear completely" },
      { id: "tenth", text: "Get roughly ten times smaller" },
      { id: "same", text: "Stay the same, because drift is how orbits behave" },
      { id: "worse", text: "Get bigger, because there are more jumps to go wrong" },
    ],
    correctId: "tenth",
    revealExplanation:
      "Euler's method is first order: for small Δt, the error after one lap is roughly proportional to Δt. Ten times smaller Δt gives roughly ten times less drift. It never reaches exactly zero, but you can get as close as you like. That is what a limit is.",
  },
  controls: [
    {
      kind: "range",
      id: "dt",
      label: "Time step",
      symbolLatex: "\\Delta t",
      min: 0.0005,
      max: 0.3,
      step: 0.0005,
      default: 0.25,
      unit: "",
      scale: "log",
      safeRange: [0.0005, 0.01],
      description: "How far in time each jump goes. Smaller means more, shorter jumps.",
      decimals: 4,
    },
    {
      kind: "choice",
      id: "method",
      label: "Method",
      symbolLatex: "\\text{method}",
      options: [
        { value: 0, label: "Euler" },
        { value: 1, label: "Semi-implicit" },
        { value: 2, label: "RK4" },
      ],
      default: 0,
      unit: "",
      safeRange: [0, 2],
      description: "How each jump is computed. Euler uses only the start-of-step velocity.",
    },
  ],
  outputs: [
    { id: "drift", label: "Energy error after one lap", symbolLatex: "\\varepsilon_E", unit: "%", decimals: 2, displayScale: 100 },
    { id: "poserr", label: "Distance from the true position", symbolLatex: "\\lvert\\Delta\\vec r\\rvert", unit: "r", decimals: 3, displayScale: 1 },
    { id: "steps", label: "Jumps per lap", symbolLatex: "N", unit: "", decimals: 0, displayScale: 1 },
  ],
  equation: {
    latexTemplate:
      "\\vec r_{n+1} = \\vec r_n + \\bind{dt}{\\Delta t}\\,\\vec v_n \\qquad \\bind{drift}{\\varepsilon_E} \\approx C\\,\\bind{dt}{\\Delta t}^{\\,p} \\;\\xrightarrow{\\;\\Delta t\\,\\to\\,0\\;}\\; 0",
    valuesTemplate: "\\Delta t = {{dt}},\\quad N = {{steps}},\\quad \\varepsilon_E = {{drift}}\\%",
    spoken:
      "Next position equals current position plus delta t times current velocity. The energy error is about a constant times delta t to the power p, and goes to zero as delta t goes to zero.",
    bindings: [
      { token: "dt", controlId: "dt" },
      { token: "drift", outputId: "drift" },
      { token: "steps", outputId: "steps" },
    ],
  },
  explain: {
    intuition:
      "Each Euler jump heads along the current velocity, which points slightly outside the curve. Many small jumps hug the circle better than a few big ones.",
    keyIdea:
      "The exact orbit is the limit of the simulated orbits as Δt → 0. For Euler p = 1; for RK4 p = 4, so its error collapses far faster.",
  },
  challenge: {
    prompt: "Use Euler's method and shrink Δt until the energy error after one lap stays under 2%.",
    targetMetric: "drift",
    comparator: "below",
    targetValue: 0.02,
    tolerance: 0,
    holdSeconds: 0.8,
    hints: [
      "Halving Δt roughly halves Euler's error once Δt is small. Keep the method on Euler.",
      "You need Δt below about 0.002. Drag Δt in the equation, or use the arrow keys for fine steps.",
    ],
    winMessage: "Under 2%. You just pushed a sequence toward its limit by hand.",
    presetOnStart: { dt: 0.1, method: 0 },
  },
  check: [
    {
      id: "cause",
      prompt: "With Euler's method the satellite drifts outward. Where does the drift come from?",
      options: [
        { id: "weak", text: "Gravity gets weaker over time in the simulation" },
        { id: "overshoot", text: "Each jump uses the start-of-jump velocity, so it overshoots the curve a little every step" },
        { id: "rounding", text: "The computer rounds numbers, and rounding always adds energy" },
        { id: "real", text: "Real satellites spiral away too, so the simulation is right" },
      ],
      correctId: "overshoot",
      misconceptionFeedback: {
        weak: "The force law is identical every step: gravity always pulls toward the centre with the same rule, a = GM/r². What changes is where the jump lands, not the gravity.",
        rounding: "Rounding errors are about 0.0000000000000001, far too small to see. The drift tracks Δt, so it comes from the size of the jumps.",
        real: "This model has no air or engine, and a real orbit like this repeats. The spiral is an artefact of the method.",
      },
      sceneHighlight: { preset: { dt: 0.3, method: 0 }, note: "Big Δt: each straight jump leaves the circle." },
    },
    {
      id: "halve",
      prompt: "Δt is already small. You halve it (Euler). Roughly how does the drift after one lap change?",
      options: [
        { id: "half", text: "It about halves" },
        { id: "quarter", text: "It drops to about a quarter" },
        { id: "same", text: "It stays the same" },
        { id: "double", text: "It doubles" },
      ],
      correctId: "half",
      misconceptionFeedback: {
        quarter: "A quarter would be a second-order method. Euler is first order: the error is proportional to Δt.",
        same: "Try it: the readout changes every time you move Δt.",
        double: "More jumps, but each one is shorter and much more accurate, so the total error shrinks.",
      },
      sceneHighlight: { preset: { dt: 0.002, method: 0 }, note: "Δt = 0.002: about 2.4% error. Try 0.001." },
    },
    {
      id: "rk4",
      prompt: "Switch to RK4. Why does it look almost perfect even with Δt = 0.1?",
      options: [
        { id: "four", text: "It samples the slope four times per jump, so its error shrinks like Δt to the 4th power" },
        { id: "secret", text: "It quietly uses a smaller Δt" },
        { id: "knows", text: "It knows the formula for the circle" },
      ],
      correctId: "four",
      misconceptionFeedback: {
        secret: "Check the jump count N: it is the same for every method at the same Δt.",
        knows: "RK4 only uses the force law, the same as Euler. It never sees the word 'circle'.",
      },
      sceneHighlight: { preset: { dt: 0.1, method: 2 }, note: "RK4 at Δt = 0.1 stays on the circle." },
    },
  ],
  i18nKeyPrefix: "lessons.limits-dt",
};
