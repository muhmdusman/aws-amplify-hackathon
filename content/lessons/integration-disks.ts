import type { LessonInput } from "@/lib/schema/lesson";

const NCP_MATHS = "National Curriculum of Pakistan 2022-23, Mathematics Grades 9-12 (NCC / FBISE)";

export const integrationDisks: LessonInput = {
  id: "integration-disks",
  slug: "integration-disks",
  wave: 1,
  status: "built",
  title: "Integration: fill a vase with disks",
  summary:
    "Slice a vase into thin disks and add up their volumes. More slices, better estimate, until the sum locks onto the integral.",
  gradeBand: "12",
  subject: "maths",
  concepts: ["definite integral", "Riemann sum", "volume of revolution", "disk method", "midpoint rule", "limit of a sum"],
  prerequisites: ["limits-dt"],
  difficulty: 3,
  durationMin: 8,
  curriculumRefs: [
    { document: NCP_MATHS, grade: "12", chapter: "Integration", slo: "M-12-A-60: State the definition of the definite integral", page: 30 },
    { document: NCP_MATHS, grade: "12", chapter: "Integration", slo: "M-12-A-67: Demonstrate the trapezium rule to estimate a definite integral", page: 31 },
    { document: NCP_MATHS, grade: "12", chapter: "Integration", slo: "M-12-A-80: Apply integration to real-life problems (extends to volumes of revolution)", page: 38 },
  ],
  sources: [
    { title: "OpenStax Calculus Vol. 1, §6.2 Determining Volumes by Slicing", url: "https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing", usedFor: "Disk method V = π ∫ r(x)² dx" },
    { title: "OpenStax Calculus Vol. 1, §5.1 Approximating Areas", url: "https://openstax.org/books/calculus-volume-1/pages/5-1-approximating-areas", usedFor: "Left, right and midpoint Riemann sums" },
    { title: "Paul's Online Math Notes, Calculus I: Volumes of Solids of Revolution (Disk/Ring)", url: "https://tutorial.math.lamar.edu/Classes/CalcI/VolumeWithRings.aspx", usedFor: "Worked disk-method examples to cross-check the exact volume" },
  ],
  simplifications: ["Perfectly round vase", "Units are arbitrary", "Glass thickness ignored"],
  template: "graph-3d",
  scene: "disks",
  hook: {
    question: "How much water fits in this vase? There's no formula for a vase… or is there?",
    context: "Cut it into n thin disks. Each one is a short cylinder with volume π r² Δx. Add them up.",
    initialCamera: { position: [2, 4.5, 11.5], target: [2, 0, 0] },
    brokenPreset: { n: 4, rule: 0 },
  },
  predict: {
    prompt: "You keep adding more and thinner disks. The total volume of all the disks will…",
    options: [
      { id: "grow", text: "Keep growing forever, because there are more disks" },
      { id: "settle", text: "Settle toward one number: the vase's true volume" },
      { id: "shrink", text: "Shrink toward 0, because each disk gets thinner" },
    ],
    correctId: "settle",
    revealExplanation:
      "More disks, but each is thinner (Δx = 4/n). The two effects balance and the sum settles on π∫r(x)²dx = 172π/15 ≈ 36.02. That settling value is the definite integral.",
  },
  controls: [
    { kind: "range", id: "n", label: "Number of disks", symbolLatex: "n", min: 1, max: 80, step: 1, default: 4, unit: "", scale: "linear", safeRange: [1, 80], description: "How many slices the vase is cut into.", decimals: 0 },
    {
      kind: "choice",
      id: "rule",
      label: "Where to measure each radius",
      symbolLatex: "x_i^{*}",
      options: [
        { value: 0, label: "Left edge" },
        { value: 1, label: "Midpoint" },
        { value: 2, label: "Right edge" },
      ],
      default: 0,
      unit: "",
      safeRange: [0, 2],
      description: "Which point in each slice sets that disk's radius.",
    },
  ],
  outputs: [
    { id: "vn", label: "Sum of disk volumes", symbolLatex: "V_n", unit: "", decimals: 3, displayScale: 1 },
    { id: "vex", label: "Exact volume", symbolLatex: "V", unit: "", decimals: 3, displayScale: 1 },
    { id: "err", label: "Error", symbolLatex: "\\varepsilon", unit: "%", decimals: 3, displayScale: 100 },
  ],
  equation: {
    latexTemplate:
      "\\bind{vn}{V_n} = \\sum_{i=1}^{\\bind{n}{n}} \\pi\\, r(x_i^{*})^2\\,\\frac{4}{\\bind{n}{n}} \\;\\xrightarrow{\\;n\\,\\to\\,\\infty\\;}\\; \\pi\\!\\int_0^4 r(x)^2\\,dx = \\bind{vex}{V}",
    valuesTemplate: "V_{ {{n}} } = {{vn}},\\quad V = \\tfrac{172\\pi}{15} = {{vex}},\\quad \\varepsilon = {{err}}\\%",
    spoken:
      "V n equals the sum from i equals 1 to n of pi times r of x i star squared times 4 over n. As n goes to infinity this becomes pi times the integral from 0 to 4 of r of x squared d x, which is V.",
    bindings: [
      { token: "vn", outputId: "vn" },
      { token: "vex", outputId: "vex" },
      { token: "err", outputId: "err" },
      { token: "n", controlId: "n" },
    ],
  },
  explain: {
    intuition:
      "Each disk is a cylinder: area of its circle times its thickness. Thin disks follow the curved wall closely, so the stepped shape hugs the real vase.",
    keyIdea:
      "The profile is r(x) = 1 + x(4 − x)/4. Doubling n cuts the midpoint error to about a quarter. That fast settling is why integrals can be computed at all.",
  },
  challenge: {
    prompt: "Estimate the vase's volume to within 0.1% using as few disks as you can.",
    targetMetric: "err",
    comparator: "below",
    targetValue: 0.001,
    tolerance: 0,
    holdSeconds: 0.8,
    hints: [
      "Adding disks helps, but so does where you measure each radius. Compare the midpoint rule with the left edge.",
      "With the midpoint rule, about 16 disks are enough. The left edge needs about 22 for this vase.",
    ],
    winMessage: "Within 0.1%. You computed an integral by adding cylinders.",
    presetOnStart: { n: 4, rule: 0 },
  },
  check: [
    {
      id: "left",
      prompt: "On the first half of the vase the radius grows. A left-edge disk takes its radius from the slice's left side. So on that half, each disk is…",
      options: [
        { id: "small", text: "A little too small" },
        { id: "big", text: "A little too big" },
        { id: "exact", text: "Exactly right" },
      ],
      correctId: "small",
      misconceptionFeedback: {
        big: "The left side of a growing slice is its narrowest point, so the disk is too thin. (On the shrinking half it's the other way round.)",
        exact: "A flat-sided disk can't match a curved wall exactly. Only the limit is exact.",
      },
      sceneHighlight: { preset: { n: 6, rule: 0 }, note: "Left edge, 6 disks: compare each disk with the wall." },
    },
    {
      id: "meaning",
      prompt: "What does the integral π∫ r(x)² dx (from 0 to 4) add up?",
      options: [
        { id: "circles", text: "Circle areas along the axis, each times a tiny thickness" },
        { id: "outline", text: "The length of the vase's outline" },
        { id: "surface", text: "The area of the glass surface" },
      ],
      correctId: "circles",
      misconceptionFeedback: {
        outline: "Length would need √(1 + r′(x)²). π r² is an area, and area times thickness is volume.",
        surface: "Surface area uses the circumference 2πr, not the circle area πr².",
      },
    },
    {
      id: "double",
      prompt: "If every radius of the vase were doubled, its volume would…",
      options: [
        { id: "x2", text: "Double" },
        { id: "x4", text: "Become four times bigger" },
        { id: "same", text: "Stay the same" },
      ],
      correctId: "x4",
      misconceptionFeedback: {
        x2: "Each disk's volume uses r², and (2r)² = 4r². So every disk, and the total, becomes 4 times bigger.",
        same: "Wider disks hold more. Volume grows with r².",
      },
    },
  ],
  i18nKeyPrefix: "lessons.integration-disks",
};
