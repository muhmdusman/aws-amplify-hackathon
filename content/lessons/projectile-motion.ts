import type { LessonInput } from "@/lib/schema/lesson";

const NCP_PHYSICS = "National Curriculum of Pakistan 2022-23, Physics Grades 9-12 (NCC / FBISE)";

export const projectileMotion = {
  id: "projectile-motion",
  slug: "projectile-motion",
  wave: 1,
  status: "built",
  title: "Projectile motion: two motions, one arc",
  summary:
    "Launch a ball over a wall and onto a landing pad. Watch the horizontal and vertical velocity arrows behave completely differently.",
  gradeBand: "11",
  subject: "physics",
  concepts: ["projectile", "range", "launch angle", "velocity components", "air resistance", "kinematics"],
  prerequisites: [],
  difficulty: 1,
  durationMin: 7,
  curriculumRefs: [
    { document: NCP_PHYSICS, grade: "11", chapter: "Kinematics", slo: "P-11-B-05: Evaluate and analyse projectile motion in the absence of air resistance", page: 22 },
    { document: NCP_PHYSICS, grade: "11", chapter: "Kinematics", slo: "P-11-B-06: Predict qualitatively how air resistance affects projectile motion", page: 23 },
    { document: NCP_PHYSICS, grade: "9", chapter: "Kinematics", slo: "P-09-B-10: Use g ≈ 9.8 m/s² for free fall near Earth", page: 23 },
  ],
  sources: [
    { title: "OpenStax University Physics Vol. 1, §4.3 Projectile Motion", url: "https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion", usedFor: "R = v₀² sin 2θ / g, H = v₀² sin²θ / 2g, independence of components" },
    { title: "NIST CODATA: standard acceleration of gravity", url: "https://physics.nist.gov/cgi-bin/cuu/Value?gn", usedFor: "g = 9.80665 m/s² (exact, conventional)" },
    { title: "OpenStax University Physics Vol. 1, §6.4 Drag Force and Terminal Speed", url: "https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed", usedFor: "Drag opposes velocity; linear drag model a = −k v" },
  ],
  simplifications: ["Point mass, no spin", "Linear drag model", "Flat ground, g = 9.81 m/s²"],
  template: "vector-mechanics",
  scene: "projectile",
  hook: {
    question: "Same kick speed. One ball leaves at 30°, the other at 60°. Which lands farther?",
    context: "Ignore air for now. You'll get to switch it on later.",
    initialCamera: { position: [16, 9, 30], target: [16, 4, 0] },
  },
  predict: {
    prompt: "Same speed, no air. Which kick lands farther?",
    options: [
      { id: "thirty", text: "30°, because more of the speed points forward" },
      { id: "sixty", text: "60°, because it stays in the air longer" },
      { id: "same", text: "They land in the same place" },
      { id: "mass", text: "It depends on how heavy the ball is" },
    ],
    correctId: "same",
    revealExplanation:
      "Without air, R = v₀² sin(2θ)/g. sin(60°) = sin(120°), so 30° and 60° give the same range. The 60° kick flies higher and longer, but moves forward more slowly. Mass doesn't appear anywhere in the formula.",
  },
  controls: [
    { kind: "range", id: "theta", label: "Launch angle", symbolLatex: "\\theta", min: 5, max: 85, step: 0.5, default: 30, unit: "°", scale: "linear", safeRange: [5, 85], description: "Angle above the ground.", decimals: 1 },
    { kind: "range", id: "v", label: "Launch speed", symbolLatex: "v_0", min: 5, max: 30, step: 0.1, default: 18, unit: "m/s", scale: "linear", safeRange: [5, 30], description: "Speed at the moment of launch.", decimals: 1 },
    { kind: "range", id: "k", label: "Air drag", symbolLatex: "k", min: 0, max: 0.4, step: 0.01, default: 0, unit: "s⁻¹", scale: "linear", safeRange: [0, 0.4], description: "0 means vacuum. Larger k means the air slows the ball faster.", decimals: 2 },
  ],
  outputs: [
    { id: "range", label: "Landing distance", symbolLatex: "R", unit: "m", decimals: 2, displayScale: 1 },
    { id: "rvac", label: "Landing distance without air", symbolLatex: "R_{\\text{vac}}", unit: "m", decimals: 2, displayScale: 1 },
    { id: "apex", label: "Highest point", symbolLatex: "H", unit: "m", decimals: 2, displayScale: 1 },
    { id: "time", label: "Time in the air", symbolLatex: "T", unit: "s", decimals: 2, displayScale: 1 },
  ],
  equation: {
    latexTemplate:
      "\\bind{rvac}{R_{\\text{vac}}} = \\dfrac{\\bind{v}{v_0}^{2}\\,\\sin\\!\\left(2\\bind{theta}{\\theta}\\right)}{g} \\qquad \\vec a = -g\\,\\hat y - \\bind{k}{k}\\,\\vec v",
    valuesTemplate:
      "R_{\\text{vac}} = \\dfrac{({{v}})^2 \\sin(2\\cdot {{theta}}^{\\circ})}{9.81} = {{rvac}}\\,\\text{m},\\quad k = {{k}} \\Rightarrow R = {{range}}\\,\\text{m}",
    spoken:
      "Range in vacuum equals v zero squared times sine of two theta, divided by g. Acceleration equals minus g downward, minus k times velocity.",
    bindings: [
      { token: "rvac", outputId: "rvac" },
      { token: "range", outputId: "range" },
      { token: "v", controlId: "v" },
      { token: "theta", controlId: "theta" },
      { token: "k", controlId: "k" },
    ],
  },
  explain: {
    intuition:
      "Sideways, nothing pushes the ball, so vₓ never changes (without air). Up and down, gravity takes away 9.81 m/s of vertical speed every second.",
    keyIdea: "The two motions are independent. The arc is just both happening at once.",
  },
  challenge: {
    prompt: "Air drag is on (k = 0.10 s⁻¹). Land on the pad at x = 30 m using only angle and speed.",
    targetMetric: "range",
    comparator: "within",
    targetValue: 30,
    tolerance: 0.75,
    holdSeconds: 0.8,
    hints: [
      "Watch where the ball lands compared to the pad. If you land short, raise the speed a little, or move the angle toward 40°.",
      "Try θ ≈ 40° and set v₀ between 18.5 and 19 m/s. Arrow keys move v₀ by 0.1.",
    ],
    winMessage: "On the pad. You beat air drag with an angle a bit below 45°.",
    presetOnStart: { theta: 30, v: 15, k: 0.1 },
  },
  check: [
    {
      id: "apex",
      prompt: "No air. At the very top of the arc, the ball's velocity is…",
      options: [
        { id: "zero", text: "Zero, because it stops for a moment" },
        { id: "horizontal", text: "Horizontal only, equal to v₀ cos θ" },
        { id: "vertical", text: "Vertical only" },
        { id: "down", text: "Pointing down, with size g" },
      ],
      correctId: "horizontal",
      misconceptionFeedback: {
        zero: "Only the vertical part is zero at the top. The ball is still moving sideways, or it would fall straight down.",
        vertical: "At the top the vertical velocity is exactly zero, so what's left is horizontal.",
        down: "g is the acceleration, not the velocity. Acceleration points down the whole flight.",
      },
      sceneHighlight: { preset: { theta: 50, v: 20, k: 0 }, note: "Watch the vₓ arrow: without air it never changes." },
    },
    {
      id: "best",
      prompt: "No air, ground-level launch. Which angle gives the longest range?",
      options: [
        { id: "a45", text: "45°" },
        { id: "a90", text: "90°" },
        { id: "a30", text: "30°" },
        { id: "steep", text: "The steepest angle you can manage" },
      ],
      correctId: "a45",
      misconceptionFeedback: {
        a90: "Straight up comes straight back down: range zero.",
        a30: "30° and 60° tie, but both lose to 45°, where sin(2θ) = 1.",
        steep: "Steeper means longer flight but slower forward speed. The best trade-off is 45°.",
      },
      sceneHighlight: { preset: { theta: 45, v: 20, k: 0 }, note: "45° with no air: sin(90°) = 1." },
    },
    {
      id: "drag",
      prompt: "Now switch air drag on. The best angle for maximum range…",
      options: [
        { id: "same", text: "Stays exactly 45°" },
        { id: "lower", text: "Drops below 45°" },
        { id: "higher", text: "Rises above 45°" },
      ],
      correctId: "lower",
      misconceptionFeedback: {
        same: "45° is only best in a vacuum. With drag, long high flights lose more speed to the air.",
        higher: "Higher arcs spend longer in the air, so drag steals more. The best angle falls below 45° (about 38° for k = 0.3 at 20 m/s).",
      },
      sceneHighlight: { preset: { theta: 38.5, v: 20, k: 0.3 }, note: "k = 0.3: the best angle is about 38.5°." },
    },
  ],
  i18nKeyPrefix: "lessons.projectile-motion",
} satisfies LessonInput;
