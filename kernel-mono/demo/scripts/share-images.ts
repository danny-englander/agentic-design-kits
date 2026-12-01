// Draws the site's share cards, the picture a link preview shows, at 1200×630:
// public/share-light.png and public/share-dark.png. The name as the home page's slab: "Kernel"
// on the slab and "Mono" on its mark, in the kit's typeface and colors.
//   npm run share-images
// Run it again after changing the name, the line under it or the colors.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const dataUrl = (path: string, type: string) =>
  `data:${type};base64,${readFileSync(new URL(path, import.meta.url)).toString('base64')}`;
const font = dataUrl('../../fonts/MartianMono-VF.woff2', 'font/woff2');

// The slab's colors from tokens.json: black with yellow in light, yellow with black in dark.
const themes = {
  light: { slab: '#0b0b0b', ink: '#ffffff', mark: '#f7d117', markInk: '#0b0b0b' },
  dark: { slab: '#f7d117', ink: '#0b0b0b', mark: '#0b0b0b', markInk: '#f7d117' },
};

const card = ({ slab, ink, mark, markInk }: (typeof themes)['light']) => `<!doctype html>
<style>
  @font-face { font-family: "Martian Mono"; src: url(${font}) format("woff2"); font-weight: 100 800; font-stretch: 75% 112.5%; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; display: flex; flex-direction: column; justify-content: space-between;
         padding: 72px; background: ${slab}; color: ${ink}; font-family: "Martian Mono", monospace; }
  .label { font-size: 26px; font-weight: 600; color: ${mark}; }
  h1 { font-size: 150px; font-weight: 800; font-stretch: 112.5%; line-height: 0.96; letter-spacing: -0.04em; }
  h1 span { display: inline-block; margin-top: 4px; padding: 2px 18px 8px; background: ${mark}; color: ${markInk}; }
  .foot { display: flex; flex-direction: column; gap: 6px; font-size: 24px; }
</style>
<p class="label">Design kit 03</p>
<h1>Kernel<br><span>Mono</span></h1>
<div class="foot"><p>A design kit your AI agent can implement.</p><p>kernelmono.agenticdesignkits.com</p></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, colors] of Object.entries(themes)) {
  await page.setContent(card(colors));
  await page.evaluate(() => document.fonts.ready);
  const path = new URL(`../public/share-${name}.png`, import.meta.url).pathname;
  await page.screenshot({ path });
  console.log(`Wrote public/share-${name}.png`);
}
await browser.close();
