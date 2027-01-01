# Kernel Mono

A terminal-tinged look built on Swiss Minimal's grid: one font family (Martian Mono, a monospace font), black and white pages with yellow as the only color, slabs of color and line icons. The structure stays Swiss; the type is set in equal cells. It works for a developer tool, a studio, a portfolio or a journal; nothing in it assumes a subject.

## What to load

Kernel Mono is a package for **any web stack**: plain CSS and a few small vanilla scripts, with Astro components and a Tailwind v4 entry point as optional extras. On Astro with Tailwind v4, install it (`npm install @agentic-design-kits/kernel-mono`) and import from `@agentic-design-kits/kernel-mono`: `@agentic-design-kits/kernel-mono/tailwind.css`, `@agentic-design-kits/kernel-mono/astro/Hero.astro`, `@agentic-design-kits/kernel-mono/output.js`, `@agentic-design-kits/kernel-mono/types`. On any other stack, link Swiss Minimal's `theme.css`, then `kit/fonts.css` and `kit/kernel-mono.css`, and load Swiss Minimal's scripts, as `USING.md` describes ("A new site on any stack"); the Astro components are Astro-only. It is built on Swiss Minimal, which is installed with it. The paths below say where each file lives: `kit/` and `fonts/` are this package, and the ones marked Swiss Minimal are in `node_modules/@agentic-design-kits/swiss-minimal/kit/`.

- `kit/tailwind.css`: the entry point for a Tailwind site. Imports Swiss Minimal's `tailwind.css` (Tailwind itself, `theme.css` in the `components` layer, and the token utilities), then `fonts.css` and `kernel-mono.css` in the same layer. See "With Tailwind v4".
- `theme.css` (Swiss Minimal): every token (light and dark modes), the base styles and every component class, in plain CSS. It brings Swiss Minimal's own typefaces; `kit/fonts.css` here sets `--font-sans` and `--font-mono` to Martian Mono after it, and `kit/astro/font.ts` names the font Kernel Mono's `BaseLayout` preloads.
- `kit/kernel-mono.css`: everything that makes this Kernel Mono: token overrides, the slab, the square icon buttons, the tiles and the type. `tailwind.css` loads it after `theme.css`; a plain page links it after `theme.css`. It also works on its own, without Tailwind. Dark mode follows the system unless `<html data-theme="light|dark">` is set.
- `panel.js` (Swiss Minimal, imported as `@agentic-design-kits/kernel-mono/panel.js`): the slide-down panel's behavior, tabs included. Plain JavaScript, no dependencies, like the other scripts: `new-dot.js` (the "new" dot), `drawer.js` (the second, non-modal panel), `banner.js` (a message that can be closed), `info-tip.js` (a message behind a circled "i"), `jump.js` (jump to the current item), `marquee.js` (a scrolling title), `pager.js` (pages of a list that turn in place), `page-acc.js` (links that open an accordion), `file-pick.js` (the file picker), `date-picker.js` (a date or time field's popup), `output.js` (live output), `dialog.js` (fills in for the native dialog where a browser is behind), `favorites.js` (favorite stars) and `icon-controls.js` (icon buttons for rows built in the browser).
- The Astro components, imported as `@agentic-design-kits/kernel-mono/astro/Name.astro`. `BaseLayout`, `Mark`, `SlabHero` and `Tiles` are written here (`kit/astro/`); the rest are Swiss Minimal's, passed on by `kit/shared/`: Hero, PageTitle, PageAccordion, Section, Row, PostList, PostFeature, Pager, PostHeader, PostNav, Footer, BottomBar, DateField, TimeField, FilePicker, SummaryList, OutputPanel, Dialog, Ellipse, NumCircle, MenuButton, MenuPanel, MenuItems, ThemeToggle, Banner, InfoTip, Drawer, DrawerButton, FavoriteButton, FeaturesList, Gallery, IconTemplates (needs `astro-icon`) and the types (`MenuItem`, `PanelTab`, `NewDot`, `Feature`, `Post`, `PostLink`, `GalleryItem`, `RelatedSite`). They use Tailwind utilities for layout and the kit classes for components.
- `kit/example.html`: a one-page demo using only `theme.css`, `fonts.css` and `kernel-mono.css`. Open it from the repository (it reads Swiss Minimal's `theme.css` from the `kit/` at the root) to see what "correct" looks like.
- `fonts/MartianMono-VF.woff2` (variable: weights 100 to 800, widths 75% to 112.5%) and `fonts/MartianMono-LICENSE.txt`, SIL OFL 1.1. Keep the license beside the font. The repository also keeps the static OTFs in `fonts/otf/`, for design tools; sites never load them, and the npm package leaves them out.
- `tokens.json`: the token values as data. If a value in `theme.css` ever differs, `tokens.json` wins.

Put this in `<head>` before first paint so a saved theme does not flash:

```html
<script>
  try {
    var u = new URL(location.href), t = u.searchParams.get('theme');
    if (t === 'light' || t === 'dark') {
      localStorage.setItem('theme', t);
      u.searchParams.delete('theme');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } else t = localStorage.getItem('theme');
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  } catch (e) {}
</script>
```

A link from another site can carry the visitor's choice as `?theme=light` or `?theme=dark`: the script applies it, saves it as this site's choice and takes it out of the address bar. A site that links to its sister sites adds it only when the visitor has picked a theme with the toggle (`<html data-theme>` is set), as the link is pressed; with no choice made, both follow the system setting. `BaseLayout` does all of this.

## Principles

- **Structure is Swiss.** One grid, flat color, square corners, and rules that do real work. Everything else on this page sits on top of that.
- **One family, one cell.** Martian Mono for everything: headings, text, labels and code. Weight, width and size tell the levels apart, never a second family.
- **Wide for headings.** Every big line (display, `h2`, page and post titles, menu items) is set at Martian Mono's widest, 112.5% (`--wide`). Body text stays at 100%.
- **One color, on black.** Yellow (`#f7d117`) is the only color. In dark it is the voice: text, icons, the focus ring; whole slabs take a deeper gold (`#cfac00`). In light it only ever sits on black. See Color.
- **The slab.** A block of solid color carries the home page's title, a page title on a block and the open menu. Black in light, gold in dark, with one word on a block of its colors reversed.
- **Icons beside words.** Line icons carry the look: tiles, the top bar, metadata. They never carry the meaning alone. See Iconography.
- **No all caps.** No all-caps text and no small caps, anywhere. See Content and voice.
- **Flat.** No shadows, gradients or glass. The kit's eight round marks stay.

## Content and voice

- Plain, short, declarative. "Send", "Menu", "All items". No exclamation marks, no emoji. A touch of the terminal is welcome where it reads plainly: a `>` prompt in a mark, `$` before a command.
- **No all caps, anywhere, for accessibility.** Capitals have no word shapes, so many readers go letter by letter, and some screen readers spell a capitalized word out. That covers `text-transform: uppercase`, small caps and capitals typed into a label. Labels, buttons and tabs are sentence case, kept to one or two words, and stand out by weight and place. Real acronyms in running text, like "AI", are fine.
- An oval badge holds a short lowercase word, never a country code.
- A filtered view always says what it shows: "All items", "Writing · 7 items".
- The site's name in the top bar is plain text at weight 600, with one small mark before it: the demo's is a `>_` prompt on a square of the slab's colors. Never a logo image.
- **Favicon.** The kit ships none, and a starter's own (Astro's logo) has to go. Draw a square SVG: the slab's color behind and the mark in the slab mark's color, swapped for dark inside the file, as hex, since a favicon can't read the page's variables:

  ```html
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <style>.s{fill:#0b0b0b}.p{stroke:#f7d117}@media (prefers-color-scheme:dark){.s{fill:#cfac00}.p{stroke:#0b0b0b}}</style>
    <rect class="s" width="32" height="32"/>
    <path class="p" d="M8 9.5l6.5 6.5L8 22.5M16.5 22.5h7.5" fill="none" stroke-width="3.25" stroke-linecap="square"/>
  </svg>
  ```

  Save it as `public/favicon.svg` and link it with `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, in `BaseLayout`'s `head` slot.

## Color

Light is the default. Dark keeps the same roles, with yellow and black trading places.

- Page: `paper` ground (white, or near-black in dark), `ink` text, `h2` and rules, yellow for `h3` and `h4` (on a black block in light), `muted` for secondary text, `rule` for thin dividers.
- **Yellow is never text on white.** `yellow` reads at 1.5:1 on white, which fails for text and for the 3:1 a focus ring or an icon needs. So in light, yellow text and marks sit only on black (the slab's mark, `h3` and `h4` on their black block, the current page in the open menu, labels on `bar`), and yellow as a fill always carries black text (the primary button). In dark it reads at 12.6:1 on `paper`, so it is text, links, icons and fills too.
- **The accent follows that rule.** `accent`, `accent-text` and `accent-ink` are black, black and yellow in light, and yellow, yellow and black in dark. So the focus ring and links are black in light and yellow in dark.
- **The primary button is yellow with black text in both themes** (13.2:1), set with Swiss Minimal's `--btn-bg` and `--btn-fg` on `.btn`. In the open menu it takes the slab mark's colors, so it never sits yellow on yellow.
- **The slab** (`slab`, `slab-ink`, `slab-mark`, `slab-mark-ink`): the hero, a `PageTitle` with `tone="bar"`, and the open menu with the top bar over it. Black with white text and a yellow mark in light; gold (`#cfac00`, deeper than `yellow`, 8.9:1 under black text) with black text and a black mark with yellow text in dark.
- **Dark surfaces stay dark in both themes:** the drawer, a bottom bar, a banner and the toast are `bar` with `bar-ink` text. The open menu is the exception: it is the slab, so it turns gold in dark.
- Small labels on `bar` are semibold `accent-bright` (yellow), never faded white.
- List rows fill on hover and when active: `row-hover-bg` / `row-active-bg` with every piece of text in `row-fg`. The active row also gets a 6px `row-edge`, yellow, on its left.
- **Code colors are the exception.** Highlighted code keeps Swiss Minimal's magenta, teal and orange, only inside `pre` and `code`, each passing 4.5:1 in both themes (5.5:1 and up on white). See CodeBlock in `COMPONENTS.md`.
- Don't add a color. A new state reuses these roles. `data-accent` changes nothing here: Kernel Mono has one palette.

## Type

One family, `--font-sans` and `--font-mono` alike: Martian Mono, falling back to the system's monospace. Code is set in the text's own family and size, and stands apart by weight.

| Style | Use |
| --- | --- |
| `display` | Hero title, `clamp(3rem, 10vw, 8rem)`, 800, width 112.5%, line height 1.2, -0.04em |
| `h2` | Section title, 2rem then 2.75rem from 768px, 800, width 112.5%, line height 1.2, -0.04em |
| `title` | A list item's name, 1rem then 1.25rem, 600 |
| `lead` | Intro paragraph, 1.125rem then 1.25rem from 768px, 300, line height 1.45. A post header's lead is the same style |
| `h3` | A heading under a section's `h2`: a plain `h3`, or `.h3` on any element. A subheading is always `h3` or `.h3`, never `.title`, which is a name in a list. `size-600` (1.25rem) then `size-700` (1.5rem) from 768px, 600, line height 1.15. Yellow type: straight on the page in dark; in light on a black block that hugs the words (`--heading-bg`) |
| `h4` | A heading a step above body, in any context (`h4` or `.h4`): `size-500` (1.125rem), 600, line height 1.3. Yellow type, on a black block in light, like `h3` |
| `body` | Body copy, 0.9375rem (15px) then 1rem from 768px, 400, line height 1.7. Every paragraph, list item, card summary and post paragraph is set this way: no reading text has a size of its own |
| `small` | Meta, sublines, counts, 0.875rem (14px), line height 1.5 |
| `note` | Captions, footnotes and the footer note: `size-200` (0.9375rem), `muted`, line height 1.5 |
| `label` | 1 to 2 words, sentence case, 600 |
| `code` | Code, file names, commands, keys: the text's own family and size, at 600. A code block at 0.9em, never under 14px |

- **14px is the floor,** as in Swiss Minimal. Martian Mono is wide and its x-height large, so 14px reads well; nothing goes under it.
- **Three weights:** 400 for reading, 600 for labels, names and inline code, 800 for headings. A lead may go light (300). No other weights.
- **Width is a level.** `font-stretch: var(--wide)` (112.5%) for every big heading; 100% for everything else. On a phone the top bar's site name narrows to 75% so it keeps to two lines beside its buttons. No other widths.
- **A paragraph is never `muted`.** Every `p` is `ink`, whether body text or `small`: never put `muted` or `text-muted` on one. `muted` belongs to meta, dates, numbers and labels, and to the kit classes that set it themselves.
- **Big headings share one line height,** `--leading-title` (1.2). Martian Mono's descenders are deep, so under about 1.11 the tail of a "y" touches the dot of an "i" on the next line. Never set a title tighter.
- Ligatures are off: in a monospace font every character keeps its cell. Figures are tabular already.
- Every size, weight, line height (`--leading-body`, `--leading-lead`, `--leading-small`, `--leading-tight`, `--leading-title`) and label style is a token at the top of `theme.css`, set for Kernel Mono in `kernel-mono.css`. A new rule uses these tokens, never a raw value.
- Code is plain HTML, no class, as in Swiss Minimal; see CodeBlock in `COMPONENTS.md`.

## Layout

- Content width `page-max` (88rem), centered in `.page`, with `gutter` side padding (1rem, 2rem from 640px).
- A 2px `ink` rule opens each section (`.rule-thick`).
- The home page opens with a `SlabHero` (the slab across the page, then `Tiles`); other pages with a `Hero` or a `PageTitle`.
- Hero with generous space (`space-12`, `space-20` from 768px), then sections separated by `space-16`. A hero image takes its layout from its shape: square or portrait sits beside the text, 50/50 from 768px; landscape goes under the text at the full page width. Phones always stack, text first.
- Section header: the 2px rule, then the grid row (range label, `h2` title, blurb). A section with nothing numbered in it has no range label, and its `h2` sits at the left edge of `.page`; see Section in `COMPONENTS.md`.
- List rows: 1px `rule` bottom border, none on the last row, `space-4` vertical padding. The row number sits `space-4` in from the left (1.25rem from 768px) so it stays clear of the active row's 6px edge.
- Mobile first. Rows stack on phones and become a column grid from 768px.
- Pages end with a `Footer`: the 2px rule, the site name and its links.
- A fixed bottom bar (`BottomBar`) is optional, and goes only on pages where something stays current while the page scrolls. On those pages, set `bar-h` to its height and reserve that space at the bottom of the page (`BaseLayout`'s `barHeight` prop does both). Without one, `--bar-h` is `0rem`.
- A page that needs a name but no hero opens with a `PageTitle`: one big `h1` across the width of `.page`, on the paper or on the slab (`tone="bar"`).
- A blog's index may open with a `PostFeature` (one post beside a square image) in place of a hero, kept at the top of every page when a `Pager` splits the list. A blog post opens with a `PostHeader`, its text in a `.post-body` under it, and ends with a `PostNav`. A post's URL slug is its full title: "Yellow on black, never on white" is `/blog/yellow-on-black-never-on-white/`, never a shortened one. A gallery or a video in a post runs the width of the page; `width="text"` keeps one in the column.
- Everything is square: `radius-none`. `radius-round` is for eight marks only: the spinner, the "new" dot (`.new-dot`), the drawer's "more below" arrow (`.drawer-more`), the radio button (`.radio`), the oval badge (`.ellipse`, at 50%), the number circle (`.num-circle`, at 50%), the circle around the banner's X (`.banner-close`, at 50%) and the info tip's "i" (`.info-tip-btn`, at 50%). The switch stays square.

## Iconography

- **Line icons, one set.** `Mark.astro` holds the kit's icons (prompt, menu, close, search, kit, note, folder, file, branch, terminal, grid, code, bolt, clock, date, copy, check, info, download, open, back, next, pen, feed): a 24px grid, a 1.75 stroke, round ends and joins. Add new ones in the same pen. `size="sm"` draws one at 18px.
- **Beside a word, never instead of one.** An icon next to its label is decorative and `aria-hidden="true"`; the word says it. An icon alone in a control needs a verb-first `aria-label` and a `title` tooltip.
- **Icons carry the way in, not the meaning:** the home page's `Tiles`, the top bar's square buttons, a date or a reading time with its icon. The value is always written out as text.
- **One color, always:** `currentColor`. In tiles the icon takes `accent-text` (black in light, yellow in dark) and the slab's ink on hover. Never a brand's own colors.
- **The top bar's buttons are square and 44px:** the menu, the theme toggle (a moon in light, a sun in dark: the theme it switches to, drawn in CSS) and any button a site adds. A text button ("Recent") keeps its words. Below 375px the site's mark makes way for the name, and with very large text the buttons drop below it, so the bar never makes the page scroll sideways.
- Third-party brand marks (YouTube, Spotify) use Simple Icons, and a few actions Material Symbols, through `astro-icon`.
- No icon font, no icon CDN: only the icons a page uses are in its HTML.

## Images

Photos, artwork, screenshots and product shots are welcome. The test is whether the image is content: it shows the work, the person, the place or the thing the page is about. Filler is not: stock mood shots, background textures, patterns behind text.

- **Plain rectangles.** Square corners, no border, frame, shadow, overlay, tint or filter. The image's own edge is the edge.
- **On the grid.** An image spans whole columns and lines up with the text edges beside it. Inside the page it is never wider than `page-max`; a full-bleed image runs edge to edge with no gutter.
- **Fixed shapes.** Use one of 1:1, 4:3, 3:2 or 16:9 and crop to fill (`.media` with `--ratio`). Images in one list share a ratio. The exception is a gallery of artwork (`Gallery`), which shows each image whole at its own shape.
- **Color stays.** An image keeps its own colors; they do not count as adding a color to the palette. Do not recolor or desaturate to match.
- **No text on images.** Titles and captions go beside or below. If text must sit on an image, put it on a solid `bar` block or the slab, never straight on the picture.
- **Captions** go below in `size-200` and `muted`, left aligned, sentence case. Credits use the same style.
- **Dark mode.** Do not dim or invert images. A light image on the dark page reads as a light block, which is fine; if the art has a dark version, swap it with the theme.
- **Loading.** Give every image its width and height (or a ratio) so the page does not jump. The empty box fills with `rule` until it loads. Lazy-load everything except the hero.
- **Alt text** says what the image shows in one sentence. An image that only repeats the text beside it gets `alt=""`.
- **No motion.** No parallax, zoom-on-scroll, slow pan or auto-advancing carousel. A hover may swap the image; it never scales it.

## Motion

- Short and purposeful: 150ms hover swaps, 400 to 550ms slides with `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Only the activity indicator, the spinner, the panel and drawer, a dialog, accordions and panel tabs, an overlong title, the jump flash and a cursor move. A title scrolls three rounds at most, then stops. A blinking cursor blinks three times, then holds still.
- **One exception: the hero's art.** Drawn art in `SlabHero`'s `art` slot may move for as long as it is on screen, the way the landing site's infinity sign does: slowly (a crest takes about 40 seconds to travel the demo's braces from hook to point), easing in and out rather than starting or stopping at once, resting while scrolled out of view, and never moving with Reduce Motion on. Its script checks `prefers-reduced-motion` itself, since `theme.css` can't stop a redrawn path. Nothing else loops, and nothing with text in it.
- Hover labels wait 350ms before they show, so passing the pointer over the top bar doesn't flicker them.
- Always honor `prefers-reduced-motion`; `theme.css` switches slides, fades and loops off.

## States and accessibility

- Focus ring: 3px solid `accent` outline, 2px offset, on everything focusable: black in light, yellow in dark, and the slab's ink on the slab. Never hide it.
- A link underlined at rest (`.link`, a linked row title, links in `.post-body` and in the footer's note) thickens its underline to 2px on hover and on keyboard focus, in its own color. On hover, `.link` also turns `accent-text` on `paper` and `accent-bright` on a dark surface or in a filled row; on a dark block of your own, set `--link-hover: var(--accent-bright)`. Buttons keep their own states. Don't mark hover with a thick accent underline: that marks the current page.
- Every page starts with a skip link and has one `<main>`, so a keyboard user can go past the top bar. `BaseLayout` writes both; see SkipLink in `COMPONENTS.md`.
- Hand cursor on everything clickable (`theme.css` sets it, since Tailwind v4 removes it from buttons).
- Hover keeps text readable: when a row or button fills, its text switches to the opposite color.
- Pressed filter buttons use `aria-pressed="true"`; the current page uses `aria-current="page"`.
- External links announce "(opens in a new tab)" to screen readers.
- A button that goes to another site ends with the font's ↗ after its label (`.ext-arrow`, hidden from screen readers), as a text link that leaves the site does ("Site ↗"). A sister site counts. A button within the site never has it, and the top bar's buttons, which are navigation, stay as they are.
- A control's name says what it does, verb first: "Show Field notes in the list", "Remove: Field notes". A toggle keeps one name and uses `aria-pressed`.
- When a control is about to disappear with focus on it (a removed row, an arrow that hides once used), move focus to the next sensible place first.
- Remember things in localStorage only as a convenience: wrap every read and write, and make the page work the same without it.
- Text at 14px or more, contrast 4.5:1 or better in both themes.
- No all caps, as a rule of the kit. The stylesheet never uppercases (`--label-case` is `none`, and Tailwind's `uppercase` utility is not generated), so a site only breaks the rule in its own CSS or by typing in all caps. `USING.md` has a test to copy that fails on uppercase or small caps in a site's built CSS.

## Components

Every component is a plain CSS class in `kit/theme.css` (loaded through `kit/tailwind.css`); there is no JavaScript bundle, only a few small plain scripts for the pieces that need behavior. In short: **Skip link** (`.skip-link`), **Top bar** (`.topbar`), **Banner** (`.banner`, with `kit/banner.js`), **Outlined button** (`.topbar-btn`, `.burger`), **Hover label** (`data-tip`), **Info tip** (`.info-tip`, with `kit/info-tip.js`), **Primary button** (`.btn`), **Secondary button** (`.btn-outline`, `.btn-group`), **Tertiary button** (`.btn-outline--tertiary`), **External arrow** (`.ext-arrow`, on any button or link that leaves the site), **Slide-down panel** (`.panel`, with `kit/panel.js`), **Menu** (`.menu-list`, `.acc`, `.submenu`), **Panel tabs** (`.panel-tabs`, `.panel-tab`), **"New" dot** (`.new-dot`, with `kit/new-dot.js`), **Field** (`.field`), **Select** (`.select-wrap`, `.select`), **Date and time** (`.field` on `type="date"`, `time`…; `.date-wrap` with `kit/date-picker.js` for the kit's own popups), **File picker** (`.file-pick`, with `kit/file-pick.js`), **Switch** (`.choice`, `.switch`), **Radio button** (`.choice-group`, `.radio`), **Filter buttons** (`.chip`), **Favorite star** (`.fav-btn`, with `kit/favorites.js`), **Page accordion** (`.page-acc`, with `kit/page-acc.js` so a link opens it), **List row** (`.row`, `.row-arrow`, with `Section.astro` and `Row.astro`), **Note row** (`.row--note`, `.row-body`, `Row.astro` with `date`), **Section** (`.rule-thick` and an `h2`), **Bottom bar** (`.bottom-bar`, optional), **Jump to current** (`.jump-btn`, with `kit/jump.js`), **Scrolling title** (`.marquee`, with `kit/marquee.js`), **Dialog** (`.dialog` on `<dialog>`, with `kit/dialog.js`), **Toast** (`.toast`), **Loading note** (`.loading-note`), **Drawer** (`.drawer`, with `kit/drawer.js`), **Slab** (`.slab`, `.slab-mark`), **Slab hero** (`.slab-hero`, `SlabHero.astro`), **Tiles** (`.tiles`, `.tile`, `Tiles.astro`), **Terminal** (`.terminal`, `Terminal.astro`), **Mark** (`.mark`, `.mark--sm`, `Mark.astro`), **Site mark** (`.site-mark`), **Icon actions** (`.icon-row`, `.icon-btn`, with `kit/icon-controls.js`), **Closing note** (`.closing-note`), **Dated list** (`.dated-list`), **Summary list** (`.summary-list`), **Output panel** (`.output`, with `kit/output.js`), **Code block** (`pre`, `.pre--bar`, `.pre-cmd`, `.pre-err`, `.tok-*`), **Ellipse** (`.ellipse`, `.ellipse--solid`, `.ellipse--accent`), **Number circle** (`.num-circle`, `.num-circle--solid`, `.num-circle--accent`), **Activity indicators** (`.eq`, `.spinner`), **Image** (`.media`, `.figure`), **Gallery** (`.gallery`, `.gallery--rows`, `.gallery--text`), **Video embed** (`.embed`, `.embed-frame`, `.embed--text`), **Hero** (`.hero`, `.hero--split`, `.hero--wide`), **Page title** (`.page-title`, `.page-title--bar`), **CTA** (`.cta`), **Card grid** (`.card-grid`, `.card`), **Post list** (`.post-list`), **Post feature** (`.post-feature`), **Pager** (`.pager`, with `kit/pager.js` to turn pages in place), **Post header** (`.post-header`, `.post-meta`), **Post body** (`.post-body`), **Post wide** (`.post-wide`), **Post card** (`.post-card`), **Post nav** (`.post-nav`), **Footer** (`.site-footer`, `.site-footer--bar`, `.site-footer-related`, `.site-footer-mark`).

## With Tailwind v4

This is the default setup, and the default.

1. Install `tailwindcss` and `@tailwindcss/vite`, and add the plugin in `astro.config.mjs` (`USING.md` has the whole file, and the command that makes the project):
   ```js
   import tailwindcss from '@tailwindcss/vite';
   export default defineConfig({ vite: { plugins: [tailwindcss()] } });
   ```
2. Make one global stylesheet, e.g. `src/styles/global.css`, and import it in your layout:
   ```css
   @import "@agentic-design-kits/kernel-mono/tailwind.css";
   /* site-only CSS below */
   ```
   Don't also `@import "tailwindcss"` or `theme.css` anywhere else; `tailwind.css` does both.
3. Pass `barHeight="5rem"` to `BaseLayout` if the site has a fixed bottom bar.

**Who does what.** Components with state, motion or several parts are kit classes (`.row`, `.chip`, `.panel`, `.toast`, `.hero`, `.media`, the type styles). Page layout is utilities in the markup: grids, spacing, widths, which column a piece sits in. Mix them freely: `class="row grid gap-y-1 md:grid-cols-[var(--row-num)_1fr_2.75rem]"`.

**Layers.** `theme.css` sits in Tailwind's `components` layer, so a utility always beats a kit class it is paired with (`class="field mb-7"` sets the margin). Your own unlayered CSS beats both.

**Token utilities.** Use these instead of raw colors, so light and dark modes both work: `bg-paper`, `text-ink`, `text-muted`, `border-rule`, `bg-bar`, `text-bar-ink`, `bg-accent` (large shapes only), `text-accent-text` (small accent text on the page), `text-accent-bright` (small accent text on `bar`), `bg-slab`, `text-slab-ink`, `bg-slab-mark` and `text-slab-mark-ink` (the slab and the word on it), `text-yellow` and `bg-yellow` (dark theme text, or on black only), `bg-row-hover`, `bg-row-active`, `text-row-fg`, and `var(--bar-h)` as `h-(--bar-h)` / `pb-(--bar-h)`. Never `text-red-600`, `bg-black` or Tailwind's grey scale.

**Defaults that line up.** Tailwind's `sm` (640px) and `md` (768px) breakpoints are the kit's. Preflight clears margins on `p`, `h1`–`h6` and lists, so set spacing with utilities (`mb-5`, `[&>p]:mb-5` on a block of prose). Tailwind v4 drops the hand cursor on buttons; `theme.css` puts it back.

`kit/tailwind.css` maps the tokens like this:

```css
@theme inline {
  --color-paper: var(--paper);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-rule: var(--rule);
  --color-accent: var(--accent);
  --color-accent-ink: var(--accent-ink);
  --color-accent-text: var(--accent-text);
  --color-accent-bright: var(--accent-bright);
  --color-bar: var(--bar);
  --color-bar-ink: var(--bar-ink);
  --color-row-hover: var(--row-hover-bg);
  --color-row-active: var(--row-active-bg);
  --color-row-fg: var(--row-fg);
  --color-row-edge: var(--row-edge);
  /* Kernel Mono's own, in kit/tailwind.css */
  --color-slab: var(--slab);
  --color-slab-ink: var(--slab-ink);
  --color-slab-mark: var(--slab-mark);
  --color-slab-mark-ink: var(--slab-mark-ink);
  --color-yellow: var(--yellow);
}
```

## Do not

- Add shadows, gradients, rounded corners or boxes around inputs.
- Use capitals: no `text-transform: uppercase`, no small caps, no typed all-caps labels.
- Set text under 14px, or use a fourth weight.
- Use a second family for anything, code included, or tint the background behind code.
- Put yellow text, an icon, a rule or a focus ring on white or on `paper` in the light theme. A yellow fill always carries black text.
- Use the code colors outside `pre` and `code`.
- Use more than one slab hero on a page, or put an icon where a word should be.
- Use images as filler or background, round or frame them, or set text straight on them.
- Let text keep moving forever, or move at all with Reduce Motion on.
- Hide focus rings or drop the hand cursor.
- Use an icon font or a brand's colors.
- Shorten a blog post's URL slug: it is the post's full title.

## License

Martian Mono by Roman Shamin and Evil Martians, SIL Open Font License 1.1: https://github.com/evilmartians/mono. Free on any site as long as `fonts/MartianMono-LICENSE.txt` stays with it.
