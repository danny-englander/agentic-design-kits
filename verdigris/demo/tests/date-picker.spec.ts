import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The date and time fields' own popups (kit/date-picker.js), on the demo's Forms page.

/** The Start date field set to 21 October 2026, with its calendar open and the day focused. */
async function openCalendar(page: Page, setup?: (input: HTMLInputElement) => void) {
  await page.goto('/forms');
  const input = page.getByLabel('Start date', { exact: true });
  await input.fill('2026-10-21');
  if (setup) await input.evaluate(setup);
  await page.getByRole('button', { name: 'Open calendar: Start date' }).click();
  const dialog = page.getByRole('dialog', { name: 'Choose a date: Start date' });
  await expect(dialog).toBeVisible();
  return { input, dialog, button: page.getByRole('button', { name: 'Open calendar: Start date' }) };
}
const focused = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).dataset.date);

test('the calendar opens on the field’s date, and Escape returns to the button without a change', async ({ page }) => {
  const { input, dialog, button } = await openCalendar(page);
  expect(await focused(page)).toBe('2026-10-21');
  await expect(page.getByRole('gridcell', { name: 'Wednesday, October 21, 2026' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
  await expect(input).toHaveValue('2026-10-21');
});

test('every key in the date grid moves as it should', async ({ page }) => {
  await openCalendar(page);
  const steps = [
    ['ArrowRight', '2026-10-22'], ['ArrowDown', '2026-10-29'], ['ArrowUp', '2026-10-22'], ['ArrowLeft', '2026-10-21'],
    ['Home', '2026-10-18'], ['End', '2026-10-24'], ['PageDown', '2026-11-24'], ['PageUp', '2026-10-24'],
    ['Shift+PageDown', '2027-10-24'], ['Shift+PageUp', '2026-10-24'], ['ArrowDown', '2026-10-31'],
    ['PageDown', '2026-11-30'],   // a shorter month takes its last day
  ];
  for (const [key, date] of steps) {
    await page.keyboard.press(key);
    expect(await focused(page), key).toBe(date);
  }
  await expect(page.locator('.date-pop-title')).toHaveText('November 2026');
});

test('Enter and a click pick a day, fire change, and close', async ({ page }) => {
  const { input, dialog, button } = await openCalendar(page);
  await input.evaluate((el) => el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes ?? 0) + 1))));
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(input).toHaveValue('2026-10-22');
  await button.click();
  await page.getByRole('gridcell', { name: 'Friday, October 30, 2026' }).click();
  await expect(input).toHaveValue('2026-10-30');
  await expect(input).toHaveAttribute('data-changes', '2');
});

test('days outside min and max can’t be reached or picked', async ({ page }) => {
  const { input, dialog } = await openCalendar(page, (el) => { el.min = '2026-10-20'; el.max = '2026-11-05'; });
  await page.keyboard.press('PageUp');
  expect(await focused(page)).toBe('2026-10-20');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  expect(await focused(page)).toBe('2026-11-05');
  const out = page.getByRole('gridcell', { name: 'Friday, November 6, 2026' });
  await expect(out).toHaveAttribute('aria-disabled', 'true');
  await out.click({ force: true });
  await expect(dialog).toBeVisible();
  await expect(input).toHaveValue('2026-10-21');
});

test('Space and Alt+Down in the field open it, and Tab stays inside', async ({ page }) => {
  const { input, dialog } = await openCalendar(page);
  for (const key of ['Space', 'Alt+ArrowDown']) {
    await page.keyboard.press('Escape');
    await input.focus();
    await page.keyboard.press(key);
    await expect(dialog).toBeVisible();
  }
  // Previous year, previous month, next month, next year, the day, Today, Close.
  const names = new Set<string>();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    names.add(await page.evaluate(() => {
      const el = document.activeElement!;
      return el === document.body ? 'browser' : el.closest('.date-pop') ? 'inside' : `outside: ${el.outerHTML}`;
    }));
  }
  names.delete('browser');   // the browser's own controls, between the last stop and the first
  expect([...names]).toEqual(['inside']);
});

test('the focused day shows a ring, with a gap around the chosen day', async ({ page }) => {
  await openCalendar(page);
  const ring = () => page.evaluate(() => {
    const day = getComputedStyle(document.activeElement!);
    const box = getComputedStyle(document.querySelector('.date-pop')!);
    return { style: day.outlineStyle, offset: day.outlineOffset, visible: day.outlineColor !== box.backgroundColor };
  });
  // The button was clicked, so one key press first: the ring is for the keyboard.
  await page.keyboard.press('ArrowRight');
  await expect.poll(ring).toEqual({ style: 'solid', offset: '-1px', visible: true });
  await page.keyboard.press('ArrowLeft');
  await expect.poll(ring).toEqual({ style: 'solid', offset: '2px', visible: true });
});

test('a click outside closes the calendar', async ({ page }) => {
  const { dialog } = await openCalendar(page);
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
});

test('a required field has no Clear, and its label keeps the mark', async ({ page }) => {
  const { dialog } = await openCalendar(page);
  await expect(dialog.getByRole('button', { name: 'Clear' })).toBeHidden();
  expect(await page.locator('label[for="export-start"]').evaluate((el) => getComputedStyle(el, '::after').content)).toContain('⁕');
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 800 } });
  test('the system’s own picker is left alone', async ({ page }) => {
    await page.goto('/forms');
    await expect(page.locator('.date-btn')).toHaveCount(0);
  });
});

for (const theme of ['light', 'dark'] as const) {
  test(`the open calendar has no accessibility violations, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await openCalendar(page);
    const { violations } = await new AxeBuilder({ page }).include('.date-pop').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
}

// The time field's popup, on the same page's Run at field (09:00 to start with).

/** Run at set to 10:15, with its popup open and the hour focused. */
async function openTime(page: Page, setup?: (input: HTMLInputElement) => void) {
  await page.goto('/forms');
  const input = page.getByLabel('Run at', { exact: true });
  await input.fill('10:15');
  if (setup) await input.evaluate(setup);
  const button = page.getByRole('button', { name: 'Open time picker: Run at' });
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Choose a time: Run at' });
  await expect(dialog).toBeVisible();
  const option = (list: string, name: string) =>
    dialog.getByRole('listbox', { name: list }).getByRole('option', { name, exact: true });
  return { input, button, dialog, option };
}

test('the time popup opens on the field’s time and moves by keyboard', async ({ page }) => {
  const { input, button, dialog, option } = await openTime(page);
  await expect(option('Hour', '10')).toBeFocused();
  await expect(option('Minute', '15')).toHaveAttribute('aria-selected', 'true');
  await expect(option('AM/PM', 'AM')).toHaveAttribute('aria-selected', 'true');
  for (const [key, value] of [
    ['ArrowDown', '11:15'], ['ArrowDown', '00:15'], ['ArrowUp', '11:15'],   // 12 AM comes round after 11
    ['ArrowRight', '11:15'], ['ArrowUp', '11:14'], ['Home', '11:00'], ['End', '11:59'],
    ['3', '11:03'], ['0', '11:30'], ['ArrowRight', '11:30'], ['p', '23:30'],
  ]) {
    await page.keyboard.press(key);
    await expect(input, key).toHaveValue(value);
  }
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
  await expect(input).toHaveValue('23:30');
});

test('a click chooses a time and change fires once; Escape puts the old time back', async ({ page }) => {
  const { input, button, dialog, option } = await openTime(page);
  await input.evaluate((el) => el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes ?? 0) + 1))));
  await option('Hour', '02').click();
  await option('Minute', '45').click();
  await option('AM/PM', 'PM').click();
  await expect(input).toHaveValue('14:45');
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
  await expect(input).toHaveAttribute('data-changes', '1');
  await button.click();
  await page.keyboard.press('ArrowDown');
  await expect(input).toHaveValue('15:45');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(input).toHaveValue('14:45');
  await expect(input).toHaveAttribute('data-changes', '1');
});

test('the time popup keeps to min, max and step', async ({ page }) => {
  const { input, dialog, option } = await openTime(page, (el) => { el.min = '09:30'; el.max = '17:00'; el.step = '900'; });
  await expect(dialog.getByRole('listbox', { name: 'Minute' }).getByRole('option')).toHaveText(['00', '15', '30', '45']);
  await expect(option('Hour', '08')).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('ArrowUp');   // 9:15 is too early, so the minute moves to the nearest
  await expect(input).toHaveValue('09:30');
  await expect(option('Minute', '15')).toHaveAttribute('aria-disabled', 'true');
});

test('an empty time stays empty until something is chosen', async ({ page }) => {
  const { input, dialog } = await openTime(page, (el) => { el.value = ''; });
  await expect(dialog.locator('[aria-selected="true"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(input).toHaveValue('');
});

test.describe('where the clock has 24 hours', () => {
  test.use({ locale: 'de-CH' });
  test('the time popup has no AM and PM', async ({ page }) => {
    const { dialog } = await openTime(page);
    await expect(dialog.getByRole('listbox')).toHaveCount(2);
    await expect(dialog.getByRole('listbox', { name: 'Hour' }).getByRole('option')).toHaveCount(24);
  });
});

for (const theme of ['light', 'dark'] as const) {
  test(`the open time popup has no accessibility violations, ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await openTime(page);
    const { violations } = await new AxeBuilder({ page }).include('.date-pop').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
  });
}
