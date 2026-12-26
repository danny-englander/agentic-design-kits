import { test, expect } from '@playwright/test';

// The blog: PostList on the index; PostHeader, the post body and PostNav on each post.

test('the index features the newest post, then lists the rest, newest first', async ({ page }) => {
  await page.goto('/blog');
  const feature = page.locator('.post-feature');
  await expect(feature.locator('.post-feature-title')).toHaveText('Icons need words');
  await expect(feature.getByRole('link', { name: 'Read post: Icons need words' })).toHaveAttribute('href', '/blog/icons-need-words/');
  // Its Terminal shows the post's first paragraph.
  await expect(feature.locator('.terminal-out')).toContainText('The kit draws its own line icons');
  const titles = page.locator('.post-list-title a');
  await expect(titles).toHaveText([
    'Why the cursor stops blinking →',
    'Yellow on black, never on white →',
    'One family, one cell →',
  ]);
  await expect(titles.first()).toHaveAttribute('href', '/blog/why-the-cursor-stops-blinking/');
  // The arrow is for the eye: screen readers get the title alone.
  await expect(page.getByRole('link', { name: 'One family, one cell', exact: true })).toBeVisible();
  await expect(page.locator('.post-list time').first()).toHaveAttribute('datetime', '2026-11-28');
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
