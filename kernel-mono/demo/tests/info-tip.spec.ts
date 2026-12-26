import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The info tip (InfoTip.astro, kit/info-tip.js), under Feedback on the Components page.

const button = (page: Page) => page.getByRole('button', { name: 'About export size' });
const message = (page: Page) => page.locator('#tip-export-size');

test('the message shows on hover, stays while the pointer is on it, and hides after', async ({ page }) => {
  await page.goto('/components');
  await expect(message(page)).toBeHidden();
  await button(page).hover();
  await expect(message(page)).toBeVisible();
  await message(page).hover();
  await page.waitForTimeout(400);
  await expect(message(page)).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(message(page)).toBeHidden();
});

test('a click keeps it open after the pointer leaves, and a second click closes it', async ({ page }) => {
  await page.goto('/components');
  await button(page).hover();
  await expect(message(page)).toBeVisible();
  await button(page).click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  await expect(message(page)).toBeVisible();
  await button(page).click();
  await expect(message(page)).toBeHidden();
});

test('keyboard focus opens it, and Escape or moving on closes it', async ({ page }) => {
  await page.goto('/components');
  await button(page).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(message(page)).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(button(page)).toBeFocused();
  await expect(message(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(message(page)).toBeHidden();
  await expect(button(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(message(page)).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(message(page)).toBeHidden();
});

test('screen readers get the message with the button', async ({ page }) => {
  await page.goto('/components');
  await expect(button(page)).toHaveAccessibleDescription('Up to 20 MB for each file. Larger ones are split into parts.');
});

test('Escape closes the message and leaves the menu open', async ({ page }) => {
  await page.goto('/components');
  // Put an info tip in the panel, as a site might.
  await page.evaluate(() => {
    const tip = document.querySelector('.info-tip')!;
    document.querySelector('.panel-inner')!.append(tip);
  });
  await page.getByRole('button', { name: /^Menu/ }).click();
  await button(page).click();
  await expect(message(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(message(page)).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-menu', 'open');
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } });

  test('a tap opens it on screen, and a tap on the “i” or elsewhere closes it', async ({ page }) => {
    await page.goto('/components');
    await button(page).tap();
    await expect(message(page)).toBeVisible();
    await page.waitForTimeout(400);
    await expect(message(page)).toBeVisible();
    const box = (await message(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(16);
    expect(box.x + box.width).toBeLessThanOrEqual(320 - 16);
    await button(page).tap();
    await expect(message(page)).toBeHidden();

    await button(page).tap();
    await expect(message(page)).toBeVisible();
    await page.getByRole('heading', { name: 'Info tip', exact: true }).tap();
    await expect(message(page)).toBeHidden();
  });

  test('opens above when there is no room under it', async ({ page }) => {
    await page.goto('/components');
    // Bring the "i" to just over the fixed bottom bar.
    await button(page).evaluate((el) => {
      const bar = document.querySelector('.bottom-bar')!.getBoundingClientRect().top;
      scrollBy({ top: el.getBoundingClientRect().bottom - bar + 10, behavior: 'instant' });
    });
    await button(page).tap();
    await expect(message(page)).toBeVisible();
    expect((await message(page).boundingBox())!.y).toBeLessThan((await button(page).boundingBox())!.y);
  });
});

for (const theme of ['light', 'dark'] as const) {
  test(`an open message has no accessibility violations in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/components');
    await button(page).click();
    await expect(message(page)).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const results = await new AxeBuilder({ page }).include('.info-tip').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  });
}
