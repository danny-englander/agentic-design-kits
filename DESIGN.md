# Swiss Minimal

A Swiss / Bauhaus look for any site: type-led, flat color, thick rules, almost no decoration. One typeface, a cream page, black ink, and a single accent, vermilion or azure, used sparingly. It works for a portfolio, a blog, a directory, a nonprofit or a product site; nothing in it assumes a subject.

## What to load

Swiss Minimal is a package for **any web stack**: plain CSS and a few small vanilla scripts, with Astro components and a Tailwind v4 entry point as optional extras. On Astro with Tailwind v4, install it (`npm install @agentic-design-kits/swiss-minimal`) and import from `@agentic-design-kits/swiss-minimal`: `@agentic-design-kits/swiss-minimal/tailwind.css`, `@agentic-design-kits/swiss-minimal/astro/Hero.astro`, `@agentic-design-kits/swiss-minimal/output.js`, `@agentic-design-kits/swiss-minimal/types`. On any other stack, link `kit/theme.css` and load the scripts in `kit/`, as `USING.md` describes ("A new site on any stack"); the Astro components are Astro-only. The paths below say where each file lives in the package. A site can also copy `kit/` and `fonts/` side by side into its own folder and import from there.

- `kit/tailwind.css`: the entry point for a Tailwind site. Imports Tailwind, loads `theme.css` into the `components` layer and maps the tokens to utilities. See "With Tailwind v4".
- `kit/theme.css`: every token (light and dark modes), the base styles and every component class, in plain CSS. It imports `kit/fonts.css`, which holds the `@font-face` rules and `--font-sans`; `kit/astro/font.ts` names the font `BaseLayout` preloads, unless its `preloadFont` prop names another (a URL, or `false` for none). It also works on its own, without Tailwind. Dark mode follows the system unless `<html data-theme="light|dark">` is set.
- `kit/panel.js`: the slide-down panel's behavior, tabs included. Plain JavaScript, no dependencies, like the other scripts: `new-dot.js` (the "new" dot), `drawer.js` (the second, non-modal panel), `banner.js` (a message that can be closed), `info-tip.js` (a message behind a circled "i"), `jump.js` (jump to the current item), `marquee.js` (a scrolling title), `pager.js` (pages of a list that turn in place), `page-acc.js` (links that open an accordion), `file-pick.js` (the file picker), `date-picker.js` (a date or time field's popup), `output.js` (live output), `dialog.js` (fills in for the native dialog where a browser is behind), `favorites.js` (favorite stars) and `icon-controls.js` (icon buttons for rows built in the browser).
- `kit/astro/`: BaseLayout, Hero, PageTitle, PageAccordion, Section, Row, PostList, PostFeature, Pager, PostHeader, PostNav, Footer, BottomBar, DateField, TimeField, FilePicker, SummaryList, OutputPanel, Dialog, Ellipse, NumCircle, MenuButton, MenuPanel, MenuItems, ThemeToggle, Banner, InfoTip, Drawer, DrawerButton, FavoriteButton, FeaturesList, Gallery, IconTemplates (needs `astro-icon`) and the types (`MenuItem`, `BannerContent`, `PanelTab`, `NewDot`, `Feature`, `Post`, `PostLink`, `GalleryItem`, `RelatedSite`). They use Tailwind utilities for layout and the kit classes for components.
- `kit/example.html`: a one-page demo using only `theme.css`. Open it to see what "correct" looks like.
- `fonts/OverusedGrotesk-VF.woff2` and `fonts/LICENSE.txt`, and `fonts/SourceCodePro-VF.woff2` (for code) and `fonts/SourceCodePro-LICENSE.txt`, all SIL OFL 1.1. Keep each license beside its font.
- `tokens.json`: the token values as data. The token block at the top of `theme.css` is written from it, so the two match.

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

- **Type does the work.** Big bold headings, small quiet labels, nothing decorative.
- **Flat.** No shadows, gradients, rounded corners or glass in the interface. The UI draws only eight curves: the spinner, the "new" dot, the drawer's round "more below" arrow, the radio button, the `Ellipse` badge, the number circle, the circle around the banner's X and the info tip's "i", all marks that must read as different from the square controls around them. (One exception: a scrolling title fades at its edges; that fade hides text, it is not decoration.) Images are content and keep their own color and shapes; see Images.
- **One typeface, two weights.** Overused Grotesk at 700 (headings, names) and 500 (small labels). Body copy is 400. Never a third weight. The one exception is code, which is set in Source Code Pro (see Type).
- **Thick rule, thin rule.** A 2px `ink` rule starts each section and ends the top bar. Rows are separated by a 1px `rule`, with none after the last one.
- **One grid.** Section headings, list rows and descriptions share the same columns, so a range label sits over the numbers, the title over the names and the blurb over the descriptions.
- **Color is rare.** `accent` marks the one thing that matters on a screen: the primary action, the active item, the activity indicator, a chosen radio or a switch that is on.

## Content and voice

- Plain, short, declarative. "Send", "Menu", "All items". No exclamation marks, no emoji.
- **All caps only for one or two words** (a top-bar button, a tiny label like `ARCHIVE`). Anything longer is sentence case, because caps are slow to read. Tab names are title case, however short.
- A filtered view always says what it shows: "All items", "Writing · 7 items".
- Write the site's name in `display`, weight 700, tight, stacked on two lines when large. The name set in type is the mark. A site may put one small symbol before it in the top bar (the demo's is a Swiss cross): 1.25rem, drawn in `currentColor` with at most one accent touch, or as one flat shape all in the accent. Never a logo image or a wordmark.
- **Favicon.** The kit ships none, and a starter's own (Astro's logo) has to go. Draw a 24-unit square SVG: `paper` behind, and the top-bar mark in the accent, or with no mark, one flat square of the accent. Square corners, no letters, no gradient. Write the colors as hex, since a favicon can't read the page's variables, and swap them for dark inside the file:

  ```html
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <style>
      .bg { fill: #f3f0e9 } .mark { fill: #e5301b }
      @media (prefers-color-scheme: dark) { .bg { fill: #0c0c0c } .mark { fill: #ff4b2b } }
    </style>
    <rect class="bg" width="24" height="24"/>
    <rect class="mark" x="6" y="6" width="12" height="12"/>
  </svg>
  ```

  Those are vermilion's `accent`; an azure site uses `#0f8f8c` and `#3fc9c4` (`tokens.json`). Save it as `public/favicon.svg` and link it with `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, in `BaseLayout`'s `head` slot.

## Color

Light is the default. Dark keeps the same roles.

- Page: `paper` ground, `ink` text and thick rules, `muted` for secondary text, `rule` for thin dividers.
- **One accent per site: vermilion or azure,** named on the page: `<html data-accent="vermilion">` or `<html data-accent="azure">`. In Astro, `<BaseLayout accent="vermilion">` or `accent="azure"` writes it; vermilion is the default, so leaving `accent` off gives vermilion too. Vermilion is a red leaning toward orange, the red of Swiss posters; azure is a blue leaning toward green. Only the four accent tokens change; paper, ink and the dark bars stay the same, and every rule below holds for either. A site never mixes the two, and visitors don't switch between them. (The demo has a gear on its right edge for previewing both; that switcher is demo-only, not a kit component.)
- **The accent has three tokens, by size and ground.** `accent` is for large shapes and the focus ring only. Small accent text on `paper` uses `accent-text`; small accent text on a dark surface uses `accent-bright`. Never set small text in plain `accent` (3.9:1 vermilion, 3.5:1 azure on light `paper`).
- The primary button is `accent-text` with `accent-ink` text.
- **Dark surfaces stay dark in both themes.** The panel, the drawer, the top bar while either is open, a bottom bar, a banner and the toast are `bar` with `bar-ink` text. These black blocks are what make the light page feel Swiss.
- Small labels on `bar` (a definition term, an accordion heading) are bold `accent-bright`, never faded white.
- List rows fill on hover and when active: `row-hover-bg` / `row-active-bg` with every piece of text (muted too) in `row-fg`. The active row also gets a 6px `row-edge` on its left (the accent, in dark).
- **Code colors are the second code exception.** As code is the one place a second family appears, highlighted code is the one place more color appears: magenta (`code-keyword`) for keywords, teal (`code-string`) for strings and tags, orange (`code-constant`) for numbers, constants and names, and `muted` for comments. Only inside `pre` and `code`, never on a label, link, heading or icon. Each passes 4.5:1 in both themes, with `-bright` versions for a dark `.pre--bar` block; teal and orange are shifted off azure and vermilion so code never reads as the accent. See CodeBlock in `COMPONENTS.md`.
- Never add a color. A new state reuses these roles. A new accent must pass every contrast check vermilion and azure pass (see `tokens.json`), and needs a dark version too.

## Type

One family, `--font-sans` (Overused Grotesk, falling back to Helvetica Neue, Helvetica, Arial). Code is the only exception: `code`, `pre`, `kbd` and `samp` use `--font-mono`: Source Code Pro at 400, falling back to the system's monospace (`ui-monospace`, SF Mono, Menlo, Consolas, Liberation Mono). It is not preloaded, so a page with no code never downloads it.

| Style | Use |
| --- | --- |
| `display` | Hero title, `clamp(4rem, 13vw, 10.5rem)`, 700, line height 0.95, -0.02em |
| `h2` | Section title, 2.25rem then 3rem from 768px, 700, line height 1, -0.025em |
| `title` | A list item's name, 1.25rem then 1.5rem, 700, +0.01em |
| `lead` | Intro paragraph, 1.375rem then 1.5rem from 768px, a step above body, line height 1.375. A post header's lead is the same style |
| `h3` | A heading under a section's `h2`: a plain `h3`, or `.h3` on any element. A subheading is always `h3` or `.h3`, never `.title`, which is a name in a list. `size-600` (1.5rem) then `size-700` (1.75rem) from 768px, 700, line height 1.15, -0.01em. An `h3` with a class (`.title`, `.label`) takes only its class |
| `h4` | A heading a step above body, in any context (`h4` or `.h4`): `size-500` (1.375rem), 700, line height 1.3 |
| `body` | Body copy, 1.125rem (`text-lg`) then 1.25rem (`text-xl`) from 768px, line height 1.8. Every paragraph, list item, card summary and post paragraph is set this way: no reading text has a size of its own. The top bar, drawer and toast stay at 1rem / 1.5; the panel is 1.125rem / 1.6 |
| `small` | Meta, sublines, counts, 0.875rem, line height 1.375 |
| `note` | Captions, footnotes and the footer note: `size-200` (1rem), `muted`, line height 1.375 |
| `label` | 1 to 2 words, uppercase, 500, 0.08em |
| `code` | Code, file names, commands, keys: `--font-mono` at 0.875em of the text around it, never under 0.875rem |

- Every size, weight, line height and label style is a token at the top of `theme.css` (`--size-100` to `--size-1000`, `--size-display` and the other fluid sizes, `--weight-*`, `--leading-body`, `--leading-lead`, `--leading-small`, `--leading-tight`, `--leading-title`, `--leading-heading`, `--heading-color`, `--heading-color-bar`, `--label-case`, `--label-tracking`), so a theme built on this kit changes type in one place. A new rule uses these tokens, never a raw value.
- **Lines of a title never touch.** The largest titles (`display`, page and post titles) share `--leading-title` (0.95). Under about 0.91, the tail of a "y" meets a tall letter on the next line.
- **14px is the floor.** Nothing is smaller.
- **A paragraph is never `muted`.** Every `p` is `ink`, whether body text or `small`: never put `muted` or `text-muted` on one. `muted` belongs to meta, dates, numbers and labels, and to the kit classes that set it themselves (captions, footnotes, a post's meta line).
- Add `.num` (tabular numerals) to any number that lines up in a column.
- Headings are tight, names slightly open. Never track body text.
- Long labels that would otherwise be caps take `.prose-sentence`.
- Code is plain HTML, no class: inline `<code>` sits in the line with no tint behind it; a `<pre>` block is square with a 1px `rule` border and `space-4` padding, and scrolls sideways rather than wrapping (give a long one `tabindex="0"` so the keyboard can scroll it); `<kbd>` is outlined in `currentColor`, like the top-bar buttons. Terminal output and logs go on a dark block (`.pre--bar`), with commands in bold and errors in the accent; see CodeBlock in `COMPONENTS.md`. Monospace never goes beyond code: not for labels, numbers or headings.

### OpenType features

Overused Grotesk has alternate letters, boxed and circled figures and a few numeric features. The kit sets only tabular figures, in `.num`; everything else is off. The demo's Type and color page shows each one off and on.

| Feature | What it changes | Use |
| --- | --- | --- |
| `ss01` | Single-storey a | Site-wide, if the site wants a friendlier a |
| `ss02` | Bottom-curled l | Where l, I and 1 must be told apart: codes, names, tables |
| `ss03` | Round dots on i, j, umlauts and punctuation | Site-wide, if chosen |
| `ss04` | Spurless G | Site-wide, if chosen |
| `ss05` | Straight-legged R | Site-wide, if chosen |
| `ss06` | Alternative J | Site-wide, if chosen |
| `ss07` | Alternative y | Site-wide, if chosen |
| `ss08` | Arcless t | Site-wide, if chosen |
| `ss09` | Alternative asterisk | Site-wide, if chosen |
| `ss10` | u with no stem | Site-wide, if chosen |
| `ss11` | Serif I | With `ss02`, where I and l must be told apart |
| `cv01`, `cv02` | Figures in solid or outlined squares | Keys and step numbers only, never running text |
| `cv03`, `cv04` | Figures in solid or outlined circles | Keys and step numbers only, never running text |
| `cv05` | a with a spur | Site-wide, if chosen; works with `ss01` |
| `tnum` | Tabular figures | Through `.num`, on numbers that line up in a column |
| `zero` | Slashed zero | Where 0 and O could be confused: codes, IDs |
| `frac` | Fractions | On the fraction only |
| `sups`, `subs` | Superscript, subscript figures | On the figures only |

- **Choose alternates once.** Set a site's alternate letters on `body`, so a letter has one shape everywhere. Don't switch them word by word.
- **Prefer `font-variant-*`** where it exists: `font-variant-numeric: tabular-nums`, `slashed-zero` or `diagonal-fractions`, and `font-variant-position: super` or `sub`. These combine on their own. Stylistic sets and character variants have no such property, so they need `font-feature-settings`.
- **`font-feature-settings` replaces, it doesn't add.** Setting it on an element drops every feature it inherited. To let features stack, give each its own custom property and list them all in one rule:

  ```css
  body { font-feature-settings: var(--ff-ss01, "ss01" 0), var(--ff-ss02, "ss02" 0), var(--ff-zero, "zero" 0); }
  .codes { --ff-ss02: "ss02" 1; --ff-zero: "zero" 1; }
  ```

- **Features change looks, not text.** A screen reader reads, and copy and paste gives, the characters typed: a boxed 3 is still "3". Never let a box or circle carry meaning on its own.
- **Not available:** ligatures, case-sensitive forms, old-style figures and small caps; the font has none. `ss12` changes Bulgarian Cyrillic only. Don't use the slant axis (`slnt`): in this version of the font only some letters slant.

## Layout

- Content width `page-max` (88rem), centered in `.page`, with `gutter` side padding (1rem, 2rem from 640px).
- Hero with generous space (`space-12`, `space-20` from 768px), then sections separated by `space-16`. A hero image takes its layout from its shape: square or portrait sits beside the text, 50/50 from 768px; landscape goes under the text at the full page width. Below 768px it stacks, text first; a square or portrait image is then 60% wide and centered.
- Section header: 2px `ink` top rule, then the grid row (range label, `h2` title, blurb). A section with nothing numbered in it has no range label, and its `h2` sits at the left edge of `.page`; see Section in `COMPONENTS.md`.
- List rows: 1px `rule` bottom border, none on the last row, `space-4` vertical padding. The row number sits `space-4` in from the left (1.25rem from 768px) so it stays clear of the active row's 6px edge.
- Mobile first. Rows stack on phones and become a column grid from 768px.
- Pages end with a `Footer`: the 2px rule, the site name and its links.
- A fixed bottom bar (`BottomBar`) is optional, and goes only on pages where something stays current while the page scrolls. On those pages, set `bar-h` to its height and reserve that space at the bottom of the page (`BaseLayout`'s `barHeight` prop does both). Without one, `--bar-h` is `0rem`.
- A page that needs a name but no hero opens with a `PageTitle`: one big `h1` across the width of `.page`, on the paper or on a `bar` block.
- A blog's index may open with a `PostFeature` (one post beside a square image) in place of a hero, kept at the top of every page when a `Pager` splits the list. A blog post opens with a `PostHeader`, its text in a `.post-body` at a 42rem measure, and ends with a `PostNav`. A post's URL slug is its full title: "Why one typeface is enough" is `/blog/why-one-typeface-is-enough/`, never a shortened one. A wide block in a post (a `Gallery`, a `VideoEmbed`, a `PostWide`) keeps the text's left edge and runs on to the width of the page; text never runs wide.
- Everything is square: `radius-none`. `radius-round` is for eight marks only: the spinner, the "new" dot (`.new-dot`), the drawer's "more below" arrow (`.drawer-more`), the radio button (`.radio`), the oval badge (`.ellipse`, at 50%), the number circle (`.num-circle`, at 50%), the circle around the banner's X (`.banner-close`, at 50%) and the info tip's "i" (`.info-tip-btn`, at 50%). The switch stays square.

## Iconography

- **Type and CSS come first.** Draw UI chrome in CSS: the plus/minus is two bars (`.acc-icon`), the menu button is three bars (`.burger`), and a date or time field's calendar and clock are gradients in `currentColor`. Use the font's own glyphs where they exist: "Site ↗" (the arrow at 1.3em of the label size), the ▲ / ▼ of a jump button. Overused Grotesk has 22 arrows (← ↑ → ↓ ↔ ↕ ↖ ↗ ↘ ↙ ↺ ↻ ⇄ ⇆ ⇋ ⇌ ⇐ ⇑ ⇒ ⇓ ⇔ ⇕) and 23 shapes (▲ △ ▶ ▷ ▼ ▽ ◀ ◁ ■ □ ◆ ◇ ◊ ● ○ ◐ ◑ ◒ ◓ ◢ ◣ ◤ ◥), plus fractions, math signs, currency and typographic marks; the demo's Type and color page shows them all. Use one of these before reaching for an icon set, and give a glyph that acts as a control an `aria-label`, as screen readers read glyphs by their Unicode names.
- **An icon set is allowed for two things only:**
  1. Third-party brand marks (YouTube, Spotify, Apple Music) where the mark is the clearest label. Use Simple Icons.
  2. A few action icons with no good glyph, such as copy and remove. Use Material Symbols, outline style.

  Load them with `astro-icon`, so each one is inlined as SVG at build time. No icon font, no icon CDN.
- **One color, always:** `currentColor`. That is `bar-ink` on dark surfaces and `ink` on the page. On hover it turns `accent-bright` (on `bar`) or `accent-text` (on `paper`). Never a brand's own colors, not even on its logo.
- **Sized to the text:** 1.25rem beside body text, 1.5rem for a lone row action. Outline icons, with strokes close to the text's 2px. Don't mix filled and outline icons in one row.
- **Hit area at least 36px square** (2.25rem), even when the icon is smaller.
- **Every icon-only control** gets a verb-first `aria-label` naming the action and its object ("Search on Spotify: *title* (opens in a new tab)", "Remove: *title*") and a `title` tooltip with the short form ("Search on Spotify"). The icon itself is `aria-hidden="true"`.
- **No icons for decoration** (the top bar's small mark is the one exception), none beside a text label that already says it, and no trash can: remove is a circled X.
- One custom mark (a star, a music note) may be a hand-drawn inline SVG under the same rules.

See IconActions in `COMPONENTS.md` for the markup.

## Images

Photos, artwork, screenshots and product shots are welcome. The test is whether the image is content: it shows the work, the person, the place or the thing the page is about. Filler is not: stock mood shots, background textures, patterns behind text.

- **Plain rectangles.** Square corners, no border, frame, shadow, overlay, tint or filter. The image's own edge is the edge.
- **On the grid.** An image spans whole columns and lines up with the text edges beside it. Inside the page it is never wider than `page-max`; a full-bleed image runs edge to edge with no gutter.
- **Fixed shapes.** Use one of 1:1, 4:3, 3:2 or 16:9 and crop to fill (`.media` with `--ratio`). Images in one list share a ratio. The exception is a gallery of artwork (`Gallery`), which shows each image whole at its own shape.
- **Color stays.** An image keeps its own colors; they do not count as adding a color to the palette. Do not recolor or desaturate to match.
- **No text on images.** Titles and captions go beside or below. If text must sit on an image, put it on a solid `bar` block, never straight on the picture.
- **Captions** go below in `size-200` and `muted`, left aligned, sentence case. Credits use the same style.
- **Dark mode.** Do not dim or invert images. A light image on the dark page reads as a light block, which is fine; if the art has a dark version, swap it with the theme.
- **Loading.** Give every image its width and height (or a ratio) so the page does not jump. The empty box fills with `rule` until it loads. Lazy-load everything except the hero.
- **Alt text** says what the image shows in one sentence. An image that only repeats the text beside it gets `alt=""`.
- **No motion.** No parallax, zoom-on-scroll, slow pan or auto-advancing carousel. A hover may swap the image; it never scales it.
- **Video** follows the same rules: a plain rectangle at a fixed shape, a title for screen readers, a caption below. It plays only when the visitor presses play, from the provider's privacy-friendly player (`VideoEmbed`).

## Motion

- Short and purposeful: 150ms hover swaps, 400 to 550ms slides with `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Only the activity indicator, the spinner, the panel and drawer, a dialog, accordions and panel tabs, an overlong title and the jump flash move. A title scrolls three rounds at most, then stops.
- Hover labels wait 350ms before they show, so passing the pointer over the top bar doesn't flicker them.
- Always honor `prefers-reduced-motion`; `theme.css` switches slides, fades and loops off.

## States and accessibility

- Focus ring: 3px solid `accent` outline, 2px offset, on everything focusable. Never hide it.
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

## Components

Every component is a plain CSS class in `kit/theme.css` (loaded through `kit/tailwind.css`); there is no JavaScript bundle, only a few small plain scripts for the pieces that need behavior. In short: **Skip link** (`.skip-link`), **Top bar** (`.topbar`), **Banner** (`.banner`, with `kit/banner.js`), **Outlined button** (`.topbar-btn`, `.burger`), **Hover label** (`data-tip`), **Info tip** (`.info-tip`, with `kit/info-tip.js`), **Primary button** (`.btn`), **Secondary button** (`.btn-outline`, `.btn-group`), **Tertiary button** (`.btn-outline--tertiary`), **External arrow** (`.ext-arrow`, on any button or link that leaves the site), **Slide-down panel** (`.panel`, with `kit/panel.js`), **Menu** (`.menu-list`, `.acc`, `.submenu`), **Panel tabs** (`.panel-tabs`, `.panel-tab`), **"New" dot** (`.new-dot`, with `kit/new-dot.js`), **Field** (`.field`), **Select** (`.select-wrap`, `.select`), **Date and time** (`.field` on `type="date"`, `time`…; `.date-wrap` with `kit/date-picker.js` for the kit's own popups), **File picker** (`.file-pick`, with `kit/file-pick.js`), **Switch** (`.choice`, `.switch`), **Radio button** (`.choice-group`, `.radio`), **Filter buttons** (`.chip`), **Favorite star** (`.fav-btn`, with `kit/favorites.js`), **Page accordion** (`.page-acc`, with `kit/page-acc.js` so a link opens it), **List row** (`.row`, `.row-arrow`, with `Section.astro` and `Row.astro`), **Note row** (`.row--note`, `.row-body`, `Row.astro` with `date`), **Section** (`.rule-thick` and an `h2`), **Bottom bar** (`.bottom-bar`, optional), **Jump to current** (`.jump-btn`, with `kit/jump.js`), **Scrolling title** (`.marquee`, with `kit/marquee.js`), **Dialog** (`.dialog` on `<dialog>`, with `kit/dialog.js`), **Toast** (`.toast`), **Loading note** (`.loading-note`), **Drawer** (`.drawer`, with `kit/drawer.js`), **Icon actions** (`.icon-row`, `.icon-btn`, with `kit/icon-controls.js`), **Closing note** (`.closing-note`), **Dated list** (`.dated-list`), **Summary list** (`.summary-list`), **Output panel** (`.output`, with `kit/output.js`), **Code block** (`pre`, `.pre--bar`, `.pre-cmd`, `.pre-err`, `.tok-*`), **Ellipse** (`.ellipse`, `.ellipse--solid`, `.ellipse--accent`), **Number circle** (`.num-circle`, `.num-circle--solid`, `.num-circle--accent`), **Activity indicators** (`.eq`, `.spinner`), **Image** (`.media`, `.figure`), **Gallery** (`.gallery`, `.gallery--rows`, `.gallery--text`), **Video embed** (`.embed`, `.embed-frame`, `.embed--text`), **Hero** (`.hero`, `.hero--split`, `.hero--wide`), **Page title** (`.page-title`, `.page-title--bar`), **CTA** (`.cta`), **Card grid** (`.card-grid`, `.card`), **Post list** (`.post-list`), **Post feature** (`.post-feature`), **Pager** (`.pager`, with `kit/pager.js` to turn pages in place), **Post header** (`.post-header`, `.post-meta`), **Post body** (`.post-body`), **Post wide** (`.post-wide`), **Post card** (`.post-card`), **Post nav** (`.post-nav`), **Footer** (`.site-footer`, `.site-footer--bar`, `.site-footer-related`, `.site-footer-mark`).

## With Tailwind v4

This is the default setup, and the one the demos use.

1. Install `tailwindcss` and `@tailwindcss/vite`, and add the plugin in `astro.config.mjs` (`USING.md` has the whole file, and the command that makes the project):
   ```js
   import tailwindcss from '@tailwindcss/vite';
   export default defineConfig({ vite: { plugins: [tailwindcss()] } });
   ```
2. Make one global stylesheet, e.g. `src/styles/global.css`, and import it in your layout:
   ```css
   @import "@agentic-design-kits/swiss-minimal/tailwind.css";
   /* site-only CSS below */
   ```
   Don't also `@import "tailwindcss"` or `theme.css` anywhere else; `tailwind.css` does both.
3. Pass `barHeight="5rem"` to `BaseLayout` if the site has a fixed bottom bar.

**Who does what.** Components with state, motion or several parts are kit classes (`.row`, `.chip`, `.panel`, `.toast`, `.hero`, `.media`, the type styles). Page layout is utilities in the markup: grids, spacing, widths, which column a piece sits in. Mix them freely: `class="row grid gap-y-1 md:grid-cols-[var(--row-num)_1fr_2.75rem]"`.

**Layers.** `theme.css` sits in Tailwind's `components` layer, so a utility always beats a kit class it is paired with (`class="field mb-7"` sets the margin). Your own unlayered CSS beats both.

**Token utilities.** Use these instead of raw colors, so light and dark modes both work: `bg-paper`, `text-ink`, `text-muted`, `border-rule`, `bg-bar`, `text-bar-ink`, `bg-accent` (large shapes only), `text-accent-text` (small accent text on the page), `text-accent-bright` (small accent text on `bar`), `bg-row-hover`, `bg-row-active`, `text-row-fg`, and `var(--bar-h)` as `h-(--bar-h)` / `pb-(--bar-h)`. Never `text-red-600`, `bg-black` or Tailwind's grey scale.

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
}
```

## Do not

- Add shadows, gradients, rounded corners or boxes around inputs.
- Use images as filler or background, round or frame them, or set text straight on them.
- Use a third weight, or text under 14px.
- Use a monospace font (or any second family) for anything but code, or tint the background behind code.
- Use the code colors outside `pre` and `code`, or let a highlighter bring its own theme's colors or background.
- Use plain `accent` for small text.
- Use all caps for more than a couple of words.
- Let text keep moving forever, or move at all with Reduce Motion on.
- Hide focus rings or drop the hand cursor.
- Use an icon font, a brand's colors, or icons beyond brand marks and a few actions.
- Shorten a blog post's URL slug: it is the post's full title.

## License

Overused Grotesk by Bao Nguyen (RandomMaerks), SIL Open Font License 1.1: https://github.com/RandomMaerks/Overused-Grotesk. Free on any site as long as `fonts/LICENSE.txt` stays with it.

Source Code Pro by Paul D. Hunt for Adobe, SIL Open Font License 1.1: https://github.com/adobe-fonts/source-code-pro. Free on any site as long as `fonts/SourceCodePro-LICENSE.txt` stays with it.
