import type { LessonInput } from "@/lib/schema/lesson";

const NCP_MATHS = "National Curriculum of Pakistan 2022-23, Mathematics Grades 9-12 (NCC / FBISE)";

export const derivativeSecant = {
  id: "derivative-secant",
  slug: "derivative-secant",
  wave: 1,
  status: "built",
  title: "Derivatives: the secant that becomes a tangent",
  summary:
    "Average speed needs two moments. Squeeze them together and the secant line tilts into the tangent: the speed at one instant.",
  gradeBand: "12",
  subject: "maths",
  concepts: ["derivative", "secant", "tangent", "rate of change", "instantaneous speed", "gradient of a curve"],
  prerequisites: ["limits-dt"],
  difficulty: 2,
  durationMin: 7,
  curriculumRefs: [
    { document: NCP_MATHS, grade: "12", chapter: "Differentiation", slo: "M-12-A-29: Identify the derivative as the limit of a difference quotient", page: 22 },
    { document: NCP_MATHS, grade: "12", chapter: "Differentiation", slo: "M-12-A-31: Estimate the derivative as a rate of change (velocity, temperature, profit)", page: 22 },
    { document: NCP_MATHS, grade: "11", chapter: "Gradient of a curve", slo: "M-11-A-32: Calculate the gradient of a curve at a point", page: 22 },
    { document: NCP_MATHS, grade: "12", chapter: "Applications of differentiation", slo: "M-12-A-44: Find equations of tangent and normal to a curve at a point", page: 25 },
  ],
  sources: [
    { title: "OpenStax Calculus Vol. 1, §3.1 Defining the Derivative", url: "https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative", usedFor: "Difference quotient and tangent-as-limit-of-secants definition" },
    { title: "Paul's Online Math Notes, Calculus I: The Definition of the Derivative", url: "https://tutorial.math.lamar.edu/Classes/CalcI/DefnOfDerivative.aspx", usedFor: "Worked derivative of a cubic from the definition" },
  ],
  simplifications: ["Smooth curve, exact arithmetic", "Graph units, not to scale"],
  template: "graph-3d",
  scene: "secant",
  hook: {
    question: "A speedometer shows your speed right now. But speed is distance ÷ time, and 'right now' lasts zero seconds. How can that work?",
    context: "This curve is a car's position f(x) against time x. The rod joins two moments h seconds apart. Its slope is the average speed between them.",
    initialCamera: { position: [0.6, 1.2, 6.2], target: [0.6, 0.9, 0] },
    brokenPreset: { h: 1.5, x: 1.2 },
  },
  predict: {
    prompt: "As h shrinks toward 0, what happens to the secant rod?",
    options: [
      { id: "vanish", text: "It disappears, because the two points merge" },
      { id: "settle", text: "It settles onto one line that just touches the curve" },
      { id: "wobble", text: "It flips back and forth and never settles" },
      { id: "vertical", text: "It turns vertical" },
    ],
    correctId: "settle",
    revealExplanation:
      "The two points never quite merge, because h is never exactly 0. The rod's slope approaches one number, f′(x₀), and the rod settles onto the tangent line.",
  },
  controls: [
    { kind: "range", id: "h", label: "Gap between the two moments", symbolLatex: "h", min: 0.001, max: 2, step: 0.001, default: 1.5, unit: "", scale: "log", safeRange: [0.001, 2], description: "How far apart in x the two points on the curve are.", decimals: 3 },
    { kind: "range", id: "x", label: "Moment you care about", symbolLatex: "x_0", min: -2.5, max: 2.5, step: 0.05, default: 1.2, unit: "", scale: "linear", safeRange: [-2.5, 2.5], description: "Where on the curve the tangent touches.", decimals: 2 },
  ],
  outputs: [
    { id: "msec", label: "Secant slope (average rate)", symbolLatex: "m_{\\text{sec}}", unit: "", decimals: 4, displayScale: 1 },
    { id: "mtan", label: "Tangent slope (instant rate)", symbolLatex: "m_{\\text{tan}}", unit: "", decimals: 4, displayScale: 1 },
    { id: "err", label: "Gap between the slopes", symbolLatex: "\\lvert m_{\\text{sec}}-m_{\\text{tan}}\\rvert", unit: "", decimals: 4, displayScale: 1 },
  ],
  equation: {
    latexTemplate:
      "\\bind{msec}{m_{\\text{sec}}} = \\dfrac{f(\\bind{x}{x_0}+\\bind{h}{h}) - f(\\bind{x}{x_0})}{\\bind{h}{h}} \\;\\xrightarrow{\\;h\\,\\to\\,0\\;}\\; f'(\\bind{x}{x_0}) = \\bind{mtan}{m_{\\text{tan}}}",
    valuesTemplate:
      "h = {{h}}:\\quad m_{\\text{sec}} = {{msec}},\\quad m_{\\text{tan}} = {{mtan}},\\quad \\lvert m_{\\text{sec}}-m_{\\text{tan}}\\rvert = {{err}}",
    spoken:
      "The secant slope equals f of x zero plus h, minus f of x zero, all over h. As h goes to zero this approaches f prime of x zero, the tangent slope.",
    bindings: [
      { token: "msec", outputId: "msec" },
      { token: "mtan", outputId: "mtan" },
      { token: "err", outputId: "err" },
      { token: "x", controlId: "x" },
      { token: "h", controlId: "h" },
    ],
  },
  explain: {
    intuition:
      "A short time gap h gives an average speed over a short trip. The shorter the trip, the closer that average is to the speed at the start.",
    keyIdea: "f′(x₀) is the limit of the secant slopes as h → 0. Here f(x) = ¼x³ − x + 1, so f′(x) = ¾x² − 1.",
  },
  challenge: {
    prompt: "At x₀ = 1.2, make the secant slope match the tangent slope to within 0.01.",
    targetMetric: "err",
    comparator: "below",
    targetValue: 0.01,
    tolerance: 0,
    holdSeconds: 0.8,
    hints: [
      "The gap between the slopes shrinks as h shrinks. Halving h roughly halves the gap.",
      "You need h of about 0.01 or smaller at x₀ = 1.2.",
    ],
    winMessage: "Matched to 0.01. That number is the car's speed at one instant.",
    presetOnStart: { h: 1.5, x: 1.2 },
  },
  check: [
    {
      id: "zero",
      prompt: "Why can't we just put h = 0 into the secant formula?",
      options: [
        { id: "fine", text: "We can, and the answer is 0" },
        { id: "undefined", text: "It gives 0 ÷ 0, which has no value, so we need the limit instead" },
        { id: "computers", text: "Computers can't store the number 0" },
      ],
      correctId: "undefined",
      misconceptionFeedback: {
        fine: "With h = 0 the top is f(x₀) − f(x₀) = 0 and the bottom is 0. 0 ÷ 0 isn't 0; it isn't anything.",
        computers: "Computers store 0 fine. The problem is the maths: dividing by zero is undefined.",
      },
      sceneHighlight: { preset: { h: 0.001, x: 1.2 }, note: "h = 0.001: tiny, but not zero." },
    },
    {
      id: "steeper",
      prompt: "Here the secant is steeper than the tangent. As h shrinks, its slope…",
      options: [
        { id: "steeper", text: "Gets even steeper" },
        { id: "toward", text: "Moves toward the tangent's slope" },
        { id: "fixed", text: "Stays fixed, since slope doesn't depend on h" },
      ],
      correctId: "toward",
      misconceptionFeedback: {
        steeper: "Watch m_sec in the readout as you drag h down: it falls toward m_tan.",
        fixed: "The secant's slope depends on both points, and h moves the second point.",
      },
      sceneHighlight: { preset: { h: 0.6, x: 1.2 }, note: "Drag h smaller and watch the rod tilt." },
    },
    {
      id: "meaning",
      prompt: "x is time in seconds and f is position in metres. What does f′(1.2) tell you?",
      options: [
        { id: "avg", text: "The car's average speed over the whole trip" },
        { id: "inst", text: "The car's speed at exactly t = 1.2 s" },
        { id: "pos", text: "Where the car is at t = 1.2 s" },
      ],
      correctId: "inst",
      misconceptionFeedback: {
        avg: "Average speed is a secant with a big gap. f′ is what the secants approach as the gap closes.",
        pos: "Position is f(1.2), the height of the curve. f′(1.2) is the steepness there.",
      },
    },
  ],
  i18nKeyPrefix: "lessons.derivative-secant",
} satisfies LessonInput;
