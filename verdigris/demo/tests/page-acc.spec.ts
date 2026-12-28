import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Links that open an accordion, and "Copy link" (PageAccordion.astro, kit/page-acc.js), on the
// Components page and on Agentic Driven Development.

const delivery = (page: Page) => page.locator('#delivery-times');
const copyButton = (page: Page) => page.getByRole('button', { name: 'Copy link: Delivery times' });

test('a link from elsewhere arrives with the accordion open and clear of the top bar', async ({ page }) => {
  await page.goto('/components/#delivery-times');
  await expect(delivery(page)).toHaveAttribute('open', '');
  await expect(delivery(page).locator('summary')).toBeInViewport();
  await expect
    .poll(async () => {
      const bar = await page.locator('.topbar').boundingBox();
      const acc = await delivery(page).boundingBox();
      return acc!.y - (bar!.y + bar!.height);
    })
    .toBeGreaterThanOrEqual(0);
  // Only the one linked to.
  await expect(page.locator('#filter-by-category')).not.toHaveAttribute('open');
});

test('without a link to it, an accordion starts closed', async ({ page }) => {
  await page.goto('/components/');
  await expect(delivery(page)).not.toHaveAttribute('open');
});

test('a link on the same page opens it, and opens it again after it was closed', async ({ page }) => {
  await page.goto('/components/');
  const link = page.getByRole('link', { name: 'open it from here' });
  await link.click();
  await expect(delivery(page)).toHaveAttribute('open', '');
  await delivery(page).locator('summary').click();
  await expect(delivery(page)).not.toHaveAttribute('open');
  await link.click();
  await expect(delivery(page)).toHaveAttribute('open', '');
});

test('a new #id in the address bar opens it, and so does the id of something inside it', async ({ page }) => {
  await page.goto('/components/');
  await delivery(page).locator('.page-acc-body p').evaluate((p) => (p.id = 'abroad'));
  await page.evaluate(() => (location.hash = 'abroad'));
  await expect(delivery(page)).toHaveAttribute('open', '');
});

test('Copy link copies an address that opens the accordion, and says so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components/');
  await delivery(page).locator('summary').click();
  await copyButton(page).click();
  await expect(copyButton(page)).toHaveText('Link copied');
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toHaveCount(1);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(new URL('/components/#delivery-times', page.url()).href);
  await expect(copyButton(page)).toHaveText('Copy link', { timeout: 4000 });

  await page.goto('/');
  await page.goto(copied);
  await expect(delivery(page)).toHaveAttribute('open', '');
});

test('with no clipboard, the link goes in the address bar', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/components/');
  await delivery(page).locator('summary').click();
  await copyButton(page).click();
  await expect(copyButton(page)).toHaveText('Link is in the address bar');
  await expect(page).toHaveURL(/\/components\/#delivery-times$/);
});

test('a row of filters has no Copy link', async ({ page }) => {
  await page.goto('/components/');
  await expect(page.locator('#filter-by-category [data-copy-accordion]')).toHaveCount(0);
});

test('the link to Restyling on Agentic Driven Development opens it', async ({ page }) => {
  await page.goto('/agentic-driven-development/#restyle');
  await expect(page.locator('#restyle')).toHaveAttribute('open', '');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no accessibility problems with it open, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/components/#delivery-times');
    await expect(copyButton(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('#delivery-times')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(violations).toEqual([]);
  });
}
