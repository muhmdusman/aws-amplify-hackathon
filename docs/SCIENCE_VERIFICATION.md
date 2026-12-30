# Science Verification

Each formula used by a playable lesson, its sources (all URLs returned HTTP 200 on 2026-12-29), and the automated test that checks the code against it.

| Lesson | Formula / fact | Sources | Test (`npm test`) |
|---|---|---|---|
| All physics | g = 9.80665 m/s² (exact, conventional); UI shows 9.81 | [NIST CODATA g_n](https://physics.nist.gov/cgi-bin/cuu/Value?gn); NCP SLO P-09-B-10 uses 9.8 | `projectile` suite uses `G0` |
| Limits via Δt | Circular orbit v = √(GM/r), E = −GM/2r, period 2π√(r³/GM) | [OpenStax UP1 §13.4](https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy) | "starts with the exact circular energy", "period is 2π" |
| Limits via Δt | Euler is first order (error ∝ Δt), RK4 fourth order | [OpenStax Calc 2 §4.2](https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods); [OpenStax Calc 1 §2.2](https://openstax.org/books/calculus-volume-1/pages/2-2-the-limit-of-a-function) | ratio 1.7–2.3 when Δt halves (Euler); 12–20 (RK4) |
| Limits via Δt | Explicit Euler gains energy on orbits; semi-implicit stays bounded | OpenStax Calc 2 §4.2; Fiedler, [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) | energy drift > 50% (Euler) vs < 1% (semi-implicit) over 5 laps |
| Projectile | R = v² sin 2θ / g, H = v² sin²θ / 2g, T = 2v sinθ / g; 45° max; complementary angles tie | [OpenStax UP1 §4.3](https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion); NCP P-11-B-05 | closed forms to 10 d.p.; RK4 to 3 d.p. |
| Projectile | Linear drag a = −g ŷ − k v; closed-form x(t), y(t); drag lowers optimum angle | [OpenStax UP1 §6.4](https://openstax.org/books/university-physics-volume-1/pages/6-4-drag-force-and-terminal-speed); NCP P-11-B-06 | RK4 vs closed form to 6 d.p.; best angle 38.5° at k = 0.3, v = 20 |
| Derivative | f′(x) = lim (f(x+h) − f(x))/h; forward-difference error O(h); f = ¼x³ − x + 1 ⇒ f′ = ¾x² − 1 | [OpenStax Calc 1 §3.1](https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative); [Paul's Notes](https://tutorial.math.lamar.edu/Classes/CalcI/DefnOfDerivative.aspx) | error ratio 1.8–2.2 when h halves |
| Integration | V = π∫ r(x)² dx; vase r = 1 + x(4 − x)/4 on [0,4] ⇒ V = 172π/15 ≈ 36.024 (hand-derived: π(4 + 16/3 + 32/15)) | [OpenStax Calc 1 §6.2](https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing); [§5.1](https://openstax.org/books/calculus-volume-1/pages/5-1-approximating-areas); [Paul's Notes](https://tutorial.math.lamar.edu/Classes/CalcI/VolumeWithRings.aspx) | midpoint O(1/n²) ratio 3.6–4.4; left-rule O(1/n) on half vase |
| Sandbox | θ″ = −(g/L) sin θ − cθ′; small-angle T = 2π√(L/g) | [OpenStax UP1 §15.4](https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums); [§15.1](https://openstax.org/books/university-physics-volume-1/pages/15-1-simple-harmonic-motion) | measured period within 0.1% |
| Sandbox | Positive damping removes energy; negative adds it | [OpenStax UP1 §15.5](https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations) | energy < 10% after 10 s (c = 0.3); > 5× (c = −0.3) |

Every challenge hint is also tested: `src/lessons/__tests__/lessons.test.ts` → "challenge hints are true". This test caught one false hint (plain Euler at Δt = 0.002 s was claimed to fix the pendulum; it stays ~3% off), which was rewritten before release.
