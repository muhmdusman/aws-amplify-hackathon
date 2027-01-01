# Lessons in Urdu and Spanish

Contact sheets of every step on a phone (390 × 844) and, for The simple pendulum in Urdu, a desktop (1440 × 900). Taken on the deployed preview of [pull request #6](https://github.com/muhmdusman/aws-amplify-hackathon/pull/6) (`https://pr-6-3gcl--nodal.amplify.app`, commit `0497edc`, 30 December 2026) with `node scripts/shoot-tours.mjs <preview>/<lang> <dir> <slugs…>`: 100 screenshots, 0 console errors, 0 page errors.

| File | What it shows |
| --- | --- |
| `ur-speed-distance-time-phone.jpg`, `ur-area-and-volume-phone.jpg` | Urdu, right to left: lesson text, buttons and scene labels in Urdu, with numbers and units such as "10 m/s" in reading order |
| `ur-simple-pendulum-desktop.jpg` | Urdu on a desktop: labels "0.1 kg", "2 kg" and "0.5 m ڈوری" read correctly after the fix in D-30 |
| `es-speed-distance-time-phone.jpg`, `es-area-and-volume-phone.jpg` | Spanish |

The Urdu and Spanish end-to-end tests (`e2e/languages.spec.ts`) also passed on that preview: right-to-left layout, translated labels and readouts, every step working, the language menu switching to the same page and back, and the lessons list in Spanish.
