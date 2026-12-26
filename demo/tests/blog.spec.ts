import { test, expect } from '@playwright/test';

// The blog: PostFeature, PostList and the Pager on the index; PostHeader, the post body and
// PostNav on each post.

/** The featured post, which opens every page of the index. */
async function expectFeature(page: import('@playwright/test').Page) {
  const feature = page.locator('.post-feature');
  await expect(feature.getByRole('heading', { level: 2 })).toHaveText('Why one typeface is enough');
  await expect(feature.getByRole('link', { name: 'Read post: Why one typeface is enough' })).toHaveAttribute(
    'href',
    '/blog/why-one-typeface-is-enough/',
  );
  await expect(feature.locator('img')).toHaveAttribute('alt', /Swiss cross/);
}

test('the index opens with the featured post, then lists five of the rest newest first', async ({ page }) => {
  await page.goto('/blog');
  await expectFeature(page);
  const titles = page.locator('.post-list-title a');
  await expect(titles).toHaveText([
    'Text at a measure, pictures at the page →',
    'One prompt, one agent, timed →',
    'Setting a grid before the words →',
    'Notes on vermilion and azure →',
    'Thick rule, thin rule →',
  ]);
  await expect(titles.first()).toHaveAttribute('href', '/blog/text-at-a-measure-pictures-at-the-page/');
  // The arrow is for the eye: screen readers get the title alone.
  await expect(page.getByRole('link', { name: 'Thick rule, thin rule', exact: true })).toBeVisible();
  await expect(page.locator('.post-list time').first()).toHaveAttribute('datetime', '2026-11-25');
});

test('the pager leads to page 2, which keeps the feature and lists the older posts', async ({ page }) => {
  await page.goto('/blog');
  const pager = page.getByRole('navigation', { name: 'Blog pages' });
  await expect(pager.getByRole('link', { name: 'Page 1 of 2' })).toHaveAttribute('aria-current', 'page');
  await expect(pager.locator('[rel="prev"]')).toHaveCount(0);
  await pager.getByRole('link', { name: 'Older' }).click();

  await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
  await expect(page).toHaveTitle('Blog · Page 2 · Swiss Minimal');
  await expectFeature(page);
  await expect(page.locator('.post-list-title a')).toHaveText([
    'Labels in two words or fewer →',
    'Why the bars stay dark →',
    'Images are content, not filler →',
    'Motion that stops →',
  ]);
  await expect(pager.getByRole('link', { name: 'Page 2 of 2' })).toHaveAttribute('aria-current', 'page');
  await expect(pager.locator('[rel="next"]')).toHaveCount(0);
  await expect(pager.getByRole('link', { name: 'Newer' })).toHaveAttribute('href', '/blog/');
});

test('the pager sits under the list on phones, with the numbers under the steps', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/page/2/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  const [step, numbers] = await Promise.all([
    page.locator('.pager-step').first().boundingBox(),
    page.locator('.pager-pages').boundingBox(),
  ]);
  expect(numbers!.y).toBeGreaterThan(step!.y);
});

test('with a landscape cover, the feature runs wide over a 16:9 image', async ({ page }) => {
  const feature = page.locator('.post-feature');
  const columns = () => feature.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog');
  await expect(feature).toHaveClass(/post-feature--wide/);
  expect(await columns()).toBe(1);
  await page.setViewportSize({ width: 1024, height: 800 });
  expect(await columns()).toBe(1);
  // The text runs past the middle, and the image under it keeps 16:9.
  const [box, title, image] = await Promise.all([
    feature.boundingBox(),
    feature.locator('.post-feature-title').boundingBox(),
    feature.locator('img').boundingBox(),
  ]);
  expect(title!.width).toBeGreaterThan(box!.width / 2);
  expect(image!.y).toBeGreaterThan(title!.y);
  expect(image!.width / image!.height).toBeCloseTo(16 / 9, 1);
});

test('a post has its header, byline and body', async ({ page }) => {
  await page.goto('/blog/why-one-typeface-is-enough');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Why one typeface is enough');
  await expect(page.locator('.post-header-label')).toHaveAttribute('href', '/blog/');
  const meta = page.locator('.post-meta');
  await expect(meta).toContainText('October 20, 2026');
  await expect(meta).toContainText('Agentic Kits');
  await expect(meta).toContainText(/\d+ min/);
  await expect(page.locator('.post-body h2').first()).toHaveText('What you give up');
  await expect(page.locator('.post-body blockquote')).toBeVisible();
});

test('the newest post links only back, the oldest only forward', async ({ page }) => {
  await page.goto('/blog/text-at-a-measure-pictures-at-the-page');
  const nav = page.getByRole('navigation', { name: 'More posts' });
  await expect(nav.locator('[rel="prev"]')).toHaveAttribute('href', '/blog/one-prompt-one-agent-timed/');
  await expect(nav.locator('[rel="next"]')).toHaveCount(0);

  await page.goto('/blog/motion-that-stops');
  await expect(nav.locator('[rel="next"]')).toHaveAttribute('href', '/blog/images-are-content-not-filler/');
  await expect(nav.locator('[rel="prev"]')).toHaveCount(0);
});

test('the byline wraps on a phone, and Next keeps the right column from 640px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/notes-on-vermilion-and-azure');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await page.setViewportSize({ width: 1024, height: 800 });
  const column = await page.locator('.post-nav-next').evaluate((el) => getComputedStyle(el).gridColumnStart);
  expect(column).toBe('2');
});

test('code is highlighted in the kit’s code colors, with no background of Shiki’s own', async ({ page }) => {
  await page.goto('/blog/setting-a-grid-before-the-words');
  const block = page.locator('.post-body pre.astro-code[data-language="ts"]');
  const colors = await block.evaluate((pre) => {
    const root = getComputedStyle(document.documentElement);
    const probe = document.createElement('span');
    document.body.append(probe);
    const resolve = (name: string) => {
      probe.style.color = root.getPropertyValue(name).trim();
      return getComputedStyle(probe).color;
    };
    const used = new Set([...pre.querySelectorAll('span')].map((s) => getComputedStyle(s).color));
    const result = {
      background: getComputedStyle(pre).backgroundColor,
      keyword: used.has(resolve('--code-keyword')),
      string: used.has(resolve('--code-string')),
      constant: used.has(resolve('--code-constant')),
      comment: used.has(resolve('--muted')),
    };
    probe.remove();
    return result;
  });
  expect(colors).toEqual({ background: 'rgba(0, 0, 0, 0)', keyword: true, string: true, constant: true, comment: true });
});

test('each card on the home page has a button named for its title', async ({ page }) => {
  await page.goto('/');
  const buttons = page.locator('.card > .btn-outline');
  await expect(buttons).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Read this: Text at a measure, pictures at the page' })).toHaveAttribute('href', '/blog/text-at-a-measure-pictures-at-the-page/');
  await expect(page.locator('.card-title a')).toHaveCount(0);
});

test('each card and the featured post have one link, so their text can be selected', async ({ page }) => {
  await page.goto('/');
  for (const card of await page.locator('.card').all()) await expect(card.locator('a')).toHaveCount(1);
  await page.goto('/blog/');
  const feature = page.locator('.post-feature');
  await expect(feature.locator('a')).toHaveCount(1);
  await expect(feature.locator('.post-feature-title a')).toHaveCount(0);
});

test('in an MDX post, text keeps to the measure and wide blocks run to the page on the same left edge', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/blog/text-at-a-measure-pictures-at-the-page');
  const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
  const text = await box('.post-body > p');
  expect(Math.round(text.width)).toBe(672); // 42rem
  for (const wide of ['.post-body > .gallery--rows', '.post-body > .embed:not(.embed--text)']) {
    const b = await box(wide);
    expect(b.x, wide).toBe(text.x);
    expect(b.width, wide).toBeGreaterThan(text.width + 200);
  }
  for (const narrow of ['.post-body > .gallery--text', '.post-body > .embed--text', '.post-body > figure:not(.embed)']) {
    const b = await box(narrow);
    expect(b.x, narrow).toBe(text.x);
    expect(Math.round(b.width), narrow).toBe(672);
  }
  // A gallery is a <ul>, but the post's list styles don't reach it.
  const gallery = page.locator('.post-body > .gallery').first();
  await expect(gallery).toHaveCSS('padding-left', '0px');
  await expect(gallery).toHaveCSS('list-style-type', 'none');
  await expect(gallery.locator('li').nth(1)).toHaveCSS('margin-top', '0px');
});

test('a wide block does not push the page sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/text-at-a-measure-pictures-at-the-page');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test('a video embed uses the no-cookie YouTube player and Vimeo with Do Not Track, lazy and titled', async ({ page }) => {
  await page.goto('/blog/text-at-a-measure-pictures-at-the-page');
  const frames = page.locator('.embed-frame iframe');
  await expect(frames).toHaveCount(2);
  await expect(frames.nth(0)).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/l_s-Kxuu2NA?rel=0');
  await expect(frames.nth(1)).toHaveAttribute('src', 'https://player.vimeo.com/video/1103602917?dnt=1&transparent=0');
  await expect(frames.nth(0)).toHaveAttribute('title', /Creatures of Habit.*on YouTube/);
  await expect(frames.nth(1)).toHaveAttribute('title', /Creatures of Habit.*on Vimeo/);
  for (const i of [0, 1]) {
    await expect(frames.nth(i)).toHaveAttribute('loading', 'lazy');
    await expect(frames.nth(i)).not.toHaveAttribute('src', /autoplay/);
  }
  const b = (await page.locator('.embed-frame').first().boundingBox())!;
  // The film is 2048 by 1080, given as `ratio`, so the player has its shape and no black bars.
  expect(Math.abs(b.width / b.height - 2048 / 1080)).toBeLessThan(0.01);
  // Vimeo's poster for it is 2:1, so that player takes 2, and the poster fills it.
  const v = (await page.locator('.embed-frame').nth(1).boundingBox())!;
  expect(Math.abs(v.width / v.height - 2)).toBeLessThan(0.01);
});

test('a post card points to another post: one link, its summary and date, and its cover when it has one', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/blog/text-at-a-measure-pictures-at-the-page');
  const cards = page.locator('.post-body > .post-card');
  await expect(cards).toHaveCount(2);

  const plain = cards.nth(0);
  await expect(plain.locator('a')).toHaveCount(1);
  await expect(plain.getByRole('link', { name: 'Images are content, not filler' })).toHaveAttribute('href', '/blog/images-are-content-not-filler/');
  await expect(plain.locator('.post-card-label')).toHaveText('Related post');
  await expect(plain.locator('.post-card-summary')).toContainText('A photo earns its place');
  await expect(plain.locator('time')).toHaveAttribute('datetime', '2026-06-02');
  await expect(plain.locator('img')).toHaveCount(0);

  const withCover = cards.nth(1);
  await expect(withCover.locator('a')).toHaveCount(1);
  await expect(withCover.locator('.post-card-label')).toHaveText('Read next');
  await expect(withCover.locator('img')).toHaveAttribute('alt', '');
  const [card, img, text] = await Promise.all([
    withCover.boundingBox(),
    withCover.locator('img').boundingBox(),
    page.locator('.post-body > p').first().boundingBox(),
  ]);
  expect(Math.round(card!.width)).toBe(Math.round(text!.width)); // at the measure
  expect(Math.round(img!.width)).toBe(128); // an 8rem square, beside the text
  expect(Math.round(img!.height)).toBe(128);
  expect(img!.x + img!.width).toBeCloseTo(card!.x + card!.width, 0);

  // Plain at rest, like a post list's titles.
  await expect(plain.locator('.post-card-title a')).toHaveCSS('text-decoration-line', 'none');
});

// In Overused Grotesk, a descender touches a tall letter on the next line at any line height under 0.91.
test('big titles leave room between their lines', async ({ page }) => {
  for (const path of ['/blog/why-the-bars-stay-dark', '/blog', '/components', '/agentic-driven-development', '/type-and-color']) {
    await page.goto(path);
    const tight = await page.locator('.display, .h2, .page-title-text, .post-header-title, .post-feature-title, .post-body h2, .site-footer-name').evaluateAll((els) =>
      els.filter((el) => {
        const { lineHeight, fontSize } = getComputedStyle(el);
        return !(parseFloat(lineHeight) / parseFloat(fontSize) > 0.91);
      }).map((el) => `${el.className}: ${el.textContent?.trim()}`));
    expect(tight, path).toEqual([]);
  }
});
