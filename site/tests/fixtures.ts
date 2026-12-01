import { test as base } from '@playwright/test';

// The tests run on the production build, which loads GoatCounter. Every page here blocks it, so
// test runs never reach the site's analytics. Import `test` and `expect` from this file.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/gc.zgo.at/**', (route) => route.abort());
    await use(page);
  },
});

export { expect } from '@playwright/test';
