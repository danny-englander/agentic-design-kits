import { expect, test } from '@playwright/test';

// Code sets its own weight, 400: under that, Source Code Pro is too thin. Axe measures color, not weight.
test('code is never lighter than regular, in a block or in a sentence', async ({ page }) => {
  for (const path of ['/components/', '/beautiful-code/', '/agentic-driven-development/']) {
    await page.goto(path);
    const light = await page
      .locator('pre, code, kbd, samp, .code-sample-file')
      .evaluateAll((els) =>
        els.filter((el) => Number(getComputedStyle(el).fontWeight) < 400).map((el) => el.outerHTML.slice(0, 80)),
      );
    expect(light, path).toEqual([]);
  }
});

test('code samples on Components are highlighted by Shiki, and a command line stays bold', async ({ page }) => {
  await page.goto('/components/');
  for (const text of ['@import "@agentic-design-kits/verdigris/tailwind.css"', '.card-grid { container-type']) {
    const sample = page.locator('pre.astro-code', { hasText: text });
    await expect(sample).toHaveCount(1);
    await expect(sample).toHaveAttribute('tabindex', '0');
  }
  await expect(page.locator('pre.pre--bar .pre-cmd').first()).toHaveCSS('font-weight', '600');
});
