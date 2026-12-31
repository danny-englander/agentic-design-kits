import { test, expect } from '@playwright/test';

// The blog: PostFeature, PostList and the Pager on the index; PostHeader, the post body and PostNav on each post.

/** The featured post, the newest, which opens every page of the index. */
async function expectFeature(page: import('@playwright/test').Page) {
  const title = 'Fitting wide letters on a small phone';
  const feature = page.locator('.post-feature');
  await expect(feature.locator('.post-feature-title')).toHaveText(title);
  await expect(feature.getByRole('link', { name: `Read post: ${title}` })).toHaveAttribute('href', '/blog/fitting-wide-letters-on-a-small-phone/');
  // Its Terminal shows the post's first paragraph.
  await expect(feature.locator('.terminal-out')).toContainText('A label nobody could see');
}

test('the index opens with the newest post, then lists five of the rest, newest first', async ({ page }) => {
  await page.goto('/blog');
  await expectFeature(page);
  const titles = page.locator('.post-list-title a');
  await expect(titles).toHaveText([
    'When a y hits an i →',
    'The one drawing that keeps moving →',
    'The slab trades places in the dark →',
    'Why the ligatures are off →',
    'Titles get wider, text does not →',
  ]);
  await expect(titles.first()).toHaveAttribute('href', '/blog/when-a-y-hits-an-i/');
  // The arrow is for the eye: screen readers get the title alone.
  await expect(page.getByRole('link', { name: 'Why the ligatures are off', exact: true })).toBeVisible();
  await expect(page.locator('.post-list time').first()).toHaveAttribute('datetime', '2026-12-29');
});

test('the pager leads to page 2, which keeps the feature and lists the older posts', async ({ page }) => {
  await page.goto('/blog');
  const pager = page.getByRole('navigation', { name: 'Blog pages' });
  await expect(pager.getByRole('link', { name: 'Page 1 of 2' })).toHaveAttribute('aria-current', 'page');
  await expect(pager.locator('[rel="prev"]')).toHaveCount(0);
  await pager.getByRole('link', { name: 'Older' }).click();

  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  await expect(page).toHaveTitle('Blog · Page 2 · Kernel Mono');
  await expectFeature(page);
  await expect(page.locator('.post-list-title a')).toHaveText([
    'Icons need words →',
    'Why the cursor stops blinking →',
    'Yellow on black, never on white →',
    'One family, one cell →',
  ]);
  await expect(pager.getByRole('link', { name: 'Page 2 of 2' })).toHaveAttribute('aria-current', 'page');
  await expect(pager.locator('[rel="next"]')).toHaveCount(0);
  await expect(pager.getByRole('link', { name: 'Newer' })).toHaveAttribute('href', '/blog/');
});

test('a post has one h1, a way back to the blog, and links to the posts either side', async ({ page }) => {
  await page.goto('/blog/yellow-on-black-never-on-white');
  await expect(page.locator('h1')).toHaveText('Yellow on black, never on white');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('article').getByRole('link', { name: 'Blog' }).first()).toHaveAttribute('href', '/blog/');
  const nav = page.getByRole('navigation', { name: /post/i });
  await expect(nav.locator('[rel="prev"]')).toHaveAttribute('href', '/blog/one-family-one-cell/');
  await expect(nav.locator('[rel="next"]')).toHaveAttribute('href', '/blog/why-the-cursor-stops-blinking/');
});

test('code in a post is in the text’s own family, and a post never scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/one-family-one-cell');
  const family = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family('.post-body pre')).toBe(await family('.post-body p'));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBe(0);
});

// Martian Mono's descenders are deep: under about 1.11, the "y" of "Why" touches the "i" of
// "blinking" on the next line. Every big heading keeps clear of that.
test('big titles leave room between their lines', async ({ page }) => {
  for (const path of ['/blog/why-the-cursor-stops-blinking', '/blog', '/components', '/agentic-driven-development', '/type-and-color']) {
    await page.goto(path);
    const tight = await page.locator('.display, .h2, .page-title-text, .post-header-title, .post-feature-title, .post-body h2, .dialog-title').evaluateAll((els) =>
      els.filter((el) => {
        const { lineHeight, fontSize } = getComputedStyle(el);
        return !(parseFloat(lineHeight) / parseFloat(fontSize) > 1.11);
      }).map((el) => `${el.className}: ${el.textContent?.trim()}`));
    expect(tight, path).toEqual([]);
  }
});
