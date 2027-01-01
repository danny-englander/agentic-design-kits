import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The demo's Components page: the chips, the accordions, the dialog, the toast and the phone width.

test('a chip presses alone, and the accordion says what it shows', async ({ page }) => {
  await page.goto('/components');
  const acc = page.locator('#filter-by-category');
  await acc.locator('summary').click();
  const group = acc.getByRole('group', { name: 'Category' });
  await group.getByRole('button', { name: /Type/ }).click();
  await expect(group.getByRole('button', { name: /Type/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(group.getByRole('button', { name: /All/ })).toHaveAttribute('aria-pressed', 'false');
  await expect(acc.locator('[data-demo-status]')).toHaveText('Type · 1 item');
});

test('Show toast shows a toast', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('button', { name: 'Show toast' }).click();
  await expect(page.locator('[data-toast]')).toHaveText('Settings saved.');
  await expect(page.locator('[data-toast]')).toHaveAttribute('data-show', 'true');
});

test('the loading note waits half a second, sits in the middle and then goes', async ({ page }) => {
  await page.goto('/components');
  const note = page.locator('[data-loading-note]');
  const opacity = () => note.evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity()).toBe(0);
  await page.getByRole('button', { name: 'Show a slow load' }).click();
  await expect(note.getByRole('status')).toHaveText('Loading song');
  await expect.poll(opacity).toBe(1);
  await expect(note).toHaveCSS('pointer-events', 'none');
  const off = await note.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const probe = document.body.appendChild(document.createElement('div'));
    probe.style.cssText = 'position: fixed; height: var(--bar-h)'; // the bottom bar's height in pixels
    const bar = probe.offsetHeight;
    probe.remove();
    return [box.x + box.width / 2 - document.documentElement.clientWidth / 2, box.y + box.height / 2 - (innerHeight - bar) / 2];
  });
  off.forEach((by) => expect(Math.abs(by)).toBeLessThan(2));
  const { violations } = await new AxeBuilder({ page }).include('[data-loading-note]').analyze();
  expect(violations).toEqual([]);
  await expect.poll(opacity).toBe(0);
  await expect(note.getByRole('status')).toBeEmpty();
});

test('a quick load never shows the loading note', async ({ page }) => {
  await page.goto('/components');
  const most = await page.evaluate(async () => {
    const note = document.querySelector('[data-loading-note]')!;
    document.querySelector<HTMLElement>('[data-loading-for="200"]')!.click();
    let seen = 0;
    const end = performance.now() + 900;
    while (performance.now() < end) {
      seen = Math.max(seen, Number(getComputedStyle(note).opacity));
      await new Promise(requestAnimationFrame);
    }
    return seen;
  });
  expect(most).toBe(0);
});

test.describe('with motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('the equalizer moves without changing its size on the page', async ({ page }) => {
    await page.goto('/components');
    const bar = page.locator('.eq i').first();
    const animated = await bar.evaluate((el) =>
      el.getAnimations().flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k))));
    expect(animated).toContain('transform');
    expect(animated).not.toContain('height');
  });
});

test('the sample menu opens two levels deep', async ({ page }) => {
  await page.goto('/components');
  const menu = page.locator('[data-panel-page] .menu-list');
  await menu.getByText('Work', { exact: true }).click();
  await menu.getByText('Projects', { exact: true }).click();
  await expect(menu.getByRole('link', { name: 'Field notes' })).toBeVisible();
});

test('the dialog opens modal on Cancel, and Escape brings focus back', async ({ page }) => {
  await page.goto('/components');
  const opener = page.getByRole('button', { name: 'Delete export…' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Delete this export?' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('a dialog button closes it and returns its value', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('button', { name: 'Delete export…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this export?' });
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(dialog).toBeHidden();
  expect(await page.locator('#cmp-dialog').evaluate((el: HTMLDialogElement) => el.returnValue)).toBe('delete');
  await expect(page.locator('[data-toast]')).toContainText('Export deleted.');
});

test('a click outside the dialog closes it', async ({ page }) => {
  await page.goto('/components');
  await page.getByRole('button', { name: 'Delete export…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this export?' });
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
});

for (const theme of ['light', 'dark'] as const) {
  test(`the open dialog has no violations, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('/components');
    await page.getByRole('button', { name: 'Delete export…' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('the page never scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/components');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBe(0);
});

test('the last row a filter leaves showing has no rule', async ({ page }) => {
  await page.goto('/work');
  await page.getByText('Filter by category').click();
  const chips = page.locator('[data-filter]:not([data-filter="all"], [data-filter="favorites"])');
  for (const chip of await chips.all()) {
    await chip.click();
    for (const section of await page.locator('[data-filter-section]:visible').all()) {
      const rules = await section
        .locator('.row:visible')
        .evaluateAll((rows) => rows.map((r) => getComputedStyle(r).borderBottomWidth));
      expect(rules.at(-1)).toBe('0px');
      expect(rules.slice(0, -1).every((w) => w === '1px')).toBe(true);
    }
  }
});

test('a linked row fills only while its link is hovered or focused, and its arrow goes to the same place', async ({ page }) => {
  await page.goto('/components');
  const row = page.locator('.row', { hasText: 'One typeface' });
  await row.scrollIntoViewIfNeeded();
  const fill = () => row.evaluate((r) => getComputedStyle(r).backgroundColor);
  const still = await fill();
  // The subline is plain text: no fill under the pointer there.
  await row.locator('.muted.block').hover();
  await page.waitForTimeout(300); // past the 150ms transition
  expect(await fill()).toBe(still);
  // The title and the arrow are links: the row fills.
  await row.locator('a.title').hover();
  await expect.poll(fill).not.toBe(still);
  await page.mouse.move(0, 0);
  await expect.poll(fill).toBe(still);
  await row.locator('.row-arrow').hover();
  await expect.poll(fill).not.toBe(still);
  await expect(row.locator('a.title')).toHaveCSS('text-decoration-line', 'underline');
  await expect(row.locator('.row-arrow')).toHaveAttribute('href', '/type-and-color/');
  // One stop for the keyboard and one name for screen readers: the title's.
  await expect(row.getByRole('link')).toHaveCount(1);
  await page.mouse.move(0, 0);
  await row.locator('a.title').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect.poll(fill).not.toBe(still);
});

test('a note row shows its date, never fills, and keeps a link in its body ordinary', async ({ page }) => {
  await page.goto('/components');
  const note = page.locator('.row--note', { hasText: 'On line length' });
  await note.scrollIntoViewIfNeeded();
  await expect(note.locator('time')).toHaveAttribute('datetime', '2026-11-03');
  await expect(note.locator('time')).toHaveText('Nov 3, 2026');
  await expect(note.getByRole('heading', { level: 4, name: 'On line length' })).toBeVisible();
  const fill = () => note.evaluate((r) => getComputedStyle(r).backgroundColor);
  const still = await fill();
  const link = note.locator('.row-body a');
  await link.hover();
  await page.waitForTimeout(300); // past the 150ms transition
  expect(await fill()).toBe(still);
  await expect(link).toHaveCSS('text-decoration-thickness', '2px');
  await link.focus();
  expect(await fill()).toBe(still);
  // The link goes to another note on the page, by its id.
  await expect(link).toHaveAttribute('href', '#note-card-grid');
  await expect(page.locator('li#note-card-grid.row--note')).toHaveCount(1);
});

test('a button to another site ends with the font’s ↗, hidden from screen readers, at its usual height', async ({ page }) => {
  await page.goto('/components');
  const height = (el: HTMLElement) => el.getBoundingClientRect().height;
  // A secondary and a primary one, each beside a plain button of its kind.
  for (const [name, plain] of [
    ['Source on GitHub', page.locator('button.btn-outline:visible', { hasText: 'Last month' }).first()],
    ['Get it on npm', page.locator('button.btn:visible', { hasText: 'Send' }).first()],
  ] as const) {
    const external = page.getByRole('link', { name, exact: true });
    await expect(external.locator('.ext-arrow')).toHaveText('↗');
    await expect(external.locator('.ext-arrow')).toHaveAttribute('aria-hidden', 'true');
    expect(await external.evaluate(height)).toBe(await plain.evaluate(height));
  }
});

test('a link can carry the theme: ?theme=dark starts dark, is saved, and leaves the address', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/components?theme=dark#top');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(new URL(page.url()).search).toBe('');
  expect(new URL(page.url()).hash).toBe('#top');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
  await page.goto('/components');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // Anything else is ignored and stays in the address.
  await page.evaluate(() => localStorage.removeItem('theme'));
  await page.goto('/components?theme=purple');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
  expect(new URL(page.url()).search).toBe('?theme=purple');
});

test('a long page title is set at a blog post title\'s size', async ({ page }) => {
  const size = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontSize);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/components');
  const long = await size('.page-title--long .page-title-text');
  const short = await size('.page-title:not(.page-title--long) .page-title-text');
  expect(parseFloat(long)).toBeLessThan(parseFloat(short));
  await page.goto('/blog/setting-a-grid-before-the-words');
  expect(await size('.post-header-title')).toBe(long);
});

test('each section’s range matches the numbers of the components in it', async ({ page }) => {
  await page.goto('/components');
  const sections = await page.locator('main section[aria-labelledby]').evaluateAll((all) =>
    all
      .map((section) => ({
        title: section.querySelector('h2')?.textContent,
        range: section.querySelector('p.num')?.textContent,
        nums: [...section.querySelectorAll(':scope > ul > li')].map((li) => li.querySelector('.num-circle')?.textContent?.trim().padStart(2, '0')),
      }))
      .filter((s) => s.nums.length > 0),
  );
  expect(sections.length).toBeGreaterThan(8);
  for (const { title, range, nums } of sections) {
    expect(range, title ?? '').toBe(nums.length > 1 ? `${nums[0]}–${nums.at(-1)}` : nums[0]);
  }
});
