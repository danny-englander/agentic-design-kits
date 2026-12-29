# Tooling recipes

Two setups that suit any site built on this kit: accessibility tests that run against the built site, and a release script that tags each release with the date. These are recipes to copy, not kit code. Between them sit the design check, which comes with the kit, and the manual checklist, for what the tests can't see.

## Accessibility tests: Playwright and axe

[Playwright](https://playwright.dev) drives a real browser; [`@axe-core/playwright`](https://github.com/dequelabs/axe-core-npm) scans each page it opens for WCAG problems. Both files are written out in full below: the config goes in `playwright.config.ts` at the top of the site, the scan in `tests/a11y.spec.ts`. (The kit's demo has a working copy of each, in `demo/` in the kit's repository.)

### Set up

```bash
npm install --save-dev @playwright/test @axe-core/playwright @types/node
npx playwright install chromium
```

Add `"test": "playwright test"` to `package.json` scripts, and `test-results/` and `playwright-report/` to `.gitignore`.

- **The browser is kept outside the project.** `npx playwright install chromium` downloads it to the user's cache folder (`~/Library/Caches/ms-playwright` on a Mac, `~/.cache/ms-playwright` on Linux). An agent that may only write inside the project can't run it, and `npm test` then fails with "Executable doesn't exist". Ask the owner to run that one command, or use the Chrome already on the machine, which needs no download: in the config below, write the project as `{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }`. If neither is possible, say that the tests are written but have not run.
- **Don't pin `@playwright/test` to an older version** to match a browser already in that cache. `@axe-core/playwright` asks for `playwright-core` as well, and a pin can leave two copies of it at different versions, which shows up as a type error on `new AxeBuilder({ page })`. If the versions have already split, `npm dedupe` puts them back on one copy.
- **Type checking** is separate: `npm install --save-dev @astrojs/check typescript`, then `npx astro check`. Run it before the tests; it is quicker and catches a wrong prop.

### The config, and why

```ts
import { execFileSync } from 'node:child_process';
import { defineConfig, devices } from '@playwright/test';

// A free port the system picks once per run. Workers inherit it from the first load.
const PORT = Number((process.env.TEST_SERVER_PORT ||= freePort()));
const baseURL = `http://localhost:${PORT}`;

function freePort() {
  const script = "const s = require('net').createServer().listen(0, () => { console.log(s.address().port); s.close(); });";
  return execFileSync(process.execPath, ['-e', script], { encoding: 'utf8' }).trim();
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL,
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx astro build && npx astro preview --port ${PORT} --ignore-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
```

- **Test the built site, not the dev server.** Visitors get the build. The dev server can also reload the page once while it warms up, which breaks a test mid-run.
- **Reduce Motion on.** The kit turns its slides and fades off for this setting, so a scan never catches a panel halfway down or text mid-fade (which axe reads as low contrast).
- **A free port, picked at run time.** Astro dev servers start at 4321 and, when a port is busy, quietly move up one: with a few running, a dev server can land on 4326 or higher. That really happened: a Swiss Minimal dev server moved to 4326, the fixed port another site's tests used, and those tests passed against the wrong site. Fixed ports also collided between sites. So no port is written down: each run asks the system for a free one, which sits far above 4321. Playwright loads the config again in every worker, and the workers inherit `TEST_SERVER_PORT` from the first load, so they all reach the same server. Set `TEST_SERVER_PORT` yourself to choose the port. `--ignore-lock` lets the preview run while a dev server holds Astro's lock.
- **`reuseExistingServer: false`.** With reuse on, Playwright tests whatever already answers on the port: another site, or a stale build from an earlier run. Off, a busy port fails loudly at the start instead. (The cost is a fresh build each run.)
- **Write the port once.** Tests use relative URLs (`page.goto('/work')`), and anything that needs the origin, such as a route that blocks every other site, reads it from `baseURL` (the `baseURL` fixture, or `new URL(page.url()).origin`), never a hard-coded `localhost:…`.

### What to scan

A one-page site has few URLs but many states. Scan each one that changes what is on screen, in **both themes** (contrast differs). Skip the lines for parts the site doesn't have: a new site of plain pages scans every page in light and dark modes, and that is all.

- every page (for pages built from one template, such as blog posts, one of each is enough);
- each tab of the panel (open it with its deep link, `/#contact`, or a click);
- the drawer, open;
- a filtered list, and the Favorites filter with something starred (`page.addInitScript` to put it in localStorage first);
- the active row, if it changes colors;
- the "new" dot, by marking the visitor as returning in `addInitScript`.

```ts
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Wait for any running CSS animation or transition to finish. */
async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
}

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const report = results.violations
    .map((v) => `[${v.impact}] ${v.id}: ${v.help}\n${v.nodes.map((n) => `    - ${n.target.join(' ')}`).join('\n')}`)
    .join('\n\n');
  expect(results.violations.length, report).toBe(0);
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });
    test('home has no violations', async ({ page }) => {
      await page.goto('/');
      await settle(page);
      await scan(page);
    });
  });
}
```

For more than one page, loop over a list inside the `describe`:

```ts
const PAGES = ['/', '/work', '/about', '/contact'];

for (const path of PAGES) {
  test(`${path} has no violations`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    await scan(page);
  });
}
```

The report lists each rule that failed and the elements that broke it, so a failure says what to fix. Add each new page to `PAGES` as it is made.

### Beyond axe

axe finds missing names, bad contrast and broken ARIA. It can't tell whether things *work*. Short behavior tests cover that, and these are worth writing for any site that uses these components:

- **Keyboard:** Tab reaches every panel tab; arrows, Home and End move; Escape closes; focus goes back to the button.
- **Jump to current:** scroll the current row away and the button appears; filter it out and the button clears the filter and focuses the row.
- **Favorites:** a star tap doesn't trigger the row; the Favorites filter shows only starred items; it survives a reload.
- **"New" dot:** none on a first visit; shown for a returning one; gone after the tab is opened.
- **No sideways scroll:** at a 375px viewport, a scrolling list of icon rows has `scrollWidth <= clientWidth` (the demo's `tests/drawer.spec.ts`).

Write them with Playwright's role locators (`page.getByRole('tab', { name: /Contact/ })`), so a test also proves the accessible name is right.

## The design check

The kit comes with a check that reads a site's source against its rules: `npx swiss-minimal-check` (`npx verdigris-check` in a Verdigris site, `npx kernel-mono-check` in a Kernel Mono one; each holds that kit's weights, type floor and rules on capitals). A Verdigris or Kernel Mono site has Swiss Minimal installed too, so `swiss-minimal-check` is there as well. Run in such a site, it says so and checks against that site's own kit. It needs nothing but Node: no build, no browser. It reads everything under `src/` (or the whole folder, in a site with no `src/`), and a few files beside it: `package.json`, `astro.config.mjs`, `AGENTS.md`, `public/favicon.svg` (or `favicon.svg`). A copy of the kit's own `kit/` folder, in a site that copied it in, is the kit's and isn't read.

It works on any stack. The design rules hold everywhere; the rules about the Astro setup (`compress-html`, `code-theme`, `kit-css`, `no-layout`) apply only to an Astro site: one with an `astro.config.*`, or `astro` in its `package.json`. In a site with no `package.json`, `no-kit` and `nvmrc` are skipped too: it has no npm.

```bash
npx swiss-minimal-check
```

Each finding names its rule, its file and line, and what it found. **FAIL** is a rule from the "Do not" list in `DESIGN.md` or a hard accessibility rule; **WARN** is a strong default, or something a script can only guess at (a raw hex color may be a swatch of another kit's accent). It exits with 1 when anything fails, so an agent can fix and run it again until it passes, and CI can run it as a step. `--json` prints the findings as JSON. Add it to the site's scripts beside the tests: `"check:design": "swiss-minimal-check"`.

A line that breaks a rule on purpose says so, on that line or the one above it, with the rule's id and a reason, and the check passes it:

```css
/* kit-allow: round-mark — the footer's oval badge, drawn in CSS since a link can't hold the component */
```

In Astro markup, write it as `{/* kit-allow: muted-paragraph — a sample of the muted color */}`. A note with no reason doesn't count.

| Rule | Level | Finds |
| --- | --- | --- |
| `shadow`, `gradient`, `rounded`, `glass` | FAIL | `box-shadow`, gradients, a radius, a backdrop blur, in CSS or as Tailwind classes |
| `round-mark` | WARN | A circle or oval (`50%`, `rounded-full`): one of the kit's eight marks, or not |
| `weight` | FAIL | A weight the kit doesn't use (`font-semibold`, `font-weight: 600` in Swiss Minimal) |
| `second-family` | FAIL | A `font-family` other than the kit's, `font-serif`, a web font from a service |
| `mono-outside-code` | WARN | `font-mono` on something that isn't code (Kernel Mono, all monospace, skips it) |
| `tiny-text` | FAIL | Text under the kit's floor: 14px, or 18px in Verdigris |
| `muted-paragraph` | FAIL | A `p` set in `muted` (a label is fine) |
| `capitals` | FAIL | Verdigris and Kernel Mono: `uppercase`, small caps |
| `tailwind-palette` | FAIL | Tailwind's own colors: `text-gray-900`, `bg-black`, `bg-[#fff]` |
| `raw-color` | WARN | A hex, `rgb()`, `hsl()` or `oklch()` color in CSS, outside an inline SVG |
| `accent-small-text` | FAIL | Plain `text-accent` (or Verdigris's `text-copper`) on small text |
| `long-caps`, `exclamation`, `emoji` | WARN | Capitals typed into text, exclamation marks, emoji |
| `image-filter`, `image-motion` | FAIL | A filter on an image, a hover that scales it, a fixed background |
| `img-alt` | FAIL | An image with no `alt` |
| `img-size` | WARN | An `img` with no `width` and `height` |
| `endless-motion` | WARN | An animation that loops forever |
| `focus-hidden`, `cursor-dropped` | FAIL | `outline: none`, `outline-none`; a default cursor on a button or link |
| `new-tab-unannounced` | WARN | A link to a new tab that doesn't say "(opens in a new tab)" |
| `icon-font` | FAIL | An icon font or icon CDN |
| `post-slug` | FAIL | A blog post (Markdown in a `blog` or `posts` folder) whose file name or `slug` isn't its full title |
| `three-value-box` | WARN | Padding or margin with three values |
| `one-plate`, `one-fleuron-rule`, `one-slab-hero` | FAIL | Verdigris's plate and fleuron rule, Kernel Mono's slab hero: more than one on a page |
| `kit-css`, `double-tailwind` | FAIL | Astro: no stylesheet imports the kit's `tailwind.css`. Any site: `@import "tailwindcss"` beside it |
| `favicon` | FAIL | No `public/favicon.svg` (or `favicon.svg` in a site with no `public/`), the starter's Astro logo, a rounded or gradient one |
| `code-theme` | FAIL | Astro: Markdown in the site, and no `css-variables` code theme in `astro.config.mjs` |
| `compress-html`, `nvmrc`, `agents-md`, `no-layout`, `no-kit` | WARN | The setup in `USING.md`: `compressHTML` and a page with no layout (Astro only), `.nvmrc` and the kit not installed (a site with a `package.json`), the kit in `AGENTS.md` |

It reads patterns in the source; it doesn't render the page. So it catches the rules that can be read in the code, and only those. It can't see:

- contrast, an accessible name or focus order: the axe scan is for those;
- whether the layout keeps to the grid, whether an image is content or filler, or whether text sits on a picture;
- whether the accent marks the one thing that matters on a screen;
- how a page looks on a phone and a desktop, in light and dark modes.

The manual checks below cover the last three. So a site is checked in this order: the design check, until nothing fails; then the tests (`npx astro check`, `npm run build`, `npm test` with the axe scan); then the manual checks, by eye.

## Manual checks

What the automated tests can't see. Run through it in a real browser at about 375px and 1280px wide, in light and dark modes, before a release or after restyling a site. Skip the lines for components the site doesn't use.

- [ ] The first Tab on a page shows Skip to main content at the top left; Enter moves past the top bar, and the next Tab lands in the page.
- [ ] Menu button opens the panel; the top bar turns dark with it; the page behind doesn't scroll.
- [ ] Focus moves into the panel on open and back to the menu button on close. Tab can't reach the page behind.
- [ ] Escape closes it. Clicking an in-page `#` link in the menu closes it.
- [ ] Panel tabs: every tab is a Tab stop; arrows, Home and End move; a tab's `#id` in the URL opens it; Back closes the panel.
- [ ] "New" dot: none on a first visit; shows for a returning visitor; opening its tab clears it.
- [ ] Hover labels show under the top-bar buttons after a pause (not on a phone), and under the primary and secondary buttons on the Components page; the last top-bar one stays on screen.
- [ ] Drawer: reaches down to the bottom bar like the menu; the page doesn't scroll; a click outside (the top or bottom bar) closes it and still works; Tab past the last row closes it; the menu and drawer close each other; the round arrow shows while the list overflows.
- [ ] Icon actions: icons are one color and turn the accent on hover; each says what it does (hover label and screen reader); removing a row moves focus to the next row's remove button.
- [ ] Favorites: the star never opens its row; the Favorites filter shows only starred items.
- [ ] Jump: scroll the current item away (or filter it out) and the triangle in the bottom bar brings it back and focuses it.
- [ ] Accordions: only one open per level; nested level works; plus becomes minus.
- [ ] Page accordions: a link that ends in its `#id` arrives with it open and its heading clear of the top bar; Copy link copies that link and says so.
- [ ] Current page is underlined in the accent in the menu.
- [ ] Swiss Minimal only: with `data-accent="azure"`, every accent mark turns azure in light and dark modes, and nothing else changes. (Verdigris has one palette.)
- [ ] Theme toggle switches and remembers; reloading in dark shows no flash of light.
- [ ] Filters: hide/show, keep numbers, status line updates, URL updates and is read on load, live region announces.
- [ ] Forms: switches and radios work from the keyboard and show the accent when on; required fields show ⁕; a form that submits confirms with a toast above any bottom bar.
- [ ] Page title: one `h1`, and a long title wraps instead of scrolling the page sideways on a phone.
- [ ] Blog index: the featured post sits beside its square image from 768px and stacks text first on a phone; it isn't repeated in the list below; it stays on top of every page.
- [ ] Pager: the current page is filled; Newer and Older lead to the right pages and are missing on the first and last; the numbers wrap under them on a phone; page 2 and on have the page number in their title. In a `data-paged` wrapper, a page turns without a reload and glides up to the top of the list, and Back returns to where you were.
- [ ] Blog post: one `h1`; the byline wraps on a phone; headings, lists, quotes and tables in the body need no classes; Previous and Next link to the older and newer posts.
- [ ] Code colors: magenta keywords, teal strings, orange numbers and names, grey comments, readable in light and dark modes; no background or color comes from the highlighter itself.
- [ ] A long title in a bottom bar scrolls three rounds, then rests with an ellipsis.
- [ ] With Reduce Motion on (macOS: System Settings > Accessibility > Display), nothing slides or loops.
- [ ] `npm run build` passes with no errors or warnings.
- [ ] In this repository: `npm run readability` shows no page that got much harder to read (see below).

### Readability

The copy on the demos, the landing site and the docs aims at about a sixth-grade reader. `npm run readability`, at the root of this repository, scores it with the Flesch-Kincaid grade level: a number that rises with long sentences and long words. It only reports. Nothing fails, whatever the score, and CI doesn't run it.

```bash
npm run readability                  # all three sites and the docs
npm run readability -- --build       # build the three sites first
npm run readability -- site docs     # only some: demo, verdigris, site, docs
npm run readability -- --top 10      # ten hardest sentences per page (default 5)
npm run readability -- --target 8    # count sentences above grade 8 (default 6)
npm run readability -- --json        # the numbers, for other tools
```

It reads each site's `dist/`, so build first, or pass `--build`. The script is `scripts/readability.ts`.

**What it reads.** Only `<main>`: the top bar, menu, panel and footer are left out. Inside it: paragraphs, headings, list items, definition lists, captions and quotes. It leaves out `<pre>`, navigation, tables, buttons and form fields, and anything hidden (`hidden`, `aria-hidden="true"`, `.sr-only`). The docs are turned from Markdown into HTML first and read the same way, so code blocks and tables are left out there too.

**Sentences.** A sentence ends at `.`, `!` or `?` and a space; "e.g." and "i.e." don't end one. A heading or list item with no full stop counts as one sentence. Anything shorter than five words is left out of the score (change it with `--min-words`). The formula is meant for sentences: it gives a one-word heading such as "Components" grade 20, and a page of short labels would score lower than it reads. The table counts these short pieces in its last column.

**Code names.** File names, tokens and product names are long, or read letter by letter, and they would push the grade up without making the sentence harder. Each one counts as one short word, so the sentence keeps its length but loses their syllables:

- inline `<code>`, `<kbd>`, `<samp>` and `<var>`, and Markdown's backticks;
- URLs and domains, package names (`@scope/name`), paths (`kit/astro/Hero.astro`) and file names (`AGENTS.md`, `.nvmrc`);
- tokens and identifiers: `--color-accent`, `data-accent="azure"`, camelCase, PascalCase (`BaseLayout`) and snake_case;
- acronyms in capitals (CSS, WCAG), and product names in the `NAMES` list in the script (Astro, Tailwind, GitHub, npm, Verdigris and others; add one there when it shows up in the hardest sentences);
- numbers and sizes (375px, 4.5:1) count as one short word as well.

The list of hardest sentences shows each sentence as written, code included.

**Reading the report.** Each site gets a table: the page's grade, its words and sentences, how many sentences are above the target, and how many short pieces were left out. A page's grade comes from all its sentences together, so one long sentence counts for little on a long page. The hardest sentences are where to start rewriting. The grade is a rough guide, not a judgment. A list of names in one long sentence scores high, and splitting it into a bulleted list reads better and scores lower. A short sentence with one long word ("Nothing is capitalized, for accessibility.") also scores high and is fine as it is.

**Why this formula and these packages.** Flesch-Kincaid gives a school grade, which is how the target is set. The script uses [`flesch-kincaid`](https://github.com/words/flesch-kincaid) and [`syllable`](https://github.com/words/syllable), both small, typed and from the same maintainer as remark. The script splits the sentences itself, so it can score each one and list the hardest. Packages that take a whole text and return a score, such as `text-readability`, count sentences with their own rules and can't say which sentence is hard. Vale's readability rules give the same grade but score a whole file, and Vale is a separate program to install.

## Releases: date tags and notes from the changelog

`npm run release` (`scripts/release.ts`) turns "push to main" into a named release with notes, in one step. It fits any site whose host builds on every push (Netlify, Vercel, Cloudflare Pages), where every push already is a release. This repository releases three kits at once, so its script reads a features list from each demo, runs every demo's tests, and attaches each kit to the release as a file (`scripts/pack.ts`). The tag it pushes starts a GitHub Actions workflow, `.github/workflows/publish.yml`, which packs every kit again and publishes them to npm.

### What it does

1. Checks it is on a clean main that is up to date with `origin`.
2. Picks the tag: `v` plus today's date, `v2026.10.16`, or `v2026.10.16.2` for a second release that day. Dates sort, say when, and need no version-number decisions. Only tags on `origin` count, so a fork that fetches another repository's tags still finds its own last release.
3. Writes the notes from the typed changelog (`src/data/features.ts`, the same data as the `DatedList` / Changelog tab):
   - entries added since the last tag are **New**; entries whose text or date changed are **Updated**;
   - lines already in the last release's published notes are not repeated;
   - with neither, the notes say "Polish and fixes.";
   - every commit since the last tag is listed underneath, folded in a `<details>`.
   It reads the old changelog straight from the last tag (`git show <tag>:src/data/features.ts`) to compare.
4. **Stops if a new feature isn't dated today**, since the Changelog tab shows the day each one went live. (An entry added late to an earlier release, dated on or before that release's day, is left out instead.)
5. Shows the tag and notes and asks before going on.
6. Runs `npm test`, pushes main, pushes the tag, and creates the GitHub Release with `gh`.

### Use it

```bash
npm run release
```

```bash
npm run release -- --dry-run
```

`--dry-run` shows the tag and notes and changes nothing; `--yes` skips the question. `RELEASE_TODAY=2026-10-20` pretends it is another day, for trying out a dry run.

### Publishing the kits to npm

This part is this repository's own; a site has no package to publish.

- **The version is the tag's date.** `v2026.11.13` is published as `2026.1113.0`, and `v2026.11.13.2`, a second release that day, as `2026.1113.1` (`versionFor` in `scripts/pack.ts`). Month and day share the middle number because npm takes three numbers, and reads anything after a hyphen (`2026.11.13-2`) as coming before the plain version.
- **The versions in the repository's `package.json` files are never published.** `scripts/pack.ts` copies each kit's files to a temporary folder, writes the release's version there, makes Verdigris and Kernel Mono depend on the same version of Swiss Minimal, and packs it.
- **GitHub publishes, with no npm token.** The pushed tag starts `.github/workflows/publish.yml`, which packs every kit from the tag and runs `npm publish` on each, Swiss Minimal first. Each package on npmjs.com names that workflow as its trusted publisher (the package, then Settings, then Trusted publishing: the GitHub user, the repository, and `publish.yml`), with `npm publish` among the allowed actions.
- **A new kit is published once by hand first.** npm sets a trusted publisher only on a package that exists, and a team can only be given one that exists. So before a new kit's first release, pack it at the last release's tag (`npm run pack -- --tag <that tag>`, so it depends on a Swiss Minimal already on npm), run `npm publish ./packed/<kit>.tgz --access public` signed in as the owner, then add the trusted publisher and the team. npm marks the trusted publisher as pending until the workflow first publishes with it, and gives that a deadline of about two days: release before then, or add it again.
- **To publish a tag again** after a failed run, start the Publish workflow by hand (Actions, Publish, Run workflow) and give it the tag. A version already on npm is skipped.

### Set up

- Copy `scripts/release.ts` from this repository and change the title (`Swiss Minimal, Verdigris and Kernel Mono ${tag}`). A site has one features list and no package, so keep one entry in `kits`, run one `npm test`, and drop the packing (`packKits`, `versionFor`), the Install notes and the files attached to the release.
- Add `"release": "node --experimental-strip-types --no-warnings scripts/release.ts"` to `package.json` (Node 22.6 or later runs TypeScript this way, with no build step).
- Install the GitHub CLI and sign in (`gh auth login`).
- Keep `features.ts` honest: one entry per thing a visitor would notice, dated the day it went live. The release notes, the Changelog tab and the "new" dot all come from it.
