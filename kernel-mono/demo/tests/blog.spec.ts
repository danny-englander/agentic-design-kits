import { test, expect } from '@playwright/test';

// The blog: PostList on the index; PostHeader, the post body and PostNav on each post.

test('the index lists every post, newest first', async ({ page }) => {
  await page.goto('/blog');
  const titles = page.locator('.post-list-title a');
  await expect(titles).toHaveText([
    'Icons need words →',
    'Why the cursor stops blinking →',
    'Yellow on black, never on white →',
    'One family, one cell →',
  ]);
  await expect(titles.first()).toHaveAttribute('href', '/blog/icons-need-words/');
  // The arrow is for the eye: screen readers get the title alone.
  await expect(page.getByRole('link', { name: 'One family, one cell', exact: true })).toBeVisible();
  await expect(page.locator('.post-list time').first()).toHaveAttribute('datetime', '2026-11-30');
});

test('a post has one h1, a way back to the blog, and links to the posts either side', async ({ page }) => {
  await page.goto('/blog/yellow-on-black');
  await expect(page.locator('h1')).toHaveText('Yellow on black, never on white');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('article').getByRole('link', { name: 'Blog' }).first()).toHaveAttribute('href', '/blog/');
  const nav = page.getByRole('navigation', { name: /post/i });
  await expect(nav.locator('[rel="prev"]')).toHaveAttribute('href', '/blog/one-cell/');
  await expect(nav.locator('[rel="next"]')).toHaveAttribute('href', '/blog/cursor/');
});

test('code in a post is in the text’s own family, and a post never scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/one-cell');
  const family = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family('.post-body pre')).toBe(await family('.post-body p'));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBe(0);
});
