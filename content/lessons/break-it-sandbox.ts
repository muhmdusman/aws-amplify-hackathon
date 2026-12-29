import type { LessonInput } from "@/lib/schema/lesson";

const NCP_PHYSICS = "National Curriculum of Pakistan 2022-23, Physics Grades 9-12 (NCC / FBISE)";

export const breakItSandbox = {
  id: "break-it-sandbox",
  slug: "break-it-sandbox",
  wave: 1,
  status: "built",
  title: "Break it & fix it: the pendulum that cheats",
  summary:
    "This pendulum swings higher every time, which no real pendulum can do. Hunt down the bugs in its physics, then share a broken one with a friend.",
  gradeBand: "12",
  subject: "physics",
  concepts: ["pendulum", "simple harmonic motion", "damping", "energy conservation", "time step", "numerical stability"],
  prerequisites: ["limits-dt"],
  difficulty: 2,
  durationMin: 9,
  curriculumRefs: [
    { document: "National Curriculum of Pakistan 2022-23, Physics Grades 9-12 (NCC / FBISE)", grade: "12", chapter: "Oscillations", slo: "P-12-D-04: SHM occurs when acceleration is proportional to displacement and directed toward a fixed point", page: 46 },
    { document: NCP_PHYSICS, grade: "12", chapter: "Oscillations", slo: "P-12-D-08: Analyse the interchange between kinetic and potential energy during SHM", page: 46 },
    { document: NCP_PHYSICS, grade: "12", chapter: "Oscillations", slo: "P-12-D-10: A resistive force on an oscillating system causes damping", page: 47 },
  ],
  sources: [
    { title: "OpenStax University Physics Vol. 1, §15.4 Pendulums", url: "https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums", usedFor: "θ″ = −(g/L) sin θ and T ≈ 2π√(L/g) for small angles" },
    { title: "OpenStax University Physics Vol. 1, §15.5 Damped Oscillations", url: "https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations", usedFor: "Damping removes energy; sign of the damping term" },
    { title: "OpenStax Calculus Vol. 2, §4.2 Direction Fields and Numerical Methods", url: "https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods", usedFor: "Euler's method and step-size error" },
    { title: "Glenn Fiedler, Fix Your Timestep!", url: "https://gafferongames.com/post/fix_your_timestep/", usedFor: "Fixed-timestep accumulator used by every Nodal simulation" },
  ],
  simplifications: ["Rigid massless rod", "Point bob, L = 1 m", "Damping ∝ angular speed"],
  template: "custom",
  scene: "sandbox",
  hook: {
    question: "Someone broke this pendulum. It swings higher every time, free energy forever. Find the bugs.",
    context: "Three settings run its physics: the time step Δt, the update method, and the damping c. At least one is wrong.",
    initialCamera: { position: [0, -0.4, 3.4], target: [0, -0.6, 0] },
    brokenPreset: { dt: 0.08, method: 0, c: -0.1 },
  },
  predict: {
    prompt: "The pendulum gains height every swing. What is the most likely cause?",
    options: [
      { id: "gravity", text: "Gravity is set too strong" },
      { id: "dt", text: "The time step is too big for Euler's method" },
      { id: "damping", text: "Damping has the wrong sign, so 'friction' pushes it along" },
      { id: "both", text: "Either of the last two could do it, so test them one at a time" },
    ],
    correctId: "both",
    revealExplanation:
      "Both bugs pump in energy. Stronger gravity would only make it swing faster, not higher. Change one setting at a time to find the guilty one: that's how engineers debug.",
  },
  controls: [
    { kind: "range", id: "dt", label: "Time step", symbolLatex: "\\Delta t", min: 0.001, max: 0.2, step: 0.001, default: 0.01, unit: "s", scale: "log", safeRange: [0.001, 0.02], description: "Simulated time per physics step.", decimals: 3 },
    {
      kind: "choice",
      id: "method",
      label: "Update method",
      symbolLatex: "\\omega_{\\star}",
      options: [
        { value: 0, label: "Euler" },
        { value: 1, label: "Semi-implicit" },
        { value: 2, label: "RK4" },
      ],
      default: 1,
      unit: "",
      safeRange: [1, 2],
      description: "Euler moves the bob with the old speed; semi-implicit uses the new speed.",
    },
    { kind: "range", id: "c", label: "Damping", symbolLatex: "c", min: -0.5, max: 1, step: 0.01, default: 0.1, unit: "s⁻¹", scale: "linear", safeRange: [0, 1], description: "Air resistance at the pivot. Real damping is never negative.", decimals: 2 },
  ],
  outputs: [
    { id: "ratio", label: "Energy after 20 s ÷ energy at start", symbolLatex: "E_{20}/E_0", unit: "", decimals: 3, displayScale: 1 },
    { id: "mismatch", label: "Mismatch with a careful reference run", symbolLatex: "\\delta", unit: "%", decimals: 2, displayScale: 100 },
    { id: "period", label: "Measured period", symbolLatex: "T", unit: "s", decimals: 3, displayScale: 1 },
  ],
  equation: {
    latexTemplate:
      "\\omega_{n+1} = \\omega_n + \\bind{dt}{\\Delta t}\\left(-\\tfrac{g}{L}\\sin\\theta_n - \\bind{c}{c}\\,\\omega_n\\right) \\qquad \\theta_{n+1} = \\theta_n + \\bind{dt}{\\Delta t}\\,\\omega_{\\star}",
    valuesTemplate:
      "\\Delta t = {{dt}}\\,\\text{s},\\;\\; c = {{c}}\\,\\text{s}^{-1},\\;\\; E_{20}/E_0 = {{ratio}},\\;\\; \\delta = {{mismatch}}\\%",
    spoken:
      "New angular speed equals old angular speed plus delta t times, minus g over L sine theta, minus c times omega. New angle equals old angle plus delta t times omega star, where star is the old speed for Euler and the new speed for semi-implicit.",
    bindings: [
      { token: "dt", controlId: "dt" },
      { token: "c", controlId: "c" },
      { token: "ratio", outputId: "ratio" },
      { token: "mismatch", outputId: "mismatch" },
    ],
  },
  explain: {
    intuition:
      "A real pendulum trades height for speed and back, and loses a little energy to the air each swing. Energy should never go up on its own.",
    keyIdea:
      "Euler with a big Δt overshoots and adds energy. Negative c is 'friction' that pushes. Semi-implicit Euler or RK4 with a small Δt and c ≥ 0 behaves like the real thing.",
  },
  challenge: {
    prompt: "Fix it. Match a careful reference run (RK4, Δt = 0.001 s, same damping) to within 2%. Real damping can't add energy, so c must be 0 or more.",
    targetMetric: "mismatch",
    comparator: "below",
    targetValue: 0.02,
    tolerance: 0,
    holdSeconds: 0.8,
    hints: [
      "Fix one bug at a time. Start with the damping: what sign does real friction have?",
      "Set c to a small positive value like 0.1, then switch the method to semi-implicit or RK4. Even Δt = 0.001 s can't save plain Euler here (it stays about 3% off).",
    ],
    winMessage: "Fixed. Energy now drains slowly, the way a real pendulum's does.",
    presetOnStart: { dt: 0.08, method: 0, c: -0.1 },
  },
  check: [
    {
      id: "negative",
      prompt: "Damping c is set below zero. What does that mean physically?",
      options: [
        { id: "faster", text: "The pendulum loses energy faster" },
        { id: "push", text: "'Friction' adds energy every swing, which a passive pendulum can't do" },
        { id: "nothing", text: "Nothing; the sign of c doesn't matter" },
      ],
      correctId: "push",
      misconceptionFeedback: {
        faster: "Bigger positive c drains energy faster. Negative c flips the force so it pushes along with the motion.",
        nothing: "The term −cω points against the motion only when c > 0. Flip the sign and it points with the motion.",
      },
      sceneHighlight: { preset: { dt: 0.005, method: 2, c: -0.2 }, note: "RK4, small Δt, c = −0.2: the swing still grows. That one's the damping bug." },
    },
    {
      id: "semi",
      prompt: "Same Δt, but you switch Euler to semi-implicit Euler. The energy stops climbing. Why?",
      options: [
        { id: "newv", text: "It moves the bob using the new speed, which stops energy drifting upward" },
        { id: "hidden", text: "It secretly uses a smaller time step" },
        { id: "damping", text: "It switches damping on" },
      ],
      correctId: "newv",
      misconceptionFeedback: {
        hidden: "Δt is the one you set; nothing hidden changes. Only the order of the two updates differs.",
        damping: "c stays exactly what you chose. The fix comes from using ω_{n+1} instead of ω_n in the angle update.",
      },
      sceneHighlight: { preset: { dt: 0.08, method: 1, c: 0 }, note: "Semi-implicit, big Δt, no damping: the swing stays the same height." },
    },
    {
      id: "fixed",
      prompt: "A game runs at 30 fps on an old phone and 144 fps on a laptop. Why does Nodal use a fixed Δt for its physics?",
      options: [
        { id: "same", text: "So the simulation behaves identically on both devices" },
        { id: "pretty", text: "Fixed steps make the graphics look smoother" },
        { id: "phones", text: "Phones can't do maths with small numbers" },
      ],
      correctId: "same",
      misconceptionFeedback: {
        pretty: "Smoothness comes from the frame rate. The physics step is separate, so results don't depend on the frame rate.",
        phones: "Phones handle small numbers fine. A Δt tied to frame rate would give each device different physics, as you've seen.",
      },
    },
  ],
  i18nKeyPrefix: "lessons.break-it-sandbox",
} satisfies LessonInput;
