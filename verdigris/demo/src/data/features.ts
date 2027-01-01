import type { Feature } from '@agentic-design-kits/verdigris/types';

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
    title: 'Slightly darker secondary text in light',
    body: 'In light, muted text (dates, counts, sublines, captions) is a deeper green-gray, `#445250` in place of `#566460`. Its contrast on the page goes from 5.3:1 to 7.0:1. Dark is unchanged.',
  },
  {
    date: '2026-12-31',
    title: 'Body text back at medium weight',
    body: 'Body text is set in Cormorant at 500 again, in place of 300, whose thin strokes were hard to read at text sizes. Every paragraph, list item and card summary changes with it, and so do sublines, captions and footnotes. Lines stay 1.6 apart, and large titles and leads stay light.',
    details: [
      'Sites on the kit get the change through one token, `--weight-body`, with no markup to touch.',
    ],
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
    body: 'Press Older under the list of posts and the next page takes its place without a reload, gliding back up to the top of the list. The Back button returns to where you were. Try it on the Blog page.',
    details: [
      'Wrap a list and its `Pager` in `<div data-paged>`. In Astro that is all; in plain HTML, also load `kit/pager.js`.',
      'Each page keeps its own URL, and the links still work without JavaScript, in a new tab and for search engines.',
    ],
  },
  {
    date: '2026-12-28',
    title: 'Blog URL slugs match their titles',
    body: 'The URL slug of a blog post is now its full title: “The green that copper grows” is at `/blog/the-green-that-copper-grows/`. The old, shorter URLs still work and lead to the new ones.',
    details: [
      'This is now a rule of the kit. The design check, `npx verdigris-check`, fails a post whose file name or `slug` is not its full title.',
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
    title: 'Lines of a big title no longer touch',
    body: 'A big title on two or more lines has more room between them, to suit Cormorant’s long ascenders and descenders. Before, the tail of a “g” or “y” could touch a tall letter on the line below.',
    details: [
      'The line heights are two tokens, `--leading-title` for the largest titles and `--leading-heading` for section titles.',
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
    title: 'Code is easier to read',
    body: 'Code, in a block or in a sentence, is now set at regular weight, 400. It had been taking the light 300 of the body text, which suits Cormorant but left Source Code Pro’s strokes too thin.',
    details: [
      'The code samples on Components are now colored the same way as the ones on Beautiful Code.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Features is now Changelog',
    body: 'This list has the name it should have had: what changed, newest first. Old links to it still open it.',
  },
  {
    date: '2026-12-16',
    title: 'Links in the menu stay readable on hover',
    body: 'A link in the text of the open menu, or on any other dark block, now turns the bright accent when you point at it. Before, it turned the accent meant for the page, a dark green that nearly vanished in the light theme.',
  },
  {
    date: '2026-12-16',
    title: 'A warmer paper in the light theme',
    body: 'In the light theme the page is now `#f6edd7`, a soft cream a little warmer than the one it had. It stays easy on the eyes when the screen itself is warmed in the evening, as Night Shift does, and every text color keeps its contrast.',
    details: [
      'The favicon and the light share card use the new cream too, so a link preview matches the page. The dark theme is unchanged.',
    ],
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
    title: 'Lighter body text with more room between lines',
    body: 'Body text is now set in Cormorant’s lightest weight, 300, in place of 500, and its lines are 1.6 apart in place of 1.5: 35px lines from 768px wide and 32px on phones. Every paragraph, list item, card summary and post paragraph changes with it, and every text color keeps its contrast in both themes.',
    details: [
      'Sites on the kit get the change through two tokens, `--weight-body` and `--leading-body`, with no markup to touch.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A deeper green behind the dark theme',
    body: 'In the dark theme the page is now `#031816`, a deeper verdigris green in place of the grayer green-black it had. Every text color keeps its contrast: ink, muted text, verdigris links and copper headings all read as they did before.',
    details: [
      'The favicon, the rosette picture, the share cards and the rosette at the top of the README use the new green too, so a link preview matches the page.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'A check for your site against the kit’s rules',
    body: '`npx verdigris-check` comes with the kit. It reads your site’s source and lists each place that breaks a rule, with its file and line: a shadow, a weight the kit doesn’t use, text under its smallest size, a color from outside the kit, a hidden focus ring. Your agent fixes what it finds and runs it again until nothing fails. It needs only Node, and it doesn’t replace looking at the pages or the accessibility tests.',
    details: [
      'Each kit has its own rules: Verdigris is Cormorant at 300, 500 and 600, nothing under 18px, no all-caps text.',
      'A line that breaks a rule on purpose says so in a comment, `kit-allow`, with the rule and the reason, and the check lets it pass.',
      'Step 4 of Agentic Driven Development, “Check the result”, now starts with it.',
      'In this demo, the questions under “Agent builds” and the labels in the Contact panel are now semibold, Verdigris’s label weight. They were bold, a weight the kit doesn’t use; the check found them.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'Colored commands and prompts',
    body: 'The command that installs the skill, and the other commands in the demo’s terminal blocks, are colored with the kit’s code colors, like the code on Beautiful Code: the prompt muted, the program, its flags and the names it takes each in their own color. The prompt to copy into your agent takes a lighter touch of the same colors, and Copy prompt is now the filled primary button.',
    details: [
      'Copying the prompt still copies it word for word: the colors are only on the page.',
      'The footer now links to Kernel Mono too, the newest kit, with its >_ mark in black, or gold in dark.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'The home page shows how to prompt your agent',
    body: 'The home page now follows the same three steps as Agentic Driven Development: install the skill, describe your application, check the result. “Use it with your agent” starts with the command that installs the skill, then the prompt to copy, then “Keep prompting in plain words”: four example prompts, beside the components the agent builds for each.',
    details: [
      'On Agentic Driven Development, the second step is now “Describe your application”, and the table of example prompts is headed “Prompt your agent in plain words”, with “You prompt” over its first column.',
      'The home page links straight to “Restyling a site you already have?” on Agentic Driven Development, at /agentic-driven-development/#restyle.',
    ],
  },
  {
    date: '2026-11-29',
    title: 'Agentic Driven Development: build a site with an agent, in four steps',
    body: 'The page on building or restyling a site with an AI coding agent is now called Agentic Driven Development, at /agentic-driven-development/, and sits second in the menu. It is much shorter: example prompts in a table with headings, four numbered steps from installing the skill to checking the result, and the longer parts folded into accordions. Old links to /agents/ still work.',
    details: [
      'A code block can wrap. `pre--wrap` is for text you copy rather than read as code, like a prompt for an agent or a notes file: its lines wrap at the block’s edge and a long URL breaks anywhere, so nothing scrolls sideways. Source code still scrolls.',
      'The starting AGENTS.md on the page is colored as Markdown with the kit’s code colors: the heading, list markers, links and names in backticks.',
      'A hero title breaks a word too wide for a phone instead of letting it run off the screen. A soft hyphen in the word breaks it cleanly, as “Develop-ment” does on this page.',
      'In the menu, Blog now comes before Work.',
    ],
  },
  {
    date: '2026-11-27',
    title: 'Galleries, videos and related posts inside a post',
    body: 'A post written in MDX can now hold components between its paragraphs: a gallery, a YouTube or Vimeo video, or a card that points to another post. A gallery or a video opens out to the width of the page, centered on the same line as the text, and `width="text"` keeps one in the post’s 45rem column; cards keep to the column. The new post “Pictures and films inside a post” shows them all.',
    details: [
      '`VideoEmbed` plays a YouTube or Vimeo video from the address you’d share. YouTube comes from youtube-nocookie.com and Vimeo with Do Not Track, so neither sets a tracking cookie before you press play. It loads lazily, never autoplays, and needs a title for screen readers.',
      '`PostCard` points to another post: a small label, the linked title, its summary, the date and topics, and the post’s cover as a small square beside it. In the demo, `<RelatedPost slug="…" />` looks the post up by its file name, so the card keeps up when the post changes, and a wrong name fails the build.',
      'The post’s list and figure styles no longer reach a component inside it, so a gallery keeps its own spacing and has no bullets.',
    ],
  },
  {
    date: '2026-11-23',
    title: 'Brighter muted text in dark, and one size for reading',
    body: 'In dark, muted text (dates, counts, sublines, captions) is a lighter green-gray, #b4c3be in place of #a6b5b0, so secondary lines read as easily as the rest. Body text is a step smaller, 20px on phones and 22px from 768px, and card summaries and a dated list’s notes now take that same size and line height, so all reading text on a page is set alike, blog posts included. Lines are a little tighter too, at 1.5 in place of 1.55. An h4 has a style of its own, a step above body.',
    details: [
      'Muted is 10.0:1 on the dark page. Light is unchanged.',
      'Body text was 22px then 26px. Verdigris now sets it itself, `size-200` then `size-300`, a step under Swiss Minimal’s.',
      '`.card-summary` and a dated list’s dates, titles and paragraphs no longer set a size or line height: they take the text around them.',
      'Any `h4`, in Markdown or markup, is `size-500` (28px) in the semibold weight at a 1.3 line height.',
      'A post’s paragraphs were larger than the page’s, up to 26px, while its lists were not. Now every paragraph and list item in a post is body text, and a post header’s lead is the same style as any other lead.',
      'Captions, footnotes and the footer note now share one size, `size-200` (20px), in `muted` at a 1.4 line height.',
      'No paragraph is muted any more: every `p` is `ink`, card summaries included, and `muted` is left to meta, dates, numbers and labels.',
      'The primary button’s colors are tokens on `.btn`: `--btn-bg`, `--btn-fg` and `--btn-hover-bg`. Its hover mixes 15% of ink into the fill in place of a brightness filter, so the text’s contrast rises: 7.5:1 in light and 9:1 in dark.',
      'A plain h3 has a style of its own, between a section’s h2 and h4: `size-600`, then `size-700` from 768px, in the strong weight. `.h3` and `.h4` give the heading styles to any element, and Type and color now shows H2, H3 and H4 headings in turn.',
      'h3 and h4 headings are copper, like rubrics: `copper-text` on the page and `copper-bright` on a bar, from the new `--heading-color` and `--heading-color-bar` tokens. Section titles (h2) and body text stay in ink.',
      'A card’s title and the featured post’s title are no longer links: the button is each one’s only link. That makes one tab stop per card, one link per card for screen readers, and every word selectable.',
    ],
  },
  {
    date: '2026-11-23',
    title: 'The footer links to related sites',
    body: 'The footer can now list a few related sites in a column of their own, each with the mark from that site’s top bar, in its own colors. Here it links to agenticdesignkits.com, with its vermilion ∞, and to Swiss Minimal, with its Swiss cross in vermilion. From 1024px the footer has three columns: the name on the left, the site’s links in the middle and the related sites on the right.',
    details: [
      'In Astro, give `Footer` a `related` list of `RelatedSite`: a `label`, an `href`, and optionally a `mark` (the `d` of a filled path in a 24×24 box) and a `color` with `light` and `dark` values.',
      'Each link ends with the ↗ of a link that leaves the site. The column is a `nav` of its own, named “Related sites” (`relatedLabel` changes it).',
      'On a phone the footer stacks as before. From 768px the related sites go under the site’s links, and from 1024px into a third column.',
      'A footer without `related` is unchanged. In plain HTML, the classes are `.site-footer-related` and `.site-footer-mark`.',
    ],
  },
  {
    date: '2026-11-18',
    title: 'A gallery for artwork',
    body: 'A new Gallery shows artwork whole, each image at its own shape and never cropped, with alt text and a caption under each. It comes in two layouts, masonry columns and rows that share a height, both on the new Gallery page in the menu.',
    details: [
      'In Astro, `<Gallery items={items} />`, each item a `GalleryItem`: `src` (an imported image, or a URL with its `width` and `height`), `alt`, which is required, and an optional `caption`.',
      'Masonry, the default, is one column on a phone, two from 640px and three from 1024px. `variant="rows"` lines up the images’ bottom edges, and a wide image takes more of its row.',
      'The kit reads nothing from the image files: alt text and captions come from `items`, written by hand or filled in by a tool that reads the files’ metadata.',
      'Captions use the image caption style, `size-300` in `muted` and italic. In plain HTML, the classes are `.gallery` and `.gallery--rows`.',
    ],
  },
  {
    date: '2026-11-17',
    title: 'Notes in a list',
    body: 'A list row can now hold a short note: a paragraph, a bullet list or a few lines of code, read where it is rather than clicked through. From 768px its date sits in a box, “Nov 17” over “2026”, in a thin accent outline. The Note row entry on Components shows three.',
    details: [
      'In Astro, give `Row` a `date` (an ISO date) and put the note in its slot. `heading` sets the title’s level, and `Section` takes `dated` to line its header up with the dates.',
      'On phones the date is one muted line over the title, “Nov 17, 2026”.',
      'A note row never fills, so a link in a note is an ordinary underlined link.',
      'The date column is the `note-date` token, and the least width of the box is `note-date-box` (6.5rem), so every box matches.',
    ],
  },
  {
    date: '2026-11-17',
    title: 'Code is a notch smaller',
    body: 'Inline code and code blocks are set a little smaller beside the text around them, so a few lines of code no longer read nearly as large as the prose.',
    details: [
      'Inline code is now 0.68em of the text around it, never under 14px.',
      'A code block is 0.65em, about 17px beside 26px text, never under 16px. The 18px floor is for Cormorant’s small x-height; Source Code Pro’s is large.',
    ],
  },
  {
    date: '2026-11-17',
    title: 'Row sublines are easier to read',
    body: 'The line under a list row’s name, such as “Point it at the kit’s USING.md and DESIGN.md” on the home page, is now a step larger, 22px, and in dark mode a little brighter. The rows on agenticdesignkits.com have it too.',
    details: [
      'In Astro, `Row`’s `meta` has it with no change. In plain HTML, the subline is `<span class="row-meta muted block">`.',
      'Its color is the new `row-meta` token: `muted` in light, #bdc5bd in dark. A hovered, focused or active row still turns it to the row’s text color.',
    ],
  },
  {
    date: '2026-11-16',
    title: 'Your choice of light or dark mode follows you here',
    body: 'Pick light or dark mode on agenticdesignkits.com, then open a demo from it, and the demo opens the same way, and remembers it.',
    details: [
      'A link can carry the choice as `?theme=light` or `?theme=dark`. `BaseLayout` applies it before the page draws, saves it as the site’s choice and takes it out of the address bar.',
      'With no choice made, nothing is passed and every site follows the system setting.',
      'A site without Astro gets the same from the no-flash script in `DESIGN.md`.',
    ],
  },
  {
    date: '2026-11-16',
    title: 'Buttons that leave the site say so',
    body: 'A button that goes to another site now ends with the font’s own north-east arrow, ↗, as a link that leaves the site already did. The Secondary button entry on Components shows one.',
    details: [
      'Add `<span class="ext-arrow" aria-hidden="true">↗</span>` after the label. It sits at 1.3 times the label’s size, in its color, without making the button taller.',
      'In Astro, `CardGrid` cards and `Cta` take `external`, which adds it for you.',
      'A sister site counts as another site. A button within the site, and the top bar’s buttons, never have it.',
    ],
  },
  {
    date: '2026-11-16',
    title: 'Rows that link look it, and only where they do',
    body: 'A list row used to fill under the pointer anywhere along its width, though only its title linked. Now a linked title is underlined, an arrow in a verdigris circle can link to the same place, and the row fills only while one of them is hovered. The List row entry on Components shows it.',
    details: [
      'The row fills only while its title, arrow or star is hovered (on a pointer that hovers) or focused from the keyboard. On a phone, a tap no longer leaves it filled.',
      'In Astro, add `arrow` to a `Row` with an `href`. The class is `.row-arrow`; it is for the pointer only, so the keyboard and screen readers meet the row once, at its title.',
      'Every link underlined at rest (`.link`, a row title, links in a post and in the footer’s note) now thickens its underline to 2px on hover and on keyboard focus. Buttons keep their own states.',
    ],
  },
  {
    date: '2026-11-16',
    title: 'The oval badge in verdigris',
    body: 'The oval badge has an accent version, drawn in verdigris, for the one badge that matters on a screen. It comes outlined or solid. The Oval badge entry on Components shows both.',
    details: [
      'In Astro, add `accent` to `Ellipse`, alone or with `solid`. The class is `.ellipse--accent`.',
      'On a `bar` surface it switches to `accent-bright`.',
      '`COMPONENTS.md` says when to use it: one accent badge to a screen, and never in copper, which is for ornament and labels that mark nothing.',
    ],
  },
  {
    date: '2026-11-15',
    title: 'List rows and sections, ready to import',
    body: 'Numbered rows and their section header are now components in the kit, `Row` and `Section`, so an agent no longer copies them from this demo. The instructions for a new site now start from an empty folder and need nothing from GitHub.',
    details: [
      'Import them as `@agentic-design-kits/verdigris/astro/Row.astro` and `Section.astro`. ListRow in `COMPONENTS.md` has their props and the full markup.',
      '`Hero` takes a `Rosette` in its new `art` slot, so a hero with one needs no hand-written markup. The home page uses it.',
      'A form where every field is required drops the required marks with `data-required-marks="off"`.',
      '`COMPONENTS.md` now gives Verdigris’s own sizes and weights, where it used to quote Swiss Minimal’s.',
      '`USING.md` now gives the command that makes the project, the Tailwind setup, the favicon, which pages to test, and a test to copy that fails on capitals.',
      '`COMPONENTS.md` now covers a section with nothing numbered, a `textarea`, and a contact form with nowhere to send.',
    ],
  },
  {
    date: '2026-11-15',
    title: 'An agent built a site, and I timed it',
    body: 'A new post records one run of the prompt on Agents, in an empty folder: what the agent built, how long it took, and where the kit’s instructions let it down.',
    details: ['The prompt no longer ends with “Accent: verdigris”: the kit has one palette, so there was nothing to set.'],
  },
  {
    date: '2026-11-15',
    title: 'The kit as a skill for your agent',
    body: 'The kit can now be installed as an agent skill. With it, your agent finds the kit’s rules by itself whenever a task calls for them, with no pointer to the docs in your prompt.',
    details: [
      'Install it with `npx skills add danny-englander/agentic-design-kits --skill verdigris`. Agents has the line to copy.',
      'The package now carries an `llms.txt`: an index of its files for agents, beside `USING.md`.',
      'Blog posts are now shared with their own picture, and search engines are told what the site and each post are.',
    ],
  },
  {
    date: '2026-11-15',
    title: 'Larger captions, and rows that fill only when they lead somewhere',
    body: 'Captions under pictures are now 22px, up from 18px. A list row fills under the pointer only when it holds a link or a button, so a row of plain text no longer looks like something to click.',
    details: [
      'The row examples on Components now have linked titles.',
      'The post on copper green has a new picture.',
    ],
  },
  {
    date: '2026-11-14',
    title: 'Steps for your agent, in the package',
    body: 'The package now carries `USING.md`: the steps for starting a new site with the kit, and for restyling an existing one. Your agent finds it in `node_modules/@agentic-design-kits/verdigris/`, beside the rules, with no trip to GitHub.',
    details: [
      'The prompts on the home page and on Agents now point at it.',
      'The package’s page on npm is now written for someone installing it, with links that work there.',
    ],
  },
  {
    date: '2026-11-14',
    title: 'A truer verdigris',
    body: 'The accent is now the green of weathered copper in place of teal, the copper is warmer, and the rosette turns in a brighter green and orange, every pairing passing WCAG AA in both themes.',
    details: [
      'The rosette has its own color tokens, `--rosette-verdigris` and `--rosette-copper`, and turns once every 30 seconds. Its switch now reads “Turn the rosette”.',
      'Code is a step smaller beside the text, and the page title’s lines sit a little closer.',
      'Sites on the kit get the new colors when they update. Nothing to change in your CSS.',
    ],
  },
  {
    date: '2026-11-14',
    title: 'A wide featured post',
    body: 'The blog now opens with its featured post across the full width, over a 16:9 picture. PostFeature picks this layout for a landscape image and keeps text beside a square one.',
    details: ['The featured post’s label and date, and the dates in the list of posts, are a step larger.'],
  },
  {
    date: '2026-11-14',
    title: 'Every OpenType feature in Cormorant',
    body: 'The Type and color page now shows each of Cormorant’s OpenType features off and on, a playground for trying them together, and the font’s ornaments, arrows and signs.',
    details: [
      'Cormorant is now one variable font file for upright and one for italic, in place of six, so a page downloads about half as much font, and any weight from 300 to 700 is there.',
      'Sites on the kit get the new font files when they update. Nothing to change in your CSS.',
    ],
  },
  {
    date: '2026-11-13',
    title: 'Posts set like a title page',
    body: 'A blog post now opens on a centered axis: the label in copper between two asterisms, a larger title, the lead in italic and the byline as one line parted by lozenges. The text is a step larger, at a wider measure.',
    details: [
      'A post ends with an asterism. Markdown footnotes are styled, with the notes under a rule at the end.',
      'A post with no picture takes a fleuron between its header and its text.',
      'Code blocks are smaller beside the larger text, and the site name in the top bar is larger.',
    ],
  },
  {
    date: '2026-11-13',
    title: 'Verdigris is on npm',
    body: 'The kit is now a package on npm, so a site installs and updates it like any other dependency: `npm install @agentic-design-kits/verdigris`. Swiss Minimal still comes with it.',
    details: [
      'The package has a new name, `@agentic-design-kits/verdigris`, to go with the repository’s new name, Agentic Design Kits.',
      'Sites that installed a release file: install the npm package, remove `verdigris`, and change `verdigris/` to `@agentic-design-kits/verdigris/` in your imports.',
      'Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026.',
    ],
  },
  {
    date: '2026-11-13',
    title: 'Type and color',
    body: 'A new page at /type-and-color/ shows every type style and every color token, with its light and dark values and contrast. Copper now has its own utilities: `text-copper-text`, `text-copper-bright` and `text-copper`.',
  },
  {
    date: '2026-11-11',
    title: 'Install the kit as a package',
    body: 'Verdigris now installs with one npm command, and brings Swiss Minimal with it. It lives beside Swiss Minimal in one repository, and the two are released together.',
    details: [
      'Each release on GitHub attaches `verdigris.tgz`, and a site installs it by its URL. The README has the command.',
      'Import everything from `verdigris`: `verdigris/tailwind.css`, `verdigris/astro/Hero.astro`, `verdigris/output.js`.',
      'The kit’s source is now the `verdigris/` folder of the Swiss Minimal repository. The old repository is archived.',
    ],
  },
  {
    date: '2026-11-08',
    title: 'Beautiful Code',
    body: 'A new page at /beautiful-code/ shows highlighted code in the theme’s colors, with samples in JavaScript, Bash, Python, Java and C#. Each block has a file name and a Copy button.',
  },
  {
    date: '2026-11-06',
    title: 'Verdigris',
    body: 'A new theme on the Swiss Minimal kit: Cormorant type, verdigris and copper, the scotch rule, ornament from the font, and a set of drawn marks. Nothing is set in all caps.',
  },
];

/** The newest feature's date; the "new" dot compares against it. */
export const latestFeatureDate = features[0].date;
