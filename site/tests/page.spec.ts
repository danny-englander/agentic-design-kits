import { test, expect } from './fixtures';

// What the landing page promises: every kit, both install commands for each, and the
// theme toggle switching the page.

test('lists every kit, each linking to its demo', async ({ page }) => {
  await page.goto('/');
  const kits = page.locator('section[aria-labelledby="kits"] li');
  await expect(kits).toHaveCount(3);
  await expect(kits.getByRole('link', { name: 'See the demo: Swiss Minimal' })).toHaveAttribute('href', 'https://www.swissminimal.ch');
  await expect(kits.getByRole('link', { name: 'See the demo: Verdigris' })).toHaveAttribute('href', 'https://www.verdigris.ch');
  await expect(kits.getByRole('link', { name: 'See the demo: Kernel Mono' })).toHaveAttribute('href', 'https://kernelmono.agenticdesignkits.com');
});

test('gives the npm and skills commands for each kit', async ({ page }) => {
  await page.goto('/');
  const install = page.locator('section[aria-labelledby="install"]');
  for (const pkg of ['swiss-minimal', 'verdigris', 'kernel-mono']) {
    await expect(install).toContainText(`npm i @agentic-design-kits/${pkg}`);
    await expect(install).toContainText(`npx skills add danny-englander/agentic-design-kits --skill ${pkg}`);
  }
});

test('the theme toggle switches to dark and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: /dark theme/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('a kit card shows its mark, and its button is its one link', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('section[aria-labelledby="kits"] .card');
  for (const [i, name] of ['Swiss Minimal', 'Verdigris', 'Kernel Mono'].entries()) {
    const card = cards.nth(i);
    await expect(card.getByRole('heading', { level: 3 })).toHaveText(name);
    // The mark is drawn (a kit added to kits.ts without one would get an empty tile), and hidden
    // from screen readers, which have the name.
    await expect(card.locator('.kit-mark path')).toHaveCount(1);
    await expect(card.locator('.kit-mark')).toHaveAttribute('aria-hidden', 'true');
    // One stop for the keyboard, and the text stays selectable.
    await expect(card.getByRole('link')).toHaveCount(1);
  }
});

test('a link preview gets the share card, at its full address', async ({ page, request }) => {
  await page.goto('/');
  const og = (property: string) => page.locator(`meta[property="og:${property}"]`);
  await expect(og('image')).toHaveAttribute('content', 'https://www.agenticdesignkits.com/share-light.png');
  await expect(og('url')).toHaveAttribute('content', 'https://www.agenticdesignkits.com/');
  await expect(og('title')).toHaveAttribute('content', 'Agentic Design Kits');
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  // The card itself is served from the site, at 1200 × 630.
  const card = await request.get('/share-light.png');
  expect(card.ok()).toBe(true);
  const png = await card.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test('shows what every kit has, with the number of components from the docs, rounded down', async ({ page }) => {
  const { readFileSync } = await import('node:fs');
  const count = (path: string) => (readFileSync(new URL(path, import.meta.url), 'utf8').match(/^## /gm) ?? []).length;
  const components = `${Math.floor(count('../../COMPONENTS.md') / 10) * 10}+ components`;
  await page.goto('/');
  const section = page.locator('section[aria-labelledby="kit-features"]');
  await expect(section.locator('.card')).toHaveCount(6);
  await expect(section).toContainText(components);
  // Each card has a button for each kit's page, named with the card's title.
  await expect(section.getByRole('link', { name: `SM: See them in Swiss Minimal, ${components}` })).toHaveAttribute(
    'href',
    'https://www.swissminimal.ch/components/',
  );
  await expect(section.getByRole('link', { name: 'VG: See them in Verdigris, Elegant galleries' })).toHaveAttribute(
    'href',
    'https://www.verdigris.ch/gallery/',
  );
  await expect(section.getByRole('link', { name: 'KM: See them in Kernel Mono, Elegant galleries' })).toHaveAttribute(
    'href',
    'https://kernelmono.agenticdesignkits.com/gallery/',
  );
  await expect(section.getByRole('link', { name: 'KM: See it in Kernel Mono, Beautiful code' })).toHaveAttribute(
    'href',
    'https://kernelmono.agenticdesignkits.com/beautiful-code/',
  );
  await expect(section.getByRole('link')).toHaveCount(18);
});

test('every button to another site ends with ↗, and none within the page does', async ({ page }) => {
  await page.goto('/');
  const buttons = page.locator('main :is(.btn, .btn-outline)');
  const count = await buttons.count();
  expect(count).toBeGreaterThan(10);
  for (let i = 0; i < count; i++) {
    const b = buttons.nth(i);
    const href = (await b.getAttribute('href')) ?? '';
    const external = /^https?:/.test(href);
    await expect(b.locator('.ext-arrow'), href).toHaveCount(external ? 1 : 0);
  }
});

test('a demo link carries the theme the visitor picked, and only then', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const opened: string[] = [];
  await page.route(/https:\/\/www\.(swissminimal|verdigris)\.ch\/.*/, (route) => {
    opened.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '<p>demo</p>' });
  });
  const open = async (name: string) => {
    await page.goto('/');
    await page.getByRole('link', { name }).click();
    await page.waitForURL(/(swissminimal|verdigris)\.ch/);
    return opened.at(-1);
  };
  // No choice made: a plain link.
  expect(await open('VG: See it in Verdigris, Beautiful code')).toBe('https://www.verdigris.ch/beautiful-code/');
  // Dark picked with the toggle: the demo is told.
  await page.goto('/');
  await page.getByRole('button', { name: /dark theme/i }).click();
  expect(await open('SM: See it in Swiss Minimal, Beautiful code')).toBe('https://www.swissminimal.ch/beautiful-code/?theme=dark');
});

test('the infinity sign keeps flowing, and never moves with Reduce Motion on', async ({ page }) => {
  const d = () => page.locator('.hero-art path').first().getAttribute('d');
  // The config turns Reduce Motion on for every test; this one needs it off first.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  let previous = await d();
  for (const _ of [1, 2]) {
    await expect.poll(d).not.toBe(previous);
    previous = await d();
  }
  await page.waitForTimeout(6000);
  await expect.poll(d).not.toBe(await d());

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const still = await d();
  await page.waitForTimeout(1000);
  expect(await d()).toBe(still);
});

test('each kit has a prompt to copy, and Copy prompt puts it on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  for (const name of ['Swiss Minimal', 'Verdigris', 'Kernel Mono']) {
    await page.getByRole('button', { name: `Copy prompt for ${name}` }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Prompt copied.' })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(`Start a new Astro site with the ${name} design kit.`);
  }
});
