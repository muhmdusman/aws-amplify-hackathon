import { chromium } from "playwright";
const mark = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  ${pad ? `<rect width="32" height="32" fill="#13315c"/>` : `<rect width="32" height="32" rx="8" fill="#13315c"/>`}
  <g transform="${pad ? "translate(16 16) scale(0.72) translate(-16 -16)" : ""}">
    <path d="M4 16c3-9 9-9 12 0s9 9 12 0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M4 16c3 9 9 9 12 0s9-9 12 0" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16" cy="16" r="3.4" fill="#ffd23f" stroke="#2a2100" stroke-width="1.2"/>
  </g>
</svg>`;
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [["icon-192.png", 192, false], ["icon-512.png", 512, false], ["maskable-512.png", 512, true], ["apple-touch-icon.png", 180, true]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${mark(pad).replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: true });
}
await browser.close();
console.log("ok");
