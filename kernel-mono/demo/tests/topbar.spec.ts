import { test, expect } from '@playwright/test';

// The site name in the top bar links home on a site with more than one page.

test('the site name links home, and says so on the home page', async ({ page }) => {
  await page.goto('/forms');
  const home = page.locator('.topbar').getByRole('link', { name: 'geek out on Monospace' });
  await expect(home).not.toHaveAttribute('aria-current', /.+/);
  await home.click();
  await expect(page).toHaveURL('/');
  await expect(home).toHaveAttribute('aria-current', 'page');
});

// The bar is on every page, so buttons that don't fit would make them all scroll sideways.
for (const { name, width, text } of [
  { name: 'at 320px', width: 320, text: 16 },
  { name: 'at 375px with larger text', width: 375, text: 20 },
]) {
  test(`the top bar fits ${name}, and the open menu starts below it`, async ({ playwright, baseURL }) => {
    // The browser's own text size setting, which only a launch option can change: media queries follow it.
    const browser = await playwright.chromium.launch({ args: [`--blink-settings=defaultFontSize=${text}`] });
    try {
      const page = await browser.newPage({ baseURL, viewport: { width, height: 800 }, reducedMotion: 'reduce' });
      for (const path of ['/gallery', '/']) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBe(0);
      }
      await page.locator('.burger').click();
      const bar = (await page.locator('.topbar').boundingBox())!;
      await expect.poll(async () => (await page.locator('.panel').getByText('Menu').first().boundingBox())!.y).toBeGreaterThan(bar.y + bar.height);
    } finally {
      await browser.close();
    }
  });
}
