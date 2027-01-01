import type { Feature } from '@agentic-design-kits/kernel-mono/types';

/**
 * What changed in the kit and this demo, newest first, for the Changelog tab in the menu. One entry
 * per thing a visitor would notice, dated the day it went live. Adding an entry at the top
 * shows the "new" dot on the menu button for returning visitors until they open the tab.
 */
export const features: Feature[] = [
  {
    date: '2027-01-01',
    title: 'A loading note',
    body: 'A spinner and a few words in the middle of the screen (`.loading-note`), for when something you asked for is slow to come. A wait under half a second shows nothing. Try it on the Components page.',
  },
  {
    date: '2027-01-01',
    title: 'Lighter equalizer bars',
    body: 'The three moving bars that mark what is playing look the same, but no longer make the browser lay out the whole page again on every frame.',
  },
  {
    date: '2026-12-31',
    title: 'The “new” dot comes before the label',
    body: 'In the menu, the dot that marks something new now sits to the left of “Changelog”, level with the text. Before, it was raised after the word.',
  },
  {
    date: '2026-12-31',
    title: 'A top bar that fits small phones',
    body: 'Pages no longer slide sideways on a phone when the menu has something new to show, on the narrowest screens, or with larger text in the browser. Its mark stays square, and the open menu’s tabs stay clear of the bar.',
  },
  {
    date: '2026-12-31',
    title: 'More on the blog, in two pages',
    body: 'Six new posts cover wide titles, ligatures, the slab, the moving braces, letters that touch and small phones. With ten posts, the blog now has Older and Newer links and page numbers under its list. “Why the cursor stops blinking” is rewritten in plainer words.',
  },
  {
    date: '2026-12-28',
    title: 'Link straight to an accordion',
    body: 'A link to an accordion now brings you to it already open. To get the link, open the accordion and press Copy link. Try it on “A starting AGENTS.md” on Agentic Driven Development.',
    details: [
      'In Astro, use the new `PageAccordion`, which makes the link’s ending from the title. In plain HTML, give each `page-acc` an `id`, copy the button from `COMPONENTS.md` and load `kit/page-acc.js`.',
      'Existing links that end in an accordion’s `id` open it too.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'Pages that turn in place',
    body: 'The pages of a long list, such as a blog’s, can now turn without a reload, gliding back up to the top of the list. The Back button returns to where you were.',
    details: [
      'Wrap a list and its `Pager` in `<div data-paged>`. In Astro that is all; in plain HTML, also load `kit/pager.js`.',
      'Each page keeps its own URL, and the links still work without JavaScript, in a new tab and for search engines.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'Blog URL slugs match their titles',
    body: 'The URL slug of a blog post is now its full title: “Yellow on black, never on white” is at `/blog/yellow-on-black-never-on-white/`. The old, shorter URLs still work and lead to the new ones.',
    details: [
      'This is now a rule of the kit. The design check, `npx kernel-mono-check`, fails a post whose file name or `slug` is not its full title.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'Info tips',
    body: 'A new component puts a circled “i” beside a word or a label. Tap it on a phone, rest the mouse on it or tab to it, and it shows a short message. Try it under Feedback on the Components page.',
    details: [
      'In Astro, use `InfoTip`. In plain HTML, copy the markup in `COMPONENTS.md` and load `kit/info-tip.js`.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'A banner for announcements',
    body: 'A new component shows one short message, with an optional link, right under the top bar. Close it and it stays closed, until the message changes. The Components page has one at the top.',
    details: [
      'In Astro, pass `banner` to `BaseLayout`. In plain HTML, copy the markup in `COMPONENTS.md` and load `kit/banner.js`.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'Big titles no longer run into themselves',
    body: 'A title on two or more lines has more room between them. Before, the tail of a “y” could touch the dot of an “i” on the line below.',
    details: [
      'Every big heading now takes its line height from one token, `--leading-title`.',
    ],
  },
  {
    date: '2026-12-25',
    title: 'A gallery page',
    body: 'The menu has a new Gallery page: twelve artworks, each shown whole at its own shape and never cropped, with alt text and a caption. They appear in the kit’s two layouts, masonry columns and rows that share a height.',
    details: [
      'In Astro, use `<Gallery items={items} />`, and add `variant="rows"` for rows. In plain HTML, the classes are `.gallery` and `.gallery--rows`.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Date and time popups in the kit’s own style',
    body: 'A date field can now open a calendar that matches the site, and a time field opens columns for the hour, minute, and AM or PM. You can do everything from the keyboard. The fields themselves are still the browser’s, so typing a date or time works as before.',
    details: [
      'In Astro, use `DateField` and `TimeField`. In plain HTML, wrap the input in `date-wrap` and load `kit/date-picker.js`.',
      'Touch screens and Firefox keep their own popups, and so does a page without JavaScript.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Date and time fields in the kit’s own style',
    body: 'In Chrome and Edge, the calendar and clock icons are now drawn in the kit’s line, and the part of a date you are typing fills in the text’s color instead of the browser’s blue. They are still the browser’s own fields, so the keyboard, screen readers, date formats and phone pickers work as before.',
  },
  {
    date: '2026-12-16',
    title: 'Features is now Changelog',
    body: 'This list has the name it should have had: what changed, newest first. Old links to it still open it.',
  },
  {
    date: '2026-12-16',
    title: 'Links in the menu stay readable on hover',
    body: 'A link in the text of the open menu, or on any other dark block, now turns the bright accent when you point at it. Before, it turned the accent meant for the page, yellow on the yellow menu in the dark theme.',
  },
  {
    date: '2026-12-15',
    title: 'Long page titles at a blog title’s size',
    body: 'A page title over 30 characters is now set at the size of a blog post’s title, so it fills fewer lines on a wide screen. Short titles keep the large size.',
    details: [
      'In Astro, `PageTitle` counts the characters itself, and its `size` prop overrides the choice. In plain HTML, add `page-title--long`.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A check for your site against the kit’s rules',
    body: '`npx kernel-mono-check` comes with the kit. It reads your site’s source and lists each place that breaks a rule, with its file and line: a shadow, a weight the kit doesn’t use, text under its smallest size, a color from outside the kit, a hidden focus ring. Your agent fixes what it finds and runs it again until nothing fails. It needs only Node, and it doesn’t replace looking at the pages or the accessibility tests.',
    details: [
      'Each kit has its own rules: Kernel Mono is Martian Mono at 300, 400, 600 and 800, nothing under 14px, no all-caps text.',
      'A line that breaks a rule on purpose says so in a comment, `kit-allow`, with the rule and the reason, and the check lets it pass.',
      'Step 4 of Agentic Driven Development, “Check the result”, now starts with it.',
      'In this demo, the questions under “Agent builds” and the labels in the Contact panel are now semibold, Kernel Mono’s label weight. They were bold, a weight the kit doesn’t use; the check found them.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A pair of braces in the home page’s hero',
    body: 'The hero now carries a pair of curly braces drawn as engraved guilloché line work, in the slab mark’s color, the lattice inside them slowly flowing in from their ends. On a wide screen they stand beside the title as { }; on a narrower one they lie one above and one below the lead, framing it. The motion rests while the hero is out of view and never runs with Reduce Motion on.',
    details: [
      '`SlabHero` has an `art` slot. Art marked `slab-hero-art--beside` shows beside the text from 1200px; below that, `slab-hero-art--under` shows under the text, or a pair marked `slab-hero-art--above-lead` and `slab-hero-art--below-lead` frames the lead.',
      'The hero’s title runs larger on a phone, up to 5rem, so “Kernel” fills the slab.',
      'The top bar now says “geek out on Monospace”.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A featured post on the slab, with a terminal',
    body: 'The blog opens with its newest post on the slab, like the home page’s hero, and beside it a small terminal showing the post’s first lines: “head” and the file’s name, the paragraph, and a cursor that blinks three times and holds still. A post no longer needs a cover image to be featured, and the featured post leaves the list below it.',
    details: [
      '`Terminal` is a new component: a window in the slab mark’s colors with a title bar, a command, its output and the cursor. The prompts and the cursor are hidden from screen readers; the output is read as text.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A deeper gold slab in the dark theme',
    body: 'In the dark theme the slab (the hero, page titles on a block, the open menu) is now a deeper gold, #cfac00, so a whole block of it sits calmer than the yellow type. Black text on it still reads at 8.9:1. Yellow type, icons and buttons keep #f7d117, and the light theme is unchanged.',
    details: [
      'The “new” dot in the open menu takes the slab mark’s color, so it no longer sits yellow on gold.',
      'The dark favicon and share card use the gold too.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'Colored commands and prompts',
    body: 'The command that installs the skill, and the other commands in the demo’s terminal blocks, are colored with the kit’s code colors, like the code on Beautiful Code: the prompt muted, the program, its flags and the names it takes each in their own color. The prompt to copy into your agent takes a lighter touch of the same colors, and Copy prompt is now the yellow primary button.',
    details: [
      'Copying the prompt still copies it word for word: the colors are only on the page.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Kernel Mono',
    body: 'A new theme on the Swiss Minimal kit: everything in Martian Mono, headings at its widest, black and white pages with yellow buttons and headings, a slab of color for the hero and the open menu, and a set of line icons. Nothing is set in all caps.',
    details: [
      'In the dark theme yellow is the voice: text, icons, the focus ring and whole slabs. In the light theme it only ever sits on black.',
      'Icon tiles on the home page, and square icon buttons in the top bar, the theme toggle among them.',
    ],
  },
];

/** The newest feature's date; the "new" dot compares against it. */
export const latestFeatureDate = features[0].date;
