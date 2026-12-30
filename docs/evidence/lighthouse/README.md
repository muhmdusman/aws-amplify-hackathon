# Lighthouse (mobile)

Lighthouse 12, mobile form factor with its default simulated throttling (slow 4G, 4× CPU slowdown), against a local production build (`next build && next start`) on 30 December 2026. Each page was measured 3 times with `scripts/lighthouse-median.sh`; the JSON here is the median run by performance score. Chromium ran headless with software WebGL.

| Page | Performance (3 runs) | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 93 (93, 93, 93) | 100 | 100 | 100 | 3.2 s | 20 ms | 0 |
| `/learn` | 94 (94, 94, 94) | 100 | 100 | 100 | 3.0 s | 10 ms | 0 |
| `/search` | 96 (90, 96, 96) | 100 | 100 | 100 | 2.8 s | 40 ms | 0 |
| `/dashboard` | 94 (94, 94, 94) | 100 | 100 | 100 | 3.0 s | 40 ms | 0 |
| `/about` | 94 (94, 94, 94) | 100 | 100 | 100 | 3.0 s | 20 ms | 0 |
| `/learn/newtons-first-law` | 89 (87, 89, 89) | 100 | 100 | 100 | 3.8 s | 50 ms | 0 |
| `/learn/simple-pendulum` | 87 (85, 87, 88) | 100 | 100 | 100 | 3.8 s | 150 ms | 0 |
| `/lesson/limits-dt` | 87 (80, 87, 88) | 100 | 100 | 100 | 3.5 s | 230 ms | 0 |
| `/lesson/projectile-motion` | 82 (80, 82, 86) | 100 | 100 | 100 | 4.2 s | 230 ms | 0 |

What moved these numbers during the redesign:

- Tour pages first scored 70 to 75: three.js loaded as soon as the browser was idle, and mounting the scene blocked the main thread for about 0.8 s. The 2D canvas already draws every step, so three.js now loads after the first tap or key press, or after 6 s. Total blocking time fell from 460 to 780 ms to 50 to 150 ms.
- `/search` and `/dashboard` prefetched the code of every lesson they list, which delayed their own text on a slow connection. Those lists no longer prefetch; a lesson's code loads when it is opened.

These are lab numbers from one machine. They are not field data from real phones.
