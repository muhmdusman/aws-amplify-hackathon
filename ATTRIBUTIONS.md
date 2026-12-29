# Attributions

Nodal is Apache-2.0. It uses these open-source packages and assets (all fetched at build time; nothing is loaded from third-party servers at runtime).

| Component | License | Use |
|---|---|---|
| Next.js, React | MIT | App framework |
| three.js | MIT | 3D rendering |
| @react-three/fiber, @react-three/drei | MIT | React bindings for three.js; OrbitControls and Line helpers |
| KaTeX (incl. KaTeX fonts) | MIT (fonts: SIL OFL 1.1) | Equation typesetting |
| zod | MIT | Lesson and share-link validation |
| zustand | MIT | Lesson state |
| fuse.js | Apache-2.0 | Fuzzy search |
| Tailwind CSS | MIT | Styling |
| @aws-amplifygen3/* | Apache-2.0 (per package metadata) | Amplify backend client and Next.js adapter |
| Atkinson Hyperlegible Next (Braille Institute) | SIL OFL 1.1 | Body font, self-hosted via next/font |
| Bricolage Grotesque | SIL OFL 1.1 | Display font, self-hosted via next/font |

## Design references

- **Watermelon UI** (https://ui.watermelon.sh, MIT, © WatermelonCorp): component catalogue searched through its MCP server for stepper, slider and command-search patterns. No Watermelon source is copied into this repo yet; Nodal's components are written from scratch to avoid the `motion` dependency on lesson pages. If a Watermelon file is added later, it will keep its MIT notice here and in the file header.
- "Fix Your Timestep!" by Glenn Fiedler: the fixed-timestep accumulator pattern.

## Content sources

Formulas and explanations are paraphrased from OpenStax (CC BY 4.0), Paul's Online Math Notes, and NIST. Every lesson lists its sources in the app (`/about`) and in its data file.
