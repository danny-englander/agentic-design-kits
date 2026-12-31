import { test, expect, type Page } from '@playwright/test';

// Pages that turn in place (kit/pager.js), on the blog's index: the list and its pager are in
// [data-paged], and the featured post above them stays.

const pager = (page: Page) => page.getByRole('navigation', { name: 'Blog pages' });
const titles = (page: Page) => page.locator('.post-list-title a').allTextContents();

/** Mark this document, to tell later whether a full page load replaced it. */
const mark = (page: Page) => page.evaluate(() => void ((window as unknown as { marked: boolean }).marked = true));
const marked = (page: Page) => page.evaluate(() => (window as unknown as { marked?: boolean }).marked === true);

test('a page turns in place, and everything that names it follows', async ({ page }) => {
  await page.goto('/blog/');
  await mark(page);
  const first = await titles(page);
  await pager(page).getByRole('link', { name: 'Older' }).click();

  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  await expect(page).toHaveTitle(/^Blog · Page 2 · /);
  await expect(page.locator('h1')).toHaveText('Blog, page 2 of 2');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/blog\/page\/2\/$/);
  await expect(pager(page).getByRole('link', { name: 'Page 2 of 2' })).toHaveAttribute('aria-current', 'page');
  for (const title of await titles(page)) expect(first).not.toContain(title);

  await expect(page.locator('[data-paged]')).toBeFocused();
  await expect(page.locator('p[aria-live].sr-only')).toHaveText('Page 2 of 2');
  expect(await marked(page)).toBe(true);
});

test('it scrolls up to the top of the list, clear of the top bar', async ({ page }) => {
  await page.goto('/blog/');
  await pager(page).getByRole('link', { name: 'Older' }).click();
  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  const gap = () =>
    page.evaluate(() => {
      const list = document.querySelector('[data-paged]')!.getBoundingClientRect().top;
      return Math.round(list - document.querySelector('.topbar')!.getBoundingClientRect().bottom);
    });
  await expect.poll(gap).toBe(24);
});

test('Back returns to the same place on the page, and Forward turns it again', async ({ page }) => {
  await page.goto('/blog/');
  await mark(page);
  const first = await titles(page);
  await pager(page).scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(0);
  await pager(page).getByRole('link', { name: 'Older' }).click();
  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  const second = await titles(page);

  await page.goBack();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page).toHaveTitle(/^Blog · (?!Page)/);
  await expect.poll(() => titles(page)).toEqual(first);
  await expect(page.locator('h1')).toHaveText('Blog');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, -1);

  await page.goForward();
  await expect.poll(() => titles(page)).toEqual(second);
  expect(await marked(page)).toBe(true);
});

test('the keyboard turns the page, with no ring around the whole list', async ({ page }) => {
  await page.goto('/blog/');
  await pager(page).getByRole('link', { name: 'Older' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-paged]')).toBeFocused();
  await expect(page.locator('[data-paged]')).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('Tab');
  await expect(page.locator('.post-list-title a').first()).toBeFocused();
});

test('of two quick clicks, the last one counts', async ({ page }) => {
  await page.goto('/blog/');
  const first = await titles(page);
  let answer = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route('**/blog/page/2/', async (route) => {
    await held;
    await route.continue();
  });
  await pager(page).getByRole('link', { name: 'Older' }).click();
  await expect(page.locator('[data-paged]')).toHaveAttribute('aria-busy', 'true');
  await pager(page).getByRole('link', { name: 'Page 1 of 2' }).click();
  await expect(page.locator('[data-paged]')).not.toHaveAttribute('aria-busy');
  const arrived = page.waitForResponse('**/blog/page/2/');
  answer();
  await arrived;
  await page.waitForTimeout(200);
  await expect(page).toHaveURL(/\/blog\/$/);
  expect(await titles(page)).toEqual(first);
});

test('a page that can’t be fetched loads the ordinary way', async ({ page }) => {
  await page.goto('/blog/');
  await mark(page);
  await page.evaluate(() => void (window.fetch = () => Promise.reject(new Error('offline'))));
  await pager(page).getByRole('link', { name: 'Older' }).click();
  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  await expect(pager(page).getByRole('link', { name: 'Page 2 of 2' })).toHaveAttribute('aria-current', 'page');
  expect(await marked(page)).toBe(false);
});

test('a click for a new tab is left to the browser', async ({ page, context }) => {
  await page.goto('/blog/');
  const opened = context.waitForEvent('page');
  await pager(page).getByRole('link', { name: 'Older' }).click({ modifiers: ['ControlOrMeta'] });
  await expect(await opened).toHaveURL(/\/blog\/page\/2\/$/);
  await expect(page).toHaveURL(/\/blog\/$/);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the pager is ordinary links', async ({ page }) => {
    await page.goto('/blog/');
    await pager(page).getByRole('link', { name: 'Older' }).click();
    await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  });
});
