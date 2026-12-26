import { test, expect, type Page } from '@playwright/test';

// The banner under the top bar (Banner.astro, kit/banner.js), which the Components page shows.
// The page's axe scan (a11y.spec.ts) covers its contrast and names.

const KEY = 'kernel-mono-demo:banner-dismissed';
const banner = (page: Page) => page.getByRole('region', { name: 'Announcement' });
const dismiss = (page: Page) => page.getByRole('button', { name: 'Dismiss announcement' });

test('sits right under the top bar and scrolls away with the page', async ({ page }) => {
  await page.goto('/components');
  const bar = (await page.locator('.topbar').boundingBox())!;
  expect((await banner(page).boundingBox())!.y).toBeCloseTo(bar.y + bar.height, 0);
  await page.evaluate(() => scrollTo(0, 600));
  await expect(banner(page)).not.toBeInViewport();
});

test('a page with no message has no banner', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.banner')).toHaveCount(0);
});

test('stays closed after a reload, and its entry shows it again', async ({ page }) => {
  await page.goto('/components');
  await dismiss(page).click();
  await expect(banner(page)).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.banner')).toBeHidden();
  await page.getByRole('button', { name: 'Show it again' }).click();
  await expect(banner(page)).toBeVisible();
});

test('shows again for a new message', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'An older message.'), KEY);
  await page.goto('/components');
  await expect(banner(page)).toBeVisible();
});

test('a closed banner is hidden before the page’s script files run', async ({ page }) => {
  await page.goto('/components');
  await dismiss(page).click();
  await page.route(/\.js(\?|$)/, () => {});
  await page.goto('/components', { waitUntil: 'commit' });
  await expect(page.locator('.banner')).toBeAttached();
  await expect(page.locator('.banner')).toBeHidden();
});

test('closing it from the keyboard moves focus to the page, and Tab carries on from there', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('link', { name: 'See how it works' }).focus();
  await page.keyboard.press('Tab');
  await expect(dismiss(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('main') !== null)).toBe(true);
});

test('closes when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
  });
  await page.goto('/components');
  await dismiss(page).click();
  await expect(banner(page)).toHaveCount(0);
});

test('is out of reach while the menu is open', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('button', { name: /^Menu/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-menu', 'open');
  expect(await page.locator('.banner').evaluate((el) => el.closest('[inert]') !== null)).toBe(true);
});

test('fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/components');
  const box = (await banner(page).boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  const x = (await dismiss(page).boundingBox())!;
  expect(Math.min(x.width, x.height)).toBeGreaterThanOrEqual(44);
});

test('the X sits in a true circle', async ({ page }) => {
  await page.goto('/components');
  const ring = await dismiss(page).evaluate((el) => {
    const { width, height, borderRadius, borderTopWidth } = getComputedStyle(el, '::before');
    return { width, height, borderRadius, borderTopWidth };
  });
  expect(ring).toEqual({ width: '28px', height: '28px', borderRadius: '50%', borderTopWidth: '2px' });
});
