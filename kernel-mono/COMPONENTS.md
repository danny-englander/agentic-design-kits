# Kernel Mono components

Markup and rules for each component. Kernel Mono uses Swiss Minimal's components as they are: their classes live in Swiss Minimal's `theme.css`, and `kit/kernel-mono.css` sets the type, colors and sizes through tokens (14px floor; 400, 600 and 800; every big heading at width 112.5%; no all-caps text). Where a note below gives a size, read it as that token's role; the values are in `tokens.json`. Kernel Mono's own parts are in the sections at the end: Slab, SlabHero, Tiles, Mark, SiteMark and Terminal. A Tailwind site loads everything through `@agentic-design-kits/kernel-mono/tailwind.css`. Where these notes name a shared file as `kit/panel.js` or `kit/astro/Hero.astro`, it is Swiss Minimal's, and a site imports it as `@agentic-design-kits/kernel-mono/panel.js` or `@agentic-design-kits/kernel-mono/astro/Hero.astro`. Add Tailwind utilities beside a kit class for layout and spacing (`class="field mb-7"`); the utility wins.

## TopBar

A sticky bar on `paper` that holds the site name, the menu button and the theme toggle, and ends in a 2px `ink` rule.

**Markup.** `<div class="topbar"><div class="page">` then a flex row with `border-bottom: 2px solid currentColor; padding: 0.75rem 0`. Left: the site name at 1rem (16px) and weight 500. The bar sets `font-size: 1rem; line-height: 1.5` itself, so it stays that size when body text is larger. Right: a `.burger` and a `.topbar-btn--text` theme toggle, `space-2` apart.

**Behavior.** It is `position: sticky; top: 0; z-index: 50`. While the slide-down panel is open (`<html data-menu="open">`) it flips to `bar` / `bar-ink` so bar and panel read as one black block, and it stays above the panel (z-index 50 over 30) so the burger-turned-X stays reachable.

**In Astro,** `BaseLayout` writes the bar. Its `tagline` prop is the site name: the text at the left, and the home link's name. There is no separate name prop; a longer line about the site belongs in the page's `Hero`, not here.

**Home link.** On a site with more than one page, the name links to the home page: `<a class="topbar-home" href="/">Site name</a>` inside that text. It is plain text in the bar's color, underlined on hover, and carries `aria-current="page"` on the home page itself. `BaseLayout` does this whenever it has a menu; pass `home="/en/"` for another home, or `home={false}` to leave the name unlinked. A one-page site keeps the name as plain text.

**Mark.** A site may put one small symbol before the name: an inline SVG in `BaseLayout`'s `mark` slot, which sits inside the home link. Draw it at 1.25rem (`width`/`height` 20), in `currentColor` so it follows the bar when it turns dark, with at most one accent touch, or as one flat shape all in the accent. The accent is `accent-text`, switching to `accent-bright` while `html[data-menu="open"]` or `[data-drawer-open]`. Give it `aria-hidden="true"`: the link's name is the site name. When the name wraps on a phone, set the link to `inline-flex` with a 0.5rem gap so the second line hangs beside the mark. The demo's Swiss cross is in `demo/src/components/SiteMark.astro`.

**Do.** Keep it to a name, an optional mark and two or three outlined buttons. **Don't.** Add a logo image or wordmark, a shadow or a second rule.

## SkipLink

A link to the page's main content, the first thing the Tab key reaches, so a keyboard user can go past the top bar on every page.

**Markup.** The first thing in `<body>`, with `<main>` to land on:

```html
<a class="skip-link" href="#main">Skip to main content</a>
…
<main id="main" tabindex="-1">…</main>
```

`BaseLayout` writes both. Everything in its default slot goes in `<main>`; a `Footer` goes in the `footer` slot, because a `<footer>` inside `<main>` stops being the page's footer landmark.

- Off screen until it has focus, then `ink` with `paper` text at the top left, over the top bar, with the usual focus ring.
- `tabindex="-1"` lets `<main>` take focus, so the next Tab carries on from there. It draws no ring: focus is on the whole page.
- Hidden while the menu or drawer is open, when the page behind can't be reached.

**Don't.** Leave `<main>` out, or show the link before it has focus.

## Banner

One short message directly under the top bar, with an optional link and a close button: a notice every visitor should see once ("The shop is closed until Monday."). It uses the `Toast`'s look, a `bar` block with a 6px `accent-bright` left edge.

**Markup.** The first thing in `[data-panel-page]`, inside a `.page`, so it lines up with the top bar's rule and goes inert with the page while the panel is open. The inline script goes before it, so a closed banner is hidden before it is drawn:

```html
<div data-panel-page>
  <div class="page">
    <script>
      try {
        if (localStorage.getItem('banner-dismissed') === 'The shop is closed until Monday.')
          document.documentElement.setAttribute('data-banner-dismissed', '');
      } catch (e) {}
    </script>
    <section class="banner" aria-label="Announcement" data-banner="The shop is closed until Monday." data-banner-key="banner-dismissed">
      <p class="banner-text">The shop is closed until Monday. <a class="link" href="/hours/">See the hours</a></p>
      <button type="button" class="banner-close" data-banner-close aria-label="Dismiss announcement" title="Dismiss"><i></i><i></i></button>
    </section>
    <main id="main" tabindex="-1">…</main>
  </div>
</div>
```

Load `kit/banner.js`. In Astro, pass `banner={{ message: 'The shop is closed until Monday.', link: { label: 'See the hours', href: '/hours/' } }}` to `BaseLayout`, which writes all of it. Keep that object in one place, such as a site settings file; with an empty message, nothing renders.

- **Closing it lasts.** `data-banner` (the message and its link) is saved under `data-banner-key`, so the same message stays closed on every page and a new one shows again. Any change to the wording counts as new. Without storage it still closes, for that page view.
- **Focus.** The button goes away with focus on it, so focus moves to `<main>` and the next Tab carries on from there.
- **In the page's flow.** It scrolls away with the page; only the top bar sticks. Nothing about it moves, so Reduce Motion changes nothing.
- **Type.** 0.9375rem (15px), `weight-medium`. Text wraps under itself, clear of the X, which stays level with the first line. The X sits in a 1.75rem circle (`radius-round`, at 50%) with a 2px rule, the weight of its bars, inside a 2.75rem target. Circle and X turn `accent-bright` on hover.
- **Link.** A `.link` after the message, `accent-bright` on hover. In Astro, one to another site opens in a new tab, with ↗ and "(opens in a new tab)" for screen readers.
- Without JavaScript the message shows and the X doesn't.

**Do.** Keep it to a sentence, and take it down when it is out of date. **Don't.** Show two, put a button or a form in it, or use it to confirm something the visitor did (that is a `Toast`).

## OutlinedButton

The quiet button: 1px border in `currentColor`, transparent, inverts on hover. Used in the top bar for Menu, the theme toggle and the burger.

- `.topbar-btn.topbar-btn--text`: a 2.75rem tall text button, 14px, weight 600, sentence case. One or two words only.
- `.topbar-btn.burger`: 2rem square, three 14×2px bars (`<i></i><i></i><i></i>`) that rotate into an X when `aria-expanded="true"`. No icon font.
- `.label-stack`: put every label a button can show in one grid cell (extra ones `aria-hidden`) so swapping "Dark"/"Light" never changes its width.

Hover fills with the bar's text color and swaps the text to its background (inside `.topbar` these are `--tb-fg` / `--tb-bg`). Give an icon-only button an `aria-label`.

## HoverLabel

A small label under a button saying what it does ("Menu", "Switch to dark theme"), for buttons whose look alone may not say it.

**Markup.** Add `data-tip="Menu"` to any `.topbar-btn`, `.btn` or `.btn-outline`. CSS draws it from the attribute; no script.

- Shows after a 350ms pause on devices with a real hover (`@media (hover: hover)`), so it never sticks after a tap on a phone, and at once on `:focus-visible`.
- Colors are the bar's, reversed (`--tb-fg` fill, `--tb-bg` text), so it reads on the paper bar and on the dark one while a panel is open. Primary and secondary buttons set those two themselves: `ink` and `paper` on the page, `bar-ink` and `bar` on a dark surface. 14px, weight 500, sentence case.
- In the top bar it is centered under its button, and the menu button (`.burger`) and the last button in the group (`:last-of-type`) are right-aligned so their labels never run off the screen. A hidden label still takes up room, so one past the right edge would let the page scroll sideways. On a primary or secondary button it lines up with the button's left edge.
- Keep it in step with the button: `MenuButton`, `DrawerButton` and `ThemeToggle` update `data-tip` with their `aria-label` ("Menu" / "Close menu").

**Do.** Use the same words as the `aria-label`, or its short form. **Don't.** Put one on a link in running text, or write more than a few words.

## InfoTip

A circled "i" beside a word or a label. Tap it, rest the mouse on it or tab to it, and it shows a short message: what a term means, or why a field is asked for.

**Markup.**

```html
Export size
<span class="info-tip">
  <button type="button" class="info-tip-btn" popovertarget="tip-size" aria-label="About export size" aria-describedby="tip-size"><span aria-hidden="true">i</span></button>
  <span class="info-tip-text" id="tip-size" role="tooltip" popover>Up to 20 MB for each file.</span>
</span>
```

Load `kit/info-tip.js`. In Astro, `<InfoTip about="export size">Up to 20 MB for each file.</InfoTip>`; `about` finishes the button's name, "About export size". Pass an `id` too when two on a page are about the same thing.

- **Touch.** A tap opens it; a second tap, or a tap anywhere else, closes it.
- **Mouse.** It opens after a 350ms rest, as a `HoverLabel` does, and stays while the pointer is on the "i" or the message. A click keeps it open.
- **Keyboard.** Focus opens it at once and moving on closes it. Escape closes the message only, not the panel or drawer it sits in.
- **Screen readers** hear the button's name and then the message, without opening it.
- **Placement.** Under the "i" and lined up with its left edge, or above when there is no room, and always 1rem or more from the sides of the screen. It is a native popover, so nothing clips it and only one is open at a time.
- **Shape.** The circle is 1.25rem (`radius-round`, at 50%) with a 1.5px rule in the text's color and a 2.25rem target. The "i" is the font's own letter, not an icon. The circle fills while its message is open.
- **Color.** The message is the hover label's: `ink` with `paper` text on the page, `bar-ink` with `bar` text on a dark surface. 0.9375rem (15px), `weight-medium`, up to 20rem wide.
- It fades in over 150ms; not under Reduce Motion.

**Do.** Keep it to a sentence or two of plain text, and put it after a form label's text but outside the `<label>`, so tapping it doesn't move to the field. **Don't.** Hide anything a visitor needs in order to go on, put a link or a button in it, or use it to name a button (that is a `HoverLabel`).

## PrimaryButton

The one filled button: `accent-text` fill, `accent-ink` text, sentence case, 1.125rem bold. It is the same size as a `SecondaryButton`, and the only place the accent fills a small area.

**Markup.** `<button class="btn">Send</button>`. At least 2.75rem tall, padding 0.6rem 1.25rem, a 1px border in the fill's color, square corners. On hover the fill takes 15% of `ink`, darker in light and lighter in dark, so the text's contrast only rises; `:disabled` drops to 60% opacity with a progress cursor.

**Tokens.** Its colors are set on `.btn`, as the outline button's are: `--btn-bg` (the fill and border, `accent-text`), `--btn-fg` (the text, `accent-ink`) and `--btn-hover-bg` (`color-mix(in srgb, var(--btn-bg) 85%, var(--ink))`). A theme or a site changes the primary button there, without changing `accent-text` everywhere else. Check the text against both fills when you do: 4.5:1 at least.

**Use it** for the single primary action of a view (submit a form, start playback, subscribe). One per view, so in a `.btn-group` it comes first, followed by `SecondaryButton`s. Everything else is a secondary or tertiary button, an outlined button or a link.

**Don't** put it in plain `accent`, round it, or write more than two words on it.

## SecondaryButton

The button for every other action beside the `PrimaryButton`, at the same size: a 1px outline in the text's color, sentence case, 1.125rem bold, at least 2.75rem tall. It fills with the text color on hover. Presets that fill in a form ("This month", "Last month"), the Choose… of a `FilePicker`, "Open in Finder" under a result.

**Markup.** `<button type="button" class="btn-outline">Last month</button>`. Several together go in `<div class="btn-group" role="group" aria-label="Date presets">`, `space-3` apart, which wraps on a phone.

- On a dark surface (panel, drawer, bottom bar, `page-title--bar`, a dark footer) it takes `bar-ink` and fills with it.
- It does what it says when pressed and keeps no state. A choice that stays chosen is a `FilterChips` button with `aria-pressed`, which is outlined too.
- `:disabled` drops to 60%.
- **To another site,** any button (primary, secondary or tertiary) ends with the font's north-east arrow after its label: `<a class="btn-outline" href="https://github.com/…">Source on GitHub<span class="ext-arrow" aria-hidden="true">↗</span></a>`. `.ext-arrow` sets it at 1.3em of the label, in the label's color, without making the button taller. The arrow is hidden from screen readers; a button that opens a new tab also says "(opens in a new tab)" in its name. A button within the site never has it.

**Don't.** Use it for the main action of the view (that is the `PrimaryButton`), or put an icon in place of its words.

## TertiaryButton

A quieter `SecondaryButton`, for an action repeated many times on a page, such as the Read this on each `CardGrid` card, where bold outlines would compete with the content. The same box and outline, at 1rem weight 500.

**Markup.** Add `btn-outline--tertiary` to a secondary button: `<button type="button" class="btn-outline btn-outline--tertiary">View details</button>`. Everything else comes from `.btn-outline`: the hover fill, the colors on a dark surface, `:disabled`, `.btn-group` and `data-tip`.

**Don't.** Use it for the main action of the view, or beside secondary buttons in the same group: pick one or the other.

## Panel

A full-width `bar` surface that slides down from the top bar when the burger is tapped. Home for the menu, and for things like a contact form or a legal page.

**Markup: three siblings in `<body>`.**

```html
<div class="topbar">… <button data-panel-button aria-expanded="false" aria-controls="panel" class="topbar-btn burger"><i></i><i></i><i></i></button> …</div>
<div id="panel" class="panel" data-panel role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true" inert>
  <div class="panel-inner">…menu or content…</div>
</div>
<div data-panel-page>…the rest of the site…</div>
```

Load `kit/panel.js` (plain JavaScript, no dependencies). It:

- toggles `data-open` (a 550ms `--ease-out` slide), `aria-expanded`, `aria-hidden` and `inert`;
- makes `[data-panel-page]` inert while open, so no focus-trap code is needed;
- sets `<html data-menu="open">`, which flips the top bar dark and locks page scroll;
- moves focus to the first item on open and back to the burger on close;
- closes on the burger, Escape, a click on any `[data-panel-close]` link, or `document.dispatchEvent(new Event('menu:close'))`;
- closes a `Drawer` when it opens (it dispatches `drawer:close`; the drawer dispatches `menu:close`), so only one is open at a time;
- with `data-label="Menu" data-label-open="Close menu"` on the button (as `MenuButton` has), keeps its `aria-label` and `data-tip` in step;
- with `<html data-panel-hash="menu">`, shows `#menu` in the URL while open so Back closes it and a shared link opens it.

The panel sits at z-index 30, under the top bar (50). Its bottom stops at `bar-h` (set by `BaseLayout`'s `barHeight`, `0rem` by default). Reduced motion turns the slide off. Small labels inside it are bold `accent-bright`.

## Menu

The menu inside the slide-down panel: big bold lines separated by thin rules. An item with sub-items is a native `<details>` accordion with a plus that becomes a minus; sub-items are indented under a 2px `accent-bright` rule. Accordions can nest.

**Markup.** `<ul class="menu-list">` of `<li>`s holding either `<a class="menu-link">` or `<details class="acc" name="menu"><summary>Label <span class="acc-icon" aria-hidden="true"><i></i><i></i></span></summary><div class="acc-body"><ul class="submenu">…</ul></div></details>`.

- **No JavaScript.** `<details>` gives keyboard support and open/closed state for free.
- **One open per level:** siblings share a `name`; each nested level needs its own unique `name`.
- **Current page:** `aria-current="page"` underlines in `accent-bright`.
- **Sizes:** top level `menu-item` (1.75rem, 2.25rem from 768px) bold; sub-items and nested headings `submenu-item` (1.25rem) medium. Hover turns text `accent-bright`.
- Two levels read well; three is the limit.
- Give in-page `#` links `data-panel-close` so the panel shuts.
- In Astro, `kit/astro/MenuItems.astro` renders this from a plain `MenuItem[]` array.

## PanelTabs

Numbered tabs across the top of the slide-down panel ("01 Menu  02 Contact  03 Changelog"), so the panel can hold a few pages: the menu, a contact form, a changelog, a privacy note.

**Markup.**

```html
<div role="tablist" aria-label="Menu pages" class="panel-tabs">
  <button type="button" role="tab" id="tab-about" data-tab="about" aria-controls="panel-about"
          aria-selected="true" class="panel-tab"><span class="panel-tab-num">01</span> About</button>
  …
</div>
<div id="panel-about" role="tabpanel" aria-labelledby="tab-about" class="panel-tabpanel">…</div>
<div id="panel-contact" role="tabpanel" aria-labelledby="tab-contact" class="panel-tabpanel" hidden>…</div>
```

`kit/panel.js` finds the tabs and runs them. In Astro, pass `panelTabs={[{ id: 'menu', label: 'Menu' }, …]}` to `BaseLayout` (or `tabs` to `MenuPanel`) and put each tab's content in the slot named after its id (`<form slot="contact">`). The menu `items` sit at the top of the first tab. A layout of your own that passes its slots on to one of these can give a tab its content as `html` instead (`{ id, label, html: await Astro.slots.render(id) }`); a filled slot wins over it.

- **Labels are title case,** as you write them: the tabs don't turn them into all caps. They are 1rem, weight 500.
- **Every tab is a Tab stop**, and Enter or Space opens it (they are real buttons). The arrow keys, Home and End also move between them. With three to five tabs, a keyboard user never has to discover the arrows.
- **Each tab deep-links.** `#contact` in the URL opens the panel on Contact, the URL shows the open tab, and Back closes the panel. A plain `<a href="#contact">` anywhere on the page opens it. So no element on the page may use a tab's id.
- On open, focus goes to the open tab, retried for a moment because Reduce Motion can refuse the first `focus()`. A link to another tab inside the open panel moves focus to that tab too, since the link hides with the tab it was in.
- Labels are `label` style at 70% of `bar-ink`; the chosen tab is full strength with a 2px `accent-bright` underline. The number is tabular.
- The panel scrolls back to the top when the tab changes. A tab's content fades up (450ms), not under Reduce Motion.
- `panel.js` fires `panel:tab` (`{ detail: { id } }`) when a tab shows while the panel is open; `NewDot` listens for it.

**Do.** Keep labels to one word, and three to five tabs. **Don't.** Nest tabs, or use tabs for the menu's own sections (that is what accordions are for).

## NewDot

A small accent dot that tells a returning visitor something was added since they last looked: on the menu button's corner and before the label of the tab that lists what is new.

**Markup.** On the button, `<span data-new-dot class="new-dot new-dot--button" aria-hidden="true" hidden></span>`; on the tab, `<span data-new-dot class="new-dot new-dot--tab" hidden><span class="sr-only">(new)</span></span>`. The settings go on the panel as `data-new-*` attributes, and `kit/new-dot.js` does the rest. In Astro, pass `newDot={{ latest, tab: 'changelog', key: 'mysite:changelog-seen', note: 'changelog updated', returning: ['theme', 'mysite:favorites'] }}` to `BaseLayout`.

- **Who sees it.** The newest date is compared with the one this browser last saw (localStorage, YYYY-MM-DD strings). A first visit has nothing to catch up on: it is marked seen with no dot. A returning visitor (any key in `returning` is saved) who has not seen the newest date gets the dot. Don't list a key that every page writes on load, or every first visit counts as returning.
- **Clearing.** Opening that tab, by click, key, link or `#hash`, clears it for good.
- **Saying it.** The button's name becomes "Menu, changelog updated" and its hover label "Menu · Changelog updated" (`note` sets the words; without it, "new features"); the tab reads "(new)" to screen readers.
- **Shape.** Round (`radius-round`): 0.5rem on the tab, 0.75rem on the button with a 2px ring in the bar's color so it stands clear of the border. On the tab it sits to the left of the label, level with the text, wherever its span is in the markup. Both are absolutely placed, so nothing moves when the dot goes; at the start of a line on a phone, the tab's dot hangs in the page's side padding.
- In plain `accent`: it is a mark, not text.

**Don't.** Show a count, animate it, or use it for anything but "new since your last visit".

## Field

An underline-only text field in large type: no box, no radius, a 2px `currentColor` bottom border.

**Markup.** `<label class="field-label" for="x">Your name</label><input class="field" id="x">`. The label is 14px, weight 600, sentence case; the input is `field-input` (1.25rem) and inherits its color, so it works on `paper` and on a `bar` surface alike.

**Consumer provides** the label text, `id`/`for`, and any validation message (set it in `small` under the field). Placeholders sit at 45% of the text color: use them for examples, never instead of a label.

**Don't** add borders around the input or a background fill.

**Required fields** get the font's own flower asterisk (⁕, U+2055) in the accent after the label: `accent-text` on the page, `accent-bright` on dark. There is no markup to add. Put `required` on the field and the mark appears on the label just before it, on the label before a `select-wrap` that holds one, and on a `choice-group`'s legend when one of its radios is required. For a label the CSS can't reach, add `data-required`. Screen readers skip the mark, because the field's own `required` already says it. Say once what the mark means, at the top of the form: `<p class="small"><span class="required-mark"></span>Required</p>`. Mark the required fields, not the optional ones, and leave the mark off a form where every field is required: put `data-required-marks="off"` on the `<form>` (or any wrapper), keep `required` on each field, and say it once in words in place of the mark's note: `<p class="small mb-6">Every field is required.</p>`.

**A longer answer** is a `<textarea>` with the same class: `<textarea class="field min-h-24 resize-y" id="message" name="message" rows="3"></textarea>` under its own `field-label`. It keeps the underline and the type, grows downward only (`resize-y`), and starts about three lines tall. No box around it either.

**A form with nowhere to send.** The kit styles a form; it does not send one. A form that submits confirms with a `Toast` ("Message sent."), and only once the send has really worked; a failure is said in words beside the button (`<p class="small" role="alert">`), with what was typed left in place. So a contact form needs somewhere to send to before it is built: the host's own forms (Netlify Forms, say), a form service, or the site's own endpoint. With none of those, don't build a form that pretends: no toast for a message that went nowhere, and no `action` that leads to an error page. Use a plain link in place of the form, `<a class="btn" href="mailto:hello@example.com">Write to us</a>`, and tell the owner the form is waiting on an address to send to.

**Sending with Netlify Forms.** On a static site the form stays plain HTML in the built page: `name="contact"`, `method="POST"`, `data-netlify="true"`, `netlify-honeypot="bot-field"`, a hidden `<input type="hidden" name="form-name" value="contact">` and the hidden `bot-field` trap. A script sends it without leaving the page: `fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })`, then the toast on a 2xx, or the failure beside the button. A server-rendered site also needs a static HTML copy of the form in `public/`, since Netlify reads only the built files. The code is half of it; the owner does the other half once, in that site's own Netlify project (a repository that deploys several sites has a project for each):

- **Turn on form detection** (Forms, then Enable form detection), **then run a new deploy built from Git** (Deploys, then Trigger deploy, then Deploy site). Netlify finds forms only while it builds, so a deploy from before detection was on, or an older deploy published again, has no form. Until then every send gets a 404 and the form says it couldn't send.
- **Check it on the live page.** Once Netlify has the form, it rewrites the served `<form>` tag: `data-netlify` and `netlify-honeypot` are gone. If the live tag still has them, the published deploy predates detection. The form is then listed under Forms in the project.
- **Add an email notification** for the form, or messages wait unseen in the Netlify dashboard.
- **Tests can't reach Netlify.** Answer the POST in the test (Playwright's `page.route`), once as a success and once as a failure. A real send is checked on the live site.

## Select

A `Field` that picks one item from a list: the same underline and type, with a chevron at its end drawn from two 2px borders.

**Markup.**

```html
<label class="field-label" for="topic">Topic</label>
<div class="select-wrap"><select class="field select" id="topic">…</select></div>
```

- The chevron sits on `.select-wrap`, since a `<select>` can't hold a pseudo-element. Put spacing utilities on the wrapper (`class="select-wrap mb-7"`), not the select.
- **The open list** is drawn in the kit's style where the browser supports the customizable select (`appearance: base-select`; Chrome and Edge since 2025): square, a 2px rule in the text's color, on the surface it opens from (`paper`, or `bar` in a panel or drawer). The option under the pointer or keyboard fills like a chip; the chosen one is bold with a check in the accent, drawn from two straight 2px strokes like the chevron, not a font's curved glyph. The chevron turns up while it is open. Nothing to add: the same markup, still the real `<select>`, so the keyboard, screen readers, forms and phones' own pickers work as before.
- **Elsewhere** the browser's own list opens, always `ink` on `paper`, so it reads even when the field sits on a dark panel.
- For "nothing chosen yet", make the first option an empty-valued prompt ("Choose a topic"). For two to four choices, use radios instead: they show every option at once.
- `:disabled` drops to 60% with a not-allowed cursor.

## DateTimeField

A `Field` for a date, a time or both: the browser's own `<input type="date">`, `time`, `datetime-local` or `month`, with the same underline and type.

**Markup.** `<label class="field-label" for="start">Start date</label><input class="field" type="date" id="start" name="start">`. No script needed: the browser's control does the work, including its calendar or clock, the keyboard and the screen reader.

- **The picker icon** is the kit's in Chrome and Edge: a calendar, or a clock on a `time` field, drawn in CSS in the text's color, with a 36px hit area. It turns the accent on hover. `--picker-stroke` on `:root` sets its line (1.5px here).
- **The part being typed** (month, day, hour…) fills like a chip, in the text's color, in Chrome, Edge and Safari. Windows high contrast uses the system's colors for it and for the icon.
- **An empty field in Safari** on the Mac shows today's date as a placeholder. The kit sets it in a softened text color (`--part-empty`), so it doesn't read as a date already chosen.
- **The open calendar is the browser's** and CSS can't reach it, apart from light or dark mode: it follows `color-scheme`, which the kit sets to dark on a dark surface. Phones show the system's picker. A browser without these styling hooks keeps its own icon and highlight.
- **Digits are tabular**, so dates in a column line up.
- **Formats** follow the visitor's settings (10/21/2026 or 21.10.2026); the value sent is always ISO (`2026-10-21`, `09:00`). Set `min` and `max` to bound it.
- **Presets** that fill a range ("This month", "1st–15th") are `SecondaryButton`s in a `btn-group` under the fields.
- Two fields that make a range sit side by side from 640px and stack on a phone.

**The kit's own popups.** For a date or time field whose popup should match the site, wrap the input and load `kit/date-picker.js` (`@agentic-design-kits/kernel-mono/date-picker.js`). In Astro, `<DateField id="start" name="start" label="Start date" />` and `<TimeField id="run" name="run" label="Run at" />`, with `value`, `min`, `max`, `required` and `disabled` as needed, and `step` (in seconds) for a time.

```html
<label class="field-label" for="start">Start date</label>
<div class="date-wrap">
  <input class="field" type="date" id="start" name="start">
</div>
<label class="field-label" for="run">Run at</label>
<div class="date-wrap">
  <input class="field" type="time" id="run" name="run" step="900">
</div>
```

- **The field is still the browser's:** typing, validation, the format and the value sent don't change. The script adds a button (`.date-btn`) and a modal `<dialog>` (`.date-pop`), and fires `input` and `change`. In the field, Space, F4 or Alt+Down opens it.
- **The calendar** follows the date picker dialog in the ARIA Authoring Practices. Arrows move by a day or a week, Home and End to the ends of the week, Page Up and Page Down by a month (with Shift, a year), Enter or Space picks, Escape closes. Screen readers hear each day's full date, which one is chosen, which is today, and the new month when it changes.
- **The time** has a listbox each for the hour, the minute and, on a 12 hour clock, AM and PM. Up and Down change the value, Left and Right change column, digits jump to a number. The field follows as you choose; Enter, Close or a click outside keeps the time, and Escape puts the old one back.
- **Limits.** Days and times outside `min` and `max` are dimmed and can't be chosen. The minutes listed are the ones `step` allows: 00, 15, 30 and 45 for `900`.
- **Where the browser's popup stays:** touch screens (the system's picker is better there), Firefox (its own calendar button can't be hidden), pages without JavaScript, a time with seconds (a `step` under 60), and `datetime-local` and `month` fields.
- **Look.** A square panel with a 2px rule on the surface it opens from, numbers set close (-0.02em). Days are 40px (`--cal-cell`), as the popup only opens for a mouse or keyboard. The chosen day or time fills, and today is underlined in the accent.
- **Language.** Month and day names follow `<html lang>`; the first day of the week and the 12 or 24 hour clock are the visitor's. Translate the words with `data-text-*` on `.date-wrap`: `open`, `choose`, `prev-year`, `prev-month`, `next-month`, `next-year`, `today`, `help` for a date; `open-time`, `choose-time`, `hour`, `minute`, `period`, `now`, `help-time` for a time; `clear` and `close` for both.

**Don't.** Use a plain text field for a date or a time, or a picker library: most fall short for the keyboard and screen readers.

## FilePicker

A field that shows the chosen file's name, with a Choose… `SecondaryButton` beside it.

**Markup.**

```html
<label class="field-label" for="ref" id="ref-label">Attachment</label>
<div class="file-pick">
  <input class="sr-only" type="file" id="ref" name="ref" aria-labelledby="ref-label ref-name" data-file-pick>
  <span class="file-pick-name" id="ref-name" data-file-pick-name data-empty>No file chosen</span>
  <label class="btn-outline" for="ref" aria-hidden="true">Choose…</label>
</div>
```

Load `kit/file-pick.js`. In Astro, `<FilePicker id="ref" name="ref" label="Attachment" />`, with `accept`, `multiple`, `directory`, `required` and `disabled` as needed.

- **The real file input stays in the page**, visually hidden but focusable, so keyboard, screen reader and drag-and-drop all use the browser's own control. While it has keyboard focus, the Choose… button shows the focus ring.
- **The field shows the choice:** a file's name, "3 files" for several, or a folder's name; until then the text it started with, at 75%.
- **Its name** is the label and the field together, so a screen reader hears "Attachment, report.pdf". The Choose… label is hidden from screen readers, since the input is the control.
- **A folder** (`directory`, the `webkitdirectory` attribute) works in current Chrome, Edge, Firefox and Safari. The browser asks the visitor to confirm, and the page gets the files in it, never the folder's path on their disk.
- A `required` picker gets the required mark on its label like any field.

**Don't.** Draw a drop zone with a dashed box, or show a path you can't know.

## Switch

A checkbox (`<input type="checkbox">`) styled as a switch, for a setting that takes effect as a yes or no: a square track with a square thumb that slides right as the track fills.

**Markup.** `<label class="choice"><input class="switch" type="checkbox" role="switch" name="updates"> Email me when something is added</label>`

- **A checkbox** with `role="switch"`: Space toggles it, it submits with a form, and screen readers say "on" / "off". No script.
- **On is the accent.** Off is a `currentColor` outline with a solid thumb on the left. On fills the track with `accent-text` and an `accent-ink` thumb; inside a panel or drawer, `accent-bright` with a `bar` thumb. It follows the accent: black in light, yellow in dark. The colors come from `--choice-on` and `--choice-thumb` on `.choice`.
- The whole `.choice` label is the target, at least 2.75rem tall. The thumb slides in 200ms; not under Reduce Motion.
- In Windows High Contrast, on fills with the system highlight color.
- The label says what "on" means ("Send a monthly digest"), never "Enable" or "On/Off".

**Don't** use it for a choice that only applies on submit when a plain yes/no question reads better, or add text inside the track.

## Radio button

One choice from a short list, all options visible: a 2px ring with a dot that grows in the middle when chosen. The one round control: the circle is the convention that tells a radio apart from a check, so it is the fourth curve the system allows.

**Markup.**

```html
<fieldset class="choice-group">
  <legend class="field-label">How often</legend>
  <label class="choice"><input class="radio" type="radio" name="often" value="daily"> Every day</label>
  <label class="choice"><input class="radio" type="radio" name="often" value="weekly" checked> Once a week</label>
</fieldset>
```

- Native radios: the arrow keys move the choice, and the group is one Tab stop. No script.
- Stacked by default; add `choice-group--row` to set two or three short options side by side (they wrap on a phone).
- The legend uses the `field-label` style, so a group reads like the fields around it.
- A `currentColor` ring while unchosen (`ink` on the page, `bar-ink` on dark). The chosen one's ring and dot turn the accent: `accent-text` on the page, `accent-bright` on dark. Two to five options; more belong in a `Select`.
- A disabled option (`disabled`) and its label drop to 60%.

**Don't** start a group with nothing chosen unless "no answer" is valid, or use radios for on/off (that is a `Switch`).

## FilterChips

A row of outlined buttons that narrows a list to one category. One choice at a time; the pressed one fills with `ink`.

**Markup.** A `<div class="chip-group" role="group" aria-label="Category">` of `<button class="chip" aria-pressed="true|false">Label <span class="chip-count">12</span></button>`. "All" comes first and is pressed by default.

- Sentence case, 1rem, weight 500; the count is 14px at 75% and tabular. Min height 2.75rem. Buttons wrap on a phone.
- Fold the row in a `PageAccordion` whose summary names the current choice ("All items", "Writing · 5 items").
- Hide rows that don't match (and any section left empty) but keep their numbers.
- Put the choice in the address (`?category=writing`), not a `#`.
- Announce the result in a polite live region outside the accordion: `<p class="sr-only" aria-live="polite">Showing 5 Writing items</p>`.
- With `FavoriteStar`, add a **Favorites** chip after All, its count in `<span class="chip-count" data-favorites-count>0</span>`. It filters like a category, using the starred ids. When it shows nothing, say how to add some in a `muted` line under the accordion.
- Listen for `filter:reset` and go back to All (`JumpToCurrent` sends it when the current item is filtered out).
- A chip that can't be chosen right now takes `disabled`: it fades to 60% and doesn't fill on hover. Say why near the row.

## FavoriteStar

A star in a list row that saves the item as a favorite on this device: an outline in `muted`, filled `accent-text` when chosen.

**Markup.** `<button type="button" class="fav-btn" data-favorite="field-notes" aria-pressed="false" aria-label="Favorite Field notes">` holding a 24px-viewBox star `<svg aria-hidden="true">`. Load `kit/favorites.js`. In Astro, `<FavoriteButton id="field-notes" name="Field notes" />` does both.

- **Beside the row's main action, never inside it.** The row's link or play button and the star are siblings, so a star tap never opens or plays the row. (A button can't hold another anyway.)
- **Saved by id**, not by position or number, which shift when items are added. A JSON array in localStorage under `<html data-favorites-key="mysite:favorites">` (default `favorites`).
- `aria-pressed` says whether it is on, so the name stays "Favorite <name>" either way. 44px square target; the 20px star overlaps the row's padding rather than making the row taller.
- On a filled row (hover, active) it follows the row's text: `row-fg`, and `accent-bright` when chosen.
- Unstarring while the Favorites filter shows leaves the row in place until the next filter choice, so the star doesn't vanish from under the pointer and can be tapped again to undo.
- `import { getFavorites } from '…/kit/favorites.js'` in a filter script; it fires `favorites:change` after each change.

**Don't.** Use a heart, a count, or a confirmation toast for each tap.

## PageAccordion

An accordion on the page itself (not in the panel), built on native `<details>`: a bold `accent-text` heading, a `muted` status line saying what is chosen, and a plus that becomes a minus.

**Markup.**

```html
<details class="page-acc" id="delivery-times">
  <summary>
    <span><span class="page-acc-title">Delivery times</span><span class="page-acc-status">By country</span></span>
    <span class="acc-icon" aria-hidden="true"><i></i><i></i></span>
  </summary>
  <div class="page-acc-body">
    …
    <button type="button" class="page-acc-copy" data-copy-accordion aria-label="Copy link: Delivery times">Copy link</button>
  </div>
</details>
```

Load `kit/page-acc.js`. In Astro, `<PageAccordion title="Delivery times" status="By country">…</PageAccordion>` writes all of this and loads the script. For a status line that a script updates, use the slot: `<span slot="status" data-filter-status>All items</span>`. Max width 36rem.

- **A link to its `id` opens it:** `/help/#delivery-times`, from another page, the same page or the address bar. So does a link to anything inside it. Without the script, the link still scrolls there, but the accordion stays closed.
- **Give every one an `id`.** `PageAccordion` makes it from the title. Pass your own `id` when the title may change, so links people have shared keep working, or when two on a page have the same title.
- **"Copy link" is the last thing in the body,** so visitors and editors can get the link without looking in the page's code. It answers in place ("Link copied"), with no toast. Leave it out of a row of filters (`copyLink={false}`): nobody shares a closed set of chips.
- Folded by default, so a filter row doesn't take a third of a phone screen.
- Keep the status line current, so a folded, filtered list never looks broken.
- No rule above it: the section below already starts with a 2px rule.

## ListRow

A section of numbered rows: a 2px `ink` rule, a header on the shared grid, then rows divided by 1px `rule` that fill when active, and while the link or button in them is hovered or focused.

The subline under a row's name is `row-meta muted`: a step under the title (`size-300`) in the `row-meta` color, which is `muted` (a kit built on this one may brighten it in dark). `muted` beside it lets the row's fill turn it to `row-fg` with the rest.

**In Astro,** `kit/astro/Section.astro` and `kit/astro/Row.astro` write all of it:

```astro
---
import Section from '@agentic-design-kits/kernel-mono/astro/Section.astro';
import Row from '@agentic-design-kits/kernel-mono/astro/Row.astro';
---
<Section id="work" title="Selected work" range="01–03">
  <Row num={1} title="Field notes" meta="Writing · 2026" href="/work/field-notes/" />
  <Row num={2} title="Signal" meta="Identity · 2025" href="/work/signal/" active>
    <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
  </Row>
  <Row num={3} title="Harbor" meta="Website · 2024" />
</Section>
```

- **`Section`** takes `id` (the `h2`'s id), `title` and `range` (the label over the numbers, "01–03"; write it yourself). Its default slot goes in a `<ul>`, so it holds `Row`s or `<li>`s of your own. The `intro` slot puts a line or two between the header and the rows. `filterable` writes `data-filter-section`, for a filter script that hides a section with no matching rows.
- **`Row`** takes `num`, `title`, and optionally `meta` (the subline), `href` (makes the title a link), `arrow` (with `href`: a `RowArrow` in the end slot, to the same place), `active` (the current row), `id` and `category` (written as `data-item` and `data-category`, for scripts), `favorite` (a `FavoriteStar` in the end slot; needs `id`) and `numStyle="circle" | "solid"` (the number in a `NumberCircle`). Its default slot is the end slot: an activity indicator or an arrow.

**Markup,** as those two write it, for a site without Astro:

```html
<section class="rule-thick mb-16 pt-8" aria-labelledby="work">
  <div class="grid gap-1 pb-6 md:grid-cols-[var(--row-num)_1fr_2.75rem] md:items-baseline md:gap-x-2">
    <p class="num small whitespace-nowrap font-medium md:pl-2">01–03</p>
    <h2 class="h2" id="work">Selected work</h2>
  </div>
  <ul>
    <li class="row grid grid-cols-[1fr_auto] gap-y-1 p-4 md:grid-cols-[var(--row-num)_1fr_2.75rem] md:items-baseline md:gap-x-2 md:px-0">
      <span class="num small muted col-start-1 row-start-1 font-medium md:pl-5">01</span>
      <span class="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1">
        <a class="title block" href="/work/field-notes/">Field notes</a>
        <span class="row-meta muted block">Writing · 2026</span>
      </span>
      <span class="col-start-2 row-start-1 -my-2.5 flex items-center justify-center self-center md:col-start-3">
        <!-- end slot: here a RowArrow, as Row writes it with `arrow` -->
        <a class="row-arrow" href="/work/field-notes/" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M3 10h13M11 5l5 5-5 5" /></svg></a>
      </span>
    </li>
  </ul>
</section>
```

The current row adds `data-active="true" aria-current="true"` to its `<li>`. A row that is not a link has `<span class="title block">` in place of the `<a>`.

- **One grid.** The section header uses the same columns as the rows, so the range label sits over the numbers and the `h2` over the names. The columns are the number (3rem, the `--row-num` token), the name, and a 2.75rem end slot, wide enough for a 44px touch target. A circled number takes a number column of at least 4rem.
- The number sits `space-4` in from the left (1.25rem from 768px, `md:pl-5`), clear of the active row's 6px `row-edge`. The range label sits nearer the edge (`md:pl-2`), as "01–06" is wider than one number.
- **A row fills only while its link or button is hovered or focused.** The rest of the row does nothing when pressed, so it doesn't fill when the pointer is over it; the row is not one big link, and its text stays selectable. A row of plain text never fills. The hover fill is only for a pointer that hovers (`@media (hover: hover)`), so a tap on a phone leaves no fill behind; the keyboard's focus fills it everywhere. The fill is `row-hover-bg` (`row-active-bg` when active), and all text, muted included, turns `row-fg`. In dark mode the fill is a raised dark, never a cream slab, and the active row shows an accent edge.
- **A linked title is underlined** at rest (`.row a.title`, 4px under the letters), so it reads as a link before anything is hovered. On hover and keyboard focus the underline thickens to 2px, as on every underlined link. A title that is not a link is never underlined; that is how the two are told apart.
- **RowArrow** (`.row-arrow`) is the end slot's link: an arrow in a 36px circle in the accent (black in light, yellow in dark), in a 44px target. It goes to the same place as the title, so it is for the pointer only: `tabindex="-1"` and `aria-hidden="true"`, and a keyboard or screen reader meets the row once, at its title. Outlined at rest, `accent-text` on the `paper`; it fills while hovered, with the arrow cut out in the surface's color; on a filled row it takes `accent-bright`. Use it where a row is mainly a way to somewhere (a list of sites, of case studies). Don't put it on a row whose end slot holds a star or an indicator, or beside an accent `NumberCircle`: one accent mark to a row.
- Rows stack on phones (number and end slot on the first line, the name under them); they switch to columns from 768px.
- Keep the numbers when filtering; don't renumber.

### Note row

A dated list row that is read where it is, not clicked through: short entries, such as notes, each with a paragraph, a list or a few lines of code. It keeps the list row's rules and title, and drops what makes a row a way to somewhere.

```astro
<Section id="notes" title="Notes" range="2026" dated>
  <Row date="2026-11-17" id="note-card-grid" title="Container queries for the card grid" meta="CSS">
    <p>The card grid used to switch columns at the page's breakpoints.</p>
    <pre tabindex="0"><code>.card-grid { container-type: inline-size; }</code></pre>
  </Row>
</Section>
```

```html
<li class="row row--note grid grid-cols-[minmax(0,1fr)] gap-y-1 p-4 md:grid-cols-[var(--note-date)_minmax(0,1fr)] md:items-baseline md:gap-x-2 md:px-0 md:pb-7 md:pt-6" id="note-card-grid">
  <time class="note-date small muted font-medium" datetime="2026-11-17">
    <span class="note-date-md">Nov 17</span><span class="note-date-sep">, </span><span class="note-date-y">2026</span>
  </time>
  <div>
    <h3 class="title">Container queries for the card grid</h3>
    <span class="row-meta muted block">CSS</span>
    <div class="row-body">
      <p>The card grid used to switch columns at the page's breakpoints.</p>
    </div>
  </div>
</li>
```

- **`date` makes a `Row` a note row** (an ISO date; shown as "Nov 17, 2026", in UTC, as `PostList` shows dates). `num`, `href`, `arrow`, `active` and `favorite` don't apply. The default slot is the note's body, in `.row-body`. `heading` sets the title's level: `h3` (the default) under a `Section`'s `h2`, `h4` one level deeper. `id` goes on the `<li>`, so a note can be linked to.
- **The date takes the number's place,** in a column of 10rem from 768px (the `--note-date` token). There it is a box (`.note-date`): month and day over the year, both at `size-200`, the year `muted`, in a 1px `accent-text` outline set 1.25rem in, where the number would be. Every box is at least 5rem wide (`--note-date-box`), so the boxes match whatever their dates. The outline is the row's one accent mark. On phones the date is one `muted` line over the title, "Nov 17, 2026" (`.note-date-sep` is the comma, hidden in the box). Give the `Section` `dated`, and its header takes the same column; the range is then a year, or a span of them.
- **It never fills.** The fill rules skip `.row--note`, so a link in the body is an ordinary underlined link, and hovering it changes nothing else. The title is a heading, never a link.
- **The body** (`.row-body`) takes paragraphs, lists, inline `code` and code blocks, at body size, code at 0.875em. It stops at 42rem, about 70 characters, like `PostBody`, with tighter spacing (0.875rem between blocks). Lists are square-bulleted with `muted` markers. Give a code block `tabindex="0"`, as anywhere, so a keyboard can scroll it.
- **Keep notes short.** A note with headings of its own, images or more than a few paragraphs is a blog post: put it in a `PostList` with a page of its own.

## Section

A part of a page that is not a numbered list: a form, a few paragraphs, a `CardGrid`, a `DatedList`. It starts with the same a 2px `ink` rule as a list section, and its heading sits at the left edge of `.page`, where the range label would be. It is not indented to the names column, because there are no numbers for it to clear.

**Markup.** There is no component; it is three utilities and a heading:

```html
<section class="rule-thick mb-16 pt-8" aria-labelledby="about-studio">
  <h2 class="h2 mb-6" id="about-studio">The studio</h2>
  <p class="max-w-2xl">…</p>
</section>
```

- `mb-16` (`space-16`) between sections, none after the last. `mb-6` under the heading, or `mb-3` when a `small` line follows it.
- Keep running text to a measure (`max-w-2xl`); a list, grid or form may use the full width.
- One `h2` per section, named by `aria-labelledby`. Don't add a range label to a section with nothing numbered in it, and don't use `Section.astro` for it: that one wraps its content in a `<ul>`.

## JumpToCurrent

A small solid triangle in the `BottomBar` that appears while the current item's row is off screen, and brings it back: like a player's "show in list".

**Markup.** Inside the bar's label:

```html
<button type="button" class="jump-btn" data-jump data-jump-target='[data-item="field-notes"]'
        data-jump-name="Field notes" hidden><span aria-hidden="true" data-jump-glyph>▲</span></button>
```

Load `kit/jump.js`; it measures against the nearest `[data-jump-bar]`. In Astro, pass `jump={{ target, name }}` to `BottomBar`. `data-jump-target` is a selector for the current row (default `.row[data-active="true"]`); with no match, the button stays hidden.

- **The font's own glyphs:** ▲ when the row is above or hidden by a filter, ▼ when it is below. 14px, `accent-bright` on the bar, in a 2rem square target.
- Shows only while the row is off the visible part of the page, between the top bar and the bottom bar (a sliver at the edge doesn't count). Re-checked on scroll, resize and any layout change.
- A click closes the menu and the drawer, sends `filter:reset` if a filter hides the row, scrolls the row to the middle of the screen (instantly with Reduce Motion), puts keyboard focus on its first link or button, and flashes a 3px `accent` outline that fades over 1.6s.
- **Name:** "Show Field notes in the list", plus "(shows all items)" when it will clear a filter. Hover label (`title`): "Show in the list".

**Don't.** Show it while the row is on screen, or use it for anything but the one current item.

## Marquee

One line that scrolls when it is too long to fit, the way music players show a long title. At rest it ends in an ellipsis; while moving, its ends fade.

**Markup.** `<span class="marquee" title="Full text" data-marquee><span>Full text</span></span>`, and load `kit/marquee.js`: it runs every `[data-marquee]` once the fonts have loaded. When the text changes, call `scrollTitle(el)` again (`import { scrollTitle } from '…/kit/marquee.js'`). `BottomBar` does all of this for its title.

- Only when it doesn't fit; short titles never move.
- Wait 2s, slide at 50px a second, wait 2s, slide back. **Three rounds, then stop** with the ellipsis (WCAG 2.2.2). Restart when the text changes.
- Never with Reduce Motion. Keep the full text in `title`.
- The edge fade is the one gradient the system allows.

## BottomBar

An optional dark bar fixed along the bottom of the screen, for something that should stay in view while the page scrolls: what is playing or being read now. A small label, a `Marquee` title and a `JumpToCurrent` button. Pages opt in; most sites, and most pages, don't need one.

**Markup.**

```html
<section class="bottom-bar" aria-labelledby="bottom-bar-heading" data-jump-bar data-drawer-keep>
  <div class="page">
    <h2 class="bottom-bar-heading" id="bottom-bar-heading">Now playing</h2>
    <div class="bottom-bar-row">
      <p class="bottom-bar-label">Now <button class="jump-btn" data-jump …>…</button></p>
      <span class="marquee" title="Full title" data-marquee><span>Full title</span></span>
    </div>
  </div>
</section>
```

The heading is optional (`heading` in Astro): a line above the row that says what the bar is when the label alone doesn't. It is the largest type in the bar, 1.25rem bold in `bar-ink`, and fits the 5rem bar with the row under it; a shorter bar should leave it out. It is an `h2`, or an `h3` with `headingLevel="h3"`; the class sets its look either way. With a heading the bar is a `section` named by it, so screen readers list it as a region, as they do the drawer. Without one it is a plain `div`.

Load `kit/jump.js` and `kit/marquee.js`. In Astro, `<BottomBar slot="overlays" label="Now" title="…" jump={{ target: '[data-item="field-notes"]', name: 'Field notes' }} />` in `BaseLayout` writes it and loads both; the default slot adds to the end of the bar.

- **Set the height once.** The bar is `--bar-h` tall, so give `BaseLayout` `barHeight="5rem"` on every page that shows it. The page then keeps that much space at its end, and the panel, the drawer and the toast stop above the bar. A page without the bar leaves `barHeight` out, and nothing is reserved.
- **Dark in both themes:** `bar` with `bar-ink` text, like the panel. The label is bold `accent-bright`, the title 1.125rem weight 500.
- `data-drawer-keep` keeps it usable while the drawer is open.
- With a `Footer` on the same page, the footer ends where the bar begins, so the bar never covers it.

**Don't.** Put navigation or a form in it, or show it on pages where it has nothing current to say.

## Footer

The traditional footer at the end of the page. The site name, a line about the site and a quiet note (a credit, a copyright line) on the left; the site's links on the right, in two short columns. Links to a few related sites can follow in a column of their own. It stacks on phones and splits into two columns from 768px; with related sites, they go under the links, and from 1024px into a third column, with the site's links in the middle.

**Markup.**

```html
<footer class="site-footer">
  <div class="site-footer-inner">
    <div>
      <p class="site-footer-name">Site name</p>
      <p class="site-footer-text">One line about the site.</p>
      <p class="site-footer-note">© 2026 Site name.</p>
    </div>
    <nav aria-label="Footer">
      <ul class="site-footer-links"><li><a href="/about">About</a></li>…</ul>
    </nav>
    <nav class="site-footer-related" aria-label="Related sites">
      <ul class="site-footer-links">
        <li>
          <a href="https://www.example.com" style="--site-mark: #cc2812; --site-mark-dark: #ff4b2b">
            <svg class="site-footer-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="…" /></svg>Sister site<span class="ext-arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      </ul>
    </nav>
  </div>
</footer>
```

In Astro, `<Footer name="Site name" description="…" links={menu}><Fragment slot="note">© 2026 Site name.</Fragment></Footer>` in `BaseLayout`'s `footer` slot, which keeps it outside `<main>`. `links` takes the same `MenuItem[]` as the menu, and every item with an `href` is listed, nested ones included, so the footer never keeps its own list; the current page is underlined in the accent. The default slot adds anything under the links.

- **Related sites.** `related` takes `RelatedSite[]`: a sister site, the project's home page, two or three at most. Each has a `label` and an `href`, ends with the ↗ of an external link, and may carry its site's own `mark` (the `d` of a filled path in a 24×24 box: the mark from that site's top bar) in that site's `color` (`{ light, dark }`), so a visitor knows it before reading the name. The column is a `nav` of its own, named by `relatedLabel` (default "Related sites").

- **The rule.** It opens with the 2px rule every section starts with, `space-16` below the page above it.
- **`--bar`** (`tone="bar"`) sets it on a dark `bar` block instead, like `page-title--bar`: for a site whose pages end on a light section and want a firm end.
- **Type.** The name is bold at 2.25rem; the links are 1rem weight 500, `accent-text` on hover (`accent-bright` on the dark block). The note is 14px, dimmed by color at 75%, not by opacity.
- **Names.** The links sit in a `nav`; give each footer on a page its own `label` if there is more than one.
- Keep it to the site's own pages and one or two outside links. It is not a second menu with sections and headings.

**Don't.** Add a logo image, icons beside the site's own links (a related site's mark is the one exception), a newsletter form or a column of social icons. A link to the site's page on a service says its name in text.

## Dialog

A modal dialog on the browser's own `<dialog>`: a square panel with a 2px rule in the text's color, on the page's ground, over a flat dark backdrop. For a choice that needs an answer before the visitor goes on ("Delete this export?"), or a short form that belongs to one action.

**Markup.**

```html
<button type="button" class="btn-outline" commandfor="confirm" command="show-modal">Delete export…</button>

<dialog class="dialog" id="confirm" aria-labelledby="confirm-title" closedby="any">
  <form method="dialog" class="dialog-form">
    <div class="dialog-head">
      <h2 class="dialog-title" id="confirm-title">Delete this export?</h2>
      <button class="dialog-close" value="close" aria-label="Close" title="Close"><i></i><i></i></button>
    </div>
    <div class="dialog-body"><p>The 8 files go with it. This can't be undone.</p></div>
    <div class="dialog-actions">
      <button class="btn" value="delete">Delete</button>
      <button class="btn-outline" value="cancel" autofocus>Cancel</button>
    </div>
  </form>
</dialog>
```

Load `kit/dialog.js`. In Astro, `<Dialog id="confirm" title="Delete this export?">…<Fragment slot="actions">…</Fragment></Dialog>`; `lightDismiss={false}` keeps it open on a click outside.

- **The browser does the work** (see `<dialog>` on MDN): `showModal()` makes the page behind inert and puts the dialog on top, Escape closes it, focus goes to the `autofocus` button and back to the opener on close. The page doesn't scroll behind it.
- **Opening** with invoker commands (`commandfor` + `command="show-modal"`) needs no script; `kit/dialog.js` runs them in browsers that don't yet.
- **Closing.** Every button in the `<form method="dialog">` closes it and leaves its `value` in `dialog.returnValue`; listen for `close` and act on it. `closedby="any"` closes it on a click outside too (the script fills in where that isn't supported); Escape and outside clicks return `""`, the X `"close"`.
- **Focus.** Put `autofocus` on the safest choice (Cancel, not Delete), so Enter never destroys anything by accident.
- **Actions** are one `PrimaryButton` for the choice the dialog is about and `SecondaryButton`s for the rest, primary one first.
- **Shape.** Up to 34rem wide, `gutter` from the screen's edges on a phone; the title is 1.75rem bold; the X is two bars like the menu button's, `accent-text` on hover. It fades and rises in over 250ms and fades out; not under Reduce Motion. The backdrop is `bar` at 75%, flat, no blur.

**Don't.** Use it for something that could be a page or a `Toast`, open one from another, or put navigation in it.

## Toast

A short confirmation on a `bar` block with a 6px `accent-bright` left edge, bottom-left above any bottom bar.

**Markup.** `<div class="toast" role="status">Message sent.</div>`; set `data-show="true"` to fade it in (350ms) and remove it to hide. It sits at `left: gutter; bottom: calc(bar-h + 1rem)`, max 28rem wide, 1rem weight 500.

**Use** for one-line confirmations that need no action, after the thing has really happened: a form's "Message sent." only once the send worked (see "A form with nowhere to send" under Field). Hide it after a few seconds. **Don't** stack several or put buttons in it.

## LoadingNote

A spinner and a few words in the middle of the screen, for a wait the visitor started and can't otherwise see: a recording that is slow to start, a file being fetched. The same `bar` block as the `Toast`, with its 6px `accent-bright` left edge.

**Markup.** One on a page, empty until it is needed:

```html
<div class="loading-note" data-loading-note><span class="spinner" aria-hidden="true"></span><span role="status"></span></div>
```

To show it, put the words in the `role="status"` element ("Loading song") and set `data-show="true"` on the note. When the wait ends, for any reason, remove `data-show` and empty the words.

- **It waits half a second** before it fades in, so a quick load shows nothing. That is in the CSS: set `data-show` as soon as the wait begins, with no timer.
- **It takes no clicks.** The page under it still works, and it hides while the menu is open.
- **Place.** Centered across the screen and in the height above any bottom bar (`--bar-h`), in `size-400`. With Reduce Motion the ring stays still, and the words say what is happening.
- **A long wait** can change the words ("Still loading song") after about ten seconds.

**Don't.** Use it for a page's own first load, to block the page, or where the wait has a place of its own: a task's output has the spinner beside its status (`OutputPanel`).

## Drawer

A second slide-down panel for a list the visitor dips into while using the page (recently played, recently viewed, saved items). Same `bar` surface and the same height as the panel, but lighter: no tabs, and the page behind it isn't made inert.

**Markup.** A top-bar button and a `<section>` outside `[data-panel-page]`:

```html
<button data-drawer-button aria-expanded="false" aria-controls="drawer" class="topbar-btn topbar-btn--text"
        data-label="Recent pages" data-label-open="Close recent pages" aria-label="Recent pages" data-tip="Recent pages">Recent</button>

<section id="drawer" class="drawer" data-drawer aria-labelledby="drawer-heading" aria-hidden="true" inert>
  <div class="drawer-inner">
    <h2 id="drawer-heading" tabindex="-1" data-drawer-focus class="label drawer-heading">Recent pages</h2>
    <div class="drawer-list-wrap">
      <ol class="drawer-list" data-drawer-list>
        <li class="drawer-item"><div><a class="drawer-title" href="/work">Work</a><p class="drawer-meta">…</p></div></li>
      </ol>
      <button type="button" class="drawer-more" data-drawer-more data-show="false" tabindex="-1" aria-hidden="true" aria-label="Scroll to more">…arrow…</button>
    </div>
    <p class="closing-note mt-6">Kept on this device only.</p>
  </div>
</section>
```

Load `kit/drawer.js`. In Astro, `<DrawerButton slot="topbar" label="Recent pages">Recent</DrawerButton>` and `<Drawer slot="overlays" title="Recent pages">` in `BaseLayout` write it all.

- **Non-modal.** The page is not made inert, and there is no `aria-modal`. A click or tap anywhere outside closes it and still does what it was aimed at (tap an item on the page: the drawer closes and the item opens). Focus stays where the click put it. Mark things that should stay usable with it open, such as a bottom bar or the toast, `data-drawer-keep`.
- **Full height, like the panel.** It reaches from the top down to the bottom bar (`bar-h`, or the bottom of the screen without one), so the menu and the drawer open the same way.
- **Only the list scrolls.** The page is locked (`<html data-drawer-open>`, which also turns the top bar dark) and the heading and closing note stay put.
- **Closes** on its button, Escape, `drawer:close`, a click outside, or keyboard focus moving outside it (Tab past the last row would otherwise land on the page hidden behind it). Opening it sends `menu:close`, and opening the menu sends `drawer:close`: one at a time.
- **Focus** goes to the heading on open (retried under Reduce Motion) and back to the button when closed by the button or Escape. While it is open, its button's outline and text turn `accent-bright` (yellow), matching the drawer's heading; hovering fills it with the accent.
- **"More below" arrow.** A 2.75rem round `accent` button centered over the bottom of the list, shown while the list overflows and has not been scrolled. It scrolls most of a screen; from the keyboard it also moves focus to the first row that comes into view, since it is about to disappear. No shadow. Rows can be added and removed from a script; it re-checks on its own.
- Rows: `drawer-title` (1.125rem, 500) over `drawer-meta` (14px, 75%), with 1px rules at 25% of `bar-ink` between them. Set text from data with `textContent`, never as HTML.
- Slides in 450ms; not under Reduce Motion.

**Do.** Give it a short label heading and a closing note saying where the data lives. **Don't.** Put a form or a second level of navigation in it; that belongs in the panel.

## IconActions

A row of icon-only links and buttons under a list item (share, search elsewhere, copy), plus a circled-X remove button at the row's end. The only place the kit uses an icon set; the rules are under Iconography in `DESIGN.md`.

**Markup.**

```html
<li class="drawer-item">
  <div>
    <a class="drawer-title" href="/work">Work</a>
    <p class="icon-row">
      <a class="icon-btn" href="…" target="_blank" rel="noopener noreferrer"
         aria-label="Share on Bluesky: Work (opens in a new tab)" title="Share on Bluesky"><svg class="icon" aria-hidden="true">…</svg></a>
      <button type="button" class="icon-btn" aria-label="Copy link: Work" title="Copy link"><svg class="icon" aria-hidden="true">…</svg></button>
    </p>
  </div>
  <button type="button" class="icon-btn icon-btn--remove" aria-label="Remove: Work" title="Remove"><svg class="icon" aria-hidden="true">…</svg></button>
</li>
```

- **Icons** come from `astro-icon`: Simple Icons for brand marks (`simple-icons:bluesky`), Material Symbols outline for actions (`material-symbols:content-copy-outline`, `material-symbols:cancel-outline` for remove). Never a trash can.
- **One color.** `.icon-btn` takes the text's color (`bar-ink` on dark, `ink` on the page) and turns `accent-bright` (dark) or `accent-text` (page) on hover. Never a brand's colors.
- **Sizes.** 36px (2.25rem) square targets; the icon is 1.25rem, and 1.5rem on the remove button. The row starts 0.5rem to the left so the first glyph lines up with the text above.
- **Names, verb first,** naming the action and its object: "Share on Bluesky: Work (opens in a new tab)", "Copy link: Work", "Remove: Work". The `title` hover label is the short form, the part before the colon. The `<svg>` is `aria-hidden`.
- **Rows built in the browser** can't call `astro-icon` (it runs at build time). Render each icon once with `<IconTemplates icons={{ copy: 'material-symbols:content-copy-outline', … }} />`, then `iconControl('button', 'copy', 'Copy link: Work')` from `kit/icon-controls.js` clones it into a ready button with its name and hover label.
- **Remove moves focus.** The row disappears with focus on its button, so call `focusAfterRemoval(list, item, '.icon-btn--remove', heading)` before removing it and the returned function after: focus lands on the remove button now in that place, or the heading once the list is empty. Confirm with a toast ("Page removed.").
- Copy confirms with a toast, and says so if the clipboard is refused.
- **Scroll containers.** The icon row and the remove button reach 0.5rem past each side of the row, so a scrolling list that holds them must reach out to match, or it ends up 8px wider than its scroll area and scrolls sideways on a phone. Give the container `margin-inline: -0.5rem; padding-inline: 0.5rem; overflow-x: hidden;` beside its `overflow-y: auto` (`.drawer-list` already has it). The demo's `tests/drawer.spec.ts` checks it at 375px.

**Don't.** Add an icon beside a text label that already says the same thing, use icons for decoration, or let a row hold more than four.

## ClosingNote

A bold 2px rule that closes off a list, over one quiet line of text ("Kept on this device only.").

**Markup.** `<p class="closing-note">…</p>` after the list.

- The rule is `ink` on the page and `bar-ink` in the panel or a drawer, always solid.
- The text is 14px, dimmed with `color-mix(in srgb, <ink> 70%, transparent)`, **not** `opacity`, which would also fade the rule.
- One or two sentences. It says something true about the list (where it is kept, how it is sorted), not marketing.

## DatedList

What changed on a site and when, newest first: the "Changelog" tab of a panel, or a page of its own.

**Markup.**

```html
<ol class="dated-list">
  <li><time datetime="2026-10-16">Oct 16, 2026</time><div><h3>Favorites</h3><p>Star an item…</p></div></li>
</ol>
```

In Astro, `<FeaturesList features={features} />`, with the data in a typed file (`src/data/features.ts` exporting `features: Feature[]`, newest first; `Feature` is in `kit/astro/types.ts`).

- A 2px `currentColor` rule on top, 1px rules at 25% between entries.
- Date over the text on phones; a 10rem date column beside it from 640px. The date is 14px bold, `accent-text` on the page and `accent-bright` on dark.
- **Format dates in UTC.** They are plain days, so `toLocaleDateString(…, { timeZone: 'UTC' })`; otherwise a visitor west of UTC sees the day before.
- One entry per thing a visitor would notice, dated the day it went live; when a feature grows, edit its line rather than adding one. The newest date also drives `NewDot`.
- An entry's optional `details` (a list of short sentences) are for release notes: what it does, where to see it, what a site needs to change. The list on the page shows only the `body`.

## SummaryList

A few results, each a small label beside its value: what a task did, a record's details, an order's totals.

**Markup.**

```html
<dl class="summary-list">
  <div><dt>Download</dt><dd>Done. Saved 92 new files.</dd></div>
  <div><dt>Info files</dt><dd>92 new, 0 updated.</dd></div>
</dl>
```

In Astro, `<SummaryList items={[{ label: 'Download', value: 'Done. Saved 92 new files.' }]} />`; for links or richer values, write the `<dl>` yourself.

- **Label** in the `label` style (14px, 600) at 85% of the text color; **value** in body text.
- Label over value on phones; a 10rem label column from 640px, on the value's baseline.
- 1px `rule` between rows, none under the last. On a dark surface the rules follow `bar-ink`.
- Labels are one or two words; values are a short sentence. Put it under a section's 2px rule and `h2`, like any section.

**Don't.** Use it for a list of things to choose from (that is a `ListRow`), or for more than a handful of rows.

## OutputPanel

A section for a task's live output, the way a downloader or a build tool shows its work: the 2px rule and an `h2`, a status at the heading's right, and the log in a dark `CodeBlock` of fixed height that scrolls.

**Markup.**

```html
<section class="output" aria-labelledby="out-heading" data-output>
  <div class="output-head">
    <h2 class="h2" id="out-heading">Output</h2>
    <p class="output-status"><span class="spinner" aria-hidden="true"></span><span role="status" data-output-status>Finished</span></p>
  </div>
  <pre class="pre--bar output-log" tabindex="0" aria-label="Output log" data-output-log><code>…</code></pre>
</section>
```

In Astro, `<OutputPanel id="out" status="Not started" />`, with `title`, `running`, `headingLevel` and `height` (default 20rem). Stream into it with `kit/output.js`: `outputClear(panel)`, `outputLine(panel, text, 'cmd' | 'err')`, `outputStatus(panel, 'Running…', true)`.

- **Status.** 14px at 75%, a polite live region: a screen reader hears "Running…" and "Finished", not every line. While running (`data-running`), the spinner shows beside it.
- **The log** follows its newest line while the reader is at the bottom; once they scroll up to read, it stays put. Lines are set as text, never HTML. Commands in bold, errors in the accent, as in any `pre--bar`.
- It scrolls inside its fixed height, and sideways for long lines; `tabindex="0"` lets the keyboard scroll it.
- Put a `SummaryList` of the results after it.

**Don't.** Let the log grow the page, or announce each line.

## CodeBlock

A block of code, commands or program output in Martian Mono, the text's own family: square, with a thin `rule` border on the paper, or a dark block for terminal output and logs.

**Markup.** `<pre tabindex="0"><code>…</code></pre>`. For output, add `pre--bar`: `<pre class="pre--bar" tabindex="0">`. Inside either, wrap a command line in `<span class="pre-cmd">` and an error line in `<span class="pre-err">`.

- **Plain** is a 1px `rule` border and `space-4` padding, no tint behind it. **`.pre--bar`** is `bar` with `bar-ink` text in both themes, like the panel, the drawer and the toast, so output reads as a separate surface from the page.
- **Lines.** `.pre-cmd` is bold (700, one of the kit's two weights). `.pre-err` is the accent: `accent-text` on the paper, `accent-bright` on `.pre--bar`. Output isn't syntax-colored.
- **Syntax colors** are for source code only, the kit's second code exception (see Color in `DESIGN.md`):

  | Token | Color | For |
  | --- | --- | --- |
  | `code-keyword` | magenta | keywords: `import`, `const`, `if`, `return` |
  | `code-string` | teal | strings, template literals, HTML tags |
  | `code-constant` | orange | numbers, constants, properties, function and attribute names |
  | `code-comment` | `muted` | comments |

  Punctuation, parameters and everything else stay in the text color. On `.pre--bar` the `-bright` versions take over by themselves.
- **With Shiki** (built into Astro), use its css-variables theme, and the kit maps Shiki's `--astro-code-*` variables to the tokens, its background included, so Shiki sets no color of its own:

  ```js
  // astro.config.mjs
  export default defineConfig({ markdown: { shikiConfig: { theme: 'css-variables' } } });
  ```

  Outside Astro, Shiki's `createCssVariablesTheme({ variablePrefix: '--astro-code-' })` does the same. **By hand**, wrap tokens in `.tok-keyword`, `.tok-string`, `.tok-constant` and `.tok-comment`.
- **Scrolling.** Long lines scroll sideways rather than wrapping. Give the block `tabindex="0"` so the keyboard can scroll it. A block that grows, like live output, takes its own `max-height` from the site and scrolls down too.
- **Wrapping.** Text that is copied rather than read as code, like a prompt for an agent or a notes file, takes `pre--wrap`: its lines wrap at the block's edge, keeping their own line breaks, and a long URL breaks anywhere. It doesn't scroll, so it takes no `tabindex`. Source code keeps scrolling: a wrapped line there reads as two.
- Inline code, keys and sample output are plain `<code>`, `<kbd>` and `<samp>`; see Type in `DESIGN.md`.

**Don't.** Add a fourth syntax color, use a highlighter's own theme (it brings its own colors and background), add line numbers drawn as decoration, a rounded box or a tint behind code on the paper.

## Ellipse

An oval badge: a short lowercase word inside a thin oval rule. Kernel Mono sets nothing in all caps, so it never holds a country code.

**Markup.** `<span class="ellipse" title="New this week"><span aria-hidden="true">new</span><span class="sr-only">New this week</span></span>`. In Astro, `<Ellipse code="new" label="New this week" />`; add `solid` for the filled version, and `accent` to draw either one in the accent (`.ellipse--accent`).

- **Shape.** 2em tall, at least 3em wide, `border-radius: 50%`, so it stays a true ellipse when a third letter widens it. The border is 2px, or 0.07em on a big one, so it keeps its weight as it scales.
- **Type.** 800, lowercase, no tracking, in the font size of the text around it. Size it with a text utility: `text-base` beside body text, `text-4xl` or more as a mark on its own. Never under 0.875rem.
- **Light and dark modes.** The default is `paper` with `ink` letters and rule, the plain sticker; `.ellipse--solid` is `ink` with `paper` letters. Both follow the theme with no extra classes: the default is a cream oval with black letters in light and a black oval with cream letters in dark, and on a `bar` surface (panel, drawer, `page-title--bar`) they take `bar` and `bar-ink`.
- **Accent.** `.ellipse--accent` is for the one badge that matters on a screen, as the accent is everywhere else. Outlined, it is `accent-text` letters and rule on the `paper`; solid, an `accent-text` fill with `accent-ink` letters, like the `PrimaryButton`. On a `bar` surface it takes `accent-bright`, with `bar` letters when solid. Black or yellow, with the theme.
- **Saying it.** Pass `label` with what the code stands for. Screen readers then hear "Switzerland", not "C H", and the label shows as a tooltip. Leave it off only when the code is already spelled out beside the badge.
- 1 to 3 letters or digits. Country codes, a language (DE, FR), a short grade or version.

**Don't.** Put a sentence or an icon in it, put more than one accent badge on a screen, draw it in plain `accent` (too faint for small letters) or any color but the accent, or use it as a button. It is a label, not a control.

## NumberCircle

A number set in a circle, for when a number should read as a mark of its own: the steps of a how-to, or a list row's number set apart from its name. Outlined or solid, in the text's color or the accent.

**Markup.** `<span class="num-circle"><span>02</span></span>`; add `num-circle--solid` to fill it, and `num-circle--accent` to draw either one in the accent. The inner span is needed: it carries the cut-out color of the solid version. In Astro, `<NumCircle value={2} />` (a number is padded to "02"), with `solid` for the filled one and `accent` for the accent.

- **Shape.** A 2.25em circle (`radius-round`, at 50%) with a 1px rule, or 0.06em on a big one. Weight 500, tabular numerals.
- **Color.** All `currentColor`, so it takes the color of the text it sits in: put `muted` on it beside a row's name, leave it `ink` as a step marker. The solid version fills with that color and cuts the digits out in the surface's own: `paper` on the page, `bar` in the panel, drawer and `page-title--bar`, the row's fill when a `ListRow` is hovered or active.
- **Accent.** `.num-circle--accent` sets numbers apart: the one that matters on a screen, or the outlined numbers of the one list a page is built around. It is `accent-text` on the page, with `accent-ink` digits when solid, and `accent-bright` on a `bar` surface and in a hovered or active `ListRow`, with the digits cut out as usual.
- **Size.** Like the `Ellipse`, it takes its text's size: `small` in a list row, a text utility (`text-2xl`) for a step marker on its own. Never under 0.875rem.
- **One or two digits.** It is a circle, not a pill: a three-digit number would crowd it. Past 99, use a plain `.num`.
- Use one style per list: all outlined or all solid. The solid one is not a "current" marker; the active row already has its fill and edge.

**Don't.** Put letters in it (that is an `Ellipse`), give it a color other than the text's or the accent, or make it a button.

## ActivityIndicators

Two small moving marks: the equalizer (`.eq`, three `accent` bars) says "this is live / playing now"; the spinner (`.spinner`, a 2px `currentColor` ring with one side open) says "loading".

**Markup.** `<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>` and `<span class="spinner" role="status" aria-label="Loading"></span>`.

- The equalizer marks the one active item in a list (put it in the row's end slot). It is decorative: pair it with text or `aria-current` for screen readers.
- The spinner is one of the few round marks in the system (`radius-round`); Layout in `DESIGN.md` lists them all.
- Both stop under Reduce Motion (the equalizer rests at 10px bars).
- The bars grow with `transform`, not `height`, so they cost the page almost nothing while they move.

## Image

A photo, artwork or screenshot as a plain rectangle on the grid: square corners, no frame, no shadow, an optional caption below. The rules are under "Images" in `DESIGN.md`.

**Markup.** `<img class="media" src="…" alt="…" width="1600" height="1200">`, or with a caption:

```html
<figure class="figure">
  <img class="media media--4x3" src="…" alt="…" width="1600" height="1200" loading="lazy">
  <figcaption>Caption or credit, sentence case.</figcaption>
</figure>
```

- `.media` fills its column and shows a `rule` box until the image loads.
- Add `media--1x1`, `media--4x3`, `media--3x2` or `media--16x9` to crop to a fixed shape. Images in one list share a ratio.
- Always set `width`/`height` (or a ratio class) so nothing jumps; `loading="lazy"` on all but the hero.
- In Astro, use `<Image>` from `astro:assets` with `class="media"`; it adds the size and responsive sources.
- Captions are `size-200` (16px) in `muted` (the `figcaption` style). Never put text on the image itself.
- **Don't** round it, outline it, tint it, or animate it on scroll.

## Gallery

Artwork, photos or work samples shown whole: each image keeps its own shape and is never cropped, with its alt text and an optional caption. Two layouts: masonry columns, or rows that share a height. A gallery is the one place images in one list may differ in shape; see Images in `DESIGN.md`.

**Markup.**

```html
<ul class="gallery">
  <li>
    <figure class="figure">
      <img class="media" src="…" alt="A white egret flies across a deep blue sky toward a crescent moon." width="1250" height="1250" loading="lazy">
      <figcaption>Egret and crescent</figcaption>
    </figure>
  </li>
</ul>
```

For rows, add `gallery--rows` and give each `<li>` its image's shape, width over height: `<li style="--gallery-ratio: 1.7857">`.

In Astro, `<Gallery items={items} />`, each a `GalleryItem` (`src`, `alt`, optional `caption`; the type is in `kit/astro/types.ts`). `src` is an imported image file, which Astro sizes and resizes, or a URL with its `width` and `height`. `variant="rows"` for rows. `sizes` overrides the images' `sizes` when the gallery is narrower than the page. In a post (`.post-body`) a gallery runs past the text to the page's width; `width="text"` (class `gallery--text`) keeps it to the text's measure, for two or three images that belong to one paragraph.

- **Masonry** (the default): one column on a phone, two from 640px, three from 1024px, `space-8` (2rem) between columns and `2.5rem` under each item. Items run down the first column, then the second, so a screen reader and the eye meet them in different orders. That is fine for images, which are read where they are; keep links and buttons out of a masonry gallery.
- **Rows** (`.gallery--rows`): each row's images share a height (10rem on phones, 14rem from 768px, before the row stretches to fill the width), so their bottom edges line up and a wide image takes more of the row. The last row keeps close to that height instead of stretching. Use it where the grid matters more than the images' size, or where items will link somewhere.
- **Alt text is required.** `GalleryItem` has no default for it: say in one sentence what the image shows. `alt=""` only if the caption already says everything the image does.
- **The caption is the image's context, not its description:** a title, a date, the medium, a credit. Don't repeat the alt text. It uses the `figure` caption style: `size-200` (16px), `muted`, under the image.
- **The kit reads nothing from the files.** Alt text and captions come from `items`, however the site gets them: written by hand, a data file, a content collection, or a tool that reads the files' embedded metadata (IPTC or XMP) at build time. Don't assume images carry that metadata.
- Every image is lazy-loaded with its size set, so the page doesn't jump; the `rule` box shows until each one loads.

**Don't.** Crop gallery images to one shape (that is an `Image` list with a ratio class), put text on them, add a hover zoom, or open them in a lightbox or carousel.

## VideoEmbed

A YouTube or Vimeo video in the provider's own player: a plain rectangle at a fixed shape, on `rule` until the player loads, with an optional caption below.

**Markup.**

```html
<figure class="figure embed">
  <div class="embed-frame" style="--embed-ratio: 1.7778">
    <iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0" title="What the video is" loading="lazy"
      allow="fullscreen; picture-in-picture; encrypted-media; clipboard-write" allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div>
  <figcaption>Title, date or credit.</figcaption>
</figure>
```

In Astro, `<VideoEmbed url="https://www.youtube.com/watch?v=…" title="…" />`. `url` is the address you'd share: `youtube.com/watch?v=…`, `youtu.be/…`, a Short or a live video, `vimeo.com/…` (with an unlisted video's hash, `vimeo.com/123/abc…`) or `player.vimeo.com/video/…`; any other address fails the build. Optional: `caption`, `ratio` (width over height, `16 / 9` by default; a Short is `9 / 16`), `start` in seconds (a `t=` in a YouTube address is read too), and `width="text"` (class `embed--text`) to keep it to the text's measure in a post.

- **The title is required.** It names the iframe for screen readers: say what the video is, and where it plays ("…, on YouTube").
- **Black, not the page, around the picture.** Vimeo's player is see-through by default, so `VideoEmbed` sets `transparent=0`: where a poster or film is another shape than the player, the space is black, as on YouTube. Give `ratio` the film's shape; if Vimeo's poster is another shape and shows black strips, give it the poster's instead.
- **Privacy first.** YouTube comes from `youtube-nocookie.com` and Vimeo with `dnt=1`, so neither sets a tracking cookie before the visitor presses play. `referrerpolicy` sends only the site's address, which YouTube needs to play.
- **It never plays by itself,** loops or starts muted in the background: no `autoplay`. The player loads lazily, as it nears the screen.
- In a post it fills the page's width on the text's left edge, like a gallery; `width="text"` keeps it to the measure. Either way the player fills its box: the box takes the width, and the height follows from `ratio`.

**Don't.** Autoplay, round the corners, add a frame or shadow, or put a video in as background or mood.

## Hero

The top of a page: the name in `display`, a `lead` line, and an optional captioned image whose shape picks the layout.

- **Split** (`.hero--split`): a square (1:1) or portrait image. Text and image sit 50/50 from 768px; the `display` title steps down (`clamp(3.5rem, 8vw, 8rem)`) to fit its half.
- **Wide** (`.hero--wide`): a landscape image (3:2, 16:9). Title and lead above; the image runs the full width of `.page`.
- Below 768px both stack: text first, then the image and caption. A split hero's image is 60% wide and centered, so a square image doesn't fill the screen.

**Markup.**

```html
<header class="hero hero--split">
  <div class="hero-text">
    <h1 class="display">Swiss<br>Minimal</h1>
    <p class="lead hero-lead">One short line.</p>
  </div>
  <figure class="figure hero-figure">
    <img class="media" src="…" alt="…" width="2000" height="2000" fetchpriority="high">
    <figcaption>Caption or credit.</figcaption>
  </figure>
</header>
```

- No image: drop the figure and the modifier class.
- **In Astro**, `kit/astro/Hero.astro` does this for you. Import the image so Astro knows its size, and the component picks `split` or `wide` from it and renders `<Image>` from `astro:assets` with responsive sizes:

  ```astro
  ---
  import Hero from '@agentic-design-kits/kernel-mono/astro/Hero.astro';
  import art from '../assets/art.jpg';
  ---
  <Hero lead="One short line." image={art} alt="What it shows" caption="Credit">
    <Fragment slot="title">Swiss<br />Minimal</Fragment>
  </Hero>
  ```

  Use `title="About"` instead of the slot for a one-line name, and `layout="split" | "wide"` to override the shape. A word too wide for a phone at the display size, like "Development", takes a soft hyphen where it may break (`Develop\u00ADment` in a JavaScript string, `&shy;` in HTML): it breaks there, with a hyphen, only when it has to. The default slot adds text under the lead and before the image, such as a second lead paragraph: `<p class="lead hero-lead">…</p>`. Keep it to one or two short paragraphs; longer text belongs on the page below.
- **Art that is not an image file** (an inline SVG, a drawn component) goes in the `art` slot, with `image` left off. It takes the image's place in the figure, over the `caption`: `<Hero title="About" lead="…" caption="Credit"><svg slot="art" …>…</svg></Hero>`. The layout is `split` unless `layout="wide"` says otherwise, as there is no file to read a shape from. `image` itself takes only an imported file, never a URL string or a component.
- The hero image loads eagerly with high priority; it is the one image on a page that is not lazy.

## PageTitle

A title banner in place of a hero, for pages that need a name but not an introduction (a list, a form, a settings page): one `h1` across the full width of `.page`.

**Markup.** `<header class="page-title"><h1 class="page-title-text">All work</h1></header>`. Add `page-title--bar` (`tone="bar"` in Astro) to set it on the slab: black with white text in light, gold with black text in dark, with no rule under it.

- Bold, tight, `clamp(3rem, 9vw, 7.5rem)`: smaller than `display`, still the biggest thing on the page. A long word wraps instead of pushing the page sideways.
- A title over 30 characters takes `page-title--long`, which sets it at a blog post title's size, `clamp(2.25rem, 5.5vw, 4.25rem)`, so it fills fewer lines. The Astro component counts the characters and adds the class itself; in plain HTML, add it by hand.
- Space like a hero's: `space-12` above, a little less below (more from 768px). No rule under it; the section below starts with its own 2px rule.
- The bar version spans the container, not the window, and keeps a margin above and below so it reads as a block on the page.
- One per page, and only on pages without a `Hero`.
- **In Astro,** `kit/astro/PageTitle.astro`: `<PageTitle title="All work" />`, or `tone="bar"` for the dark block. Put rich text in the default slot instead of `title`. `size="large"` or `size="long"` sets the size whatever the length.

**Do.** Keep it to a few words. **Don't.** Add a lead line or an image to it; that is a `Hero`.

## CTA

One thing to go and look at, inside a section: a thin rule, a small label, a title, a line or two of text and the primary button. A `CardGrid` of the next few things can follow it.

**Markup.**

```html
<div class="cta">
  <p class="label cta-label">Featured</p>
  <h3 class="cta-title">Field notes</h3>
  <p class="cta-text">A short essay on working with a single typeface.</p>
  <a class="btn" href="/work/field-notes/" aria-label="Read it: Field notes">Read it</a>
</div>
```

In Astro, `<Cta title="Field notes" text="A short essay…" href="/work/field-notes/" action="Read it" />`. `label` (default "Featured") and `action` (default "View") change the two short labels; `external` adds the ↗ when `href` is on another site; `level="h2"` when it isn't inside a section with its own `h2`.

- A 1px `rule` on top, not the 2px `ink` of a section: it belongs to the section it sits in.
- The title is 1.5rem, 2rem from 768px, bold. It isn't a link: the button is.
- The primary button is the page's one main action. Its name adds the title, so it says where it goes.

**Don't.** Put two on a page, or use one in place of a `PostFeature` at the top of a blog's index. A title with an image and a hero's space is a `PostFeature`.

## CardGrid

A few linked things side by side, each with a number, a title, a short teaser, up to three tags and an outlined button. Stacked on phones; three cards sit three across from 1024px, four cards two across from 768px.

**Markup.**

```html
<ul class="card-grid">
  <li class="card">
    <span class="label num muted">01</span>
    <h3 class="card-title">Why one typeface is enough</h3>
    <p class="card-summary">A site set in a single monospace font, at three weights, has fewer decisions to get wrong and a clearer voice. Here is what the constraint buys.</p>
    <ul class="card-tags">
      <li class="label muted">Type</li>
    </ul>
    <a class="btn-outline btn-outline--tertiary" href="/blog/why-one-typeface-is-enough/" aria-label="Read this: Why one typeface is enough">Read this</a>
  </li>
</ul>
```

In Astro, `<CardGrid cards={cards} />`, each a `Card` (`title`, `href`, `summary`, optional `tags`, `action` and `external`, which ends the button with ↗ for a card that goes to another site; the type is in `kit/astro/types.ts`). `columns={2}` (`.card-grid--2`) makes two across from 768px: use it for two or four cards. `start={2}` starts the numbers at 2, for cards that carry on from something numbered before them. `level="h2"` under a `PageTitle`.

- No box. Each card opens with a 2px `ink` rule, the same as a section, with the number in a 3rem column beside the text.
- The title is 1.5rem and bold. It isn't a link: the button is the card's one link, so each card is one tab stop and every word in it can be selected.
- The button is a `TertiaryButton` on a link, "Read this" unless `action` says otherwise. Its `aria-label` adds the title ("Read this: Why one typeface is enough"), so each one says where it goes.
- The summary is body text in `ink`, like any paragraph. Write it as a teaser of two or three lines, so the cards stay close in height.
- Two, three or four cards, so a row never ends with a gap. Leave out `columns` for three, which stack until 1024px: three in two columns would leave one alone.

**Don't.** Add a border, a tint or a shadow, or make the whole card a link. A long list of things to choose is a `ListRow`, and dated posts are a `PostList`.

## PostList

A blog's index, newest first: each post's date beside its linked title, with a summary and a quiet meta line under it.

**Markup.**

```html
<ol class="post-list">
  <li>
    <time datetime="2026-10-20">Oct 20, 2026</time>
    <div>
      <h2 class="post-list-title"><a href="/blog/why-one-typeface-is-enough/">Why one typeface is enough<span aria-hidden="true">&nbsp;→</span></a></h2>
      <p class="post-list-summary">A site set in a single monospace font…</p>
      <p class="post-list-meta">Type · 2 min read</p>
    </div>
  </li>
</ol>
```

In Astro, `<PostList posts={posts} />`, each a `Post` (`title`, `href`, `date`, optional `summary` and `meta`; the type is in `kit/astro/types.ts`). `level="h3"` when the list sits under a section's `h2`.

- A 2px `ink` rule on top, 1px `rule` between posts, like the dated list.
- Date over the post on phones; a 10rem date column beside it from 640px. The date is 16px, 500, `muted`, tabular: the title is what stands out, not the date.
- The title is 1.5rem, 2rem from 768px, bold; it underlines (2px) on hover. Only the title is a link, with the font's arrow after it, as on a card.
- **Format dates in UTC**, as for the dated list.
- Meta is a short line: topics and reading time, joined with " · ".

**Don't.** Add thumbnails beside every post or an accent on the dates. A list of things to choose and keep current is a `ListRow`, not this.

## PostCard

One post pointed to from inside another: a "related post" or "read next" between paragraphs.

**Markup.**

```html
<div class="post-card post-card--image">
  <div>
    <p class="post-card-label label muted">Related post</p>
    <p class="post-card-title"><a href="/blog/yellow-on-black-never-on-white/">Yellow on black, never on white<span aria-hidden="true">&nbsp;→</span></a></p>
    <p class="post-card-summary">The kit offers two accents, one warm and one cool…</p>
    <p class="post-card-meta"><time datetime="2026-09-02">Sep 2, 2026</time> · Color · 1 min read</p>
  </div>
  <img class="media media--1x1" src="…" alt="" width="320" height="320" loading="lazy">
</div>
```

In Astro, `<PostCard post={post} />`, with a `Post` as `PostList` takes it. Optional: `image`, the post's cover (an imported image), and `label`, "Related post" by default ("Read next", "See also"; two words at most).

The kit reads no collection, so a site gives the card its post. The usual way is a small component of its own that takes the post's file name, looks it up and fails the build if there is none, so a post can write `<RelatedPost slug="two-pigments" />` and the card always shows the post's current title, summary and cover:

```astro
---
import { getEntry } from 'astro:content';
import PostCard from '@agentic-design-kits/kernel-mono/astro/PostCard.astro';
const { slug, label } = Astro.props;
const entry = await getEntry('blog', slug);
if (!entry) throw new Error(`RelatedPost: no post named "${slug}"`);
const { title, date, summary, tags, cover } = entry.data;
---
<PostCard post={{ title, date, summary, href: `/blog/${entry.id}/`, meta: tags.join(' · ') }} image={cover} label={label} />
```

- A 2px `ink` rule on top, then the label, the title at `size-500` in bold, the summary as body text and a 14px `muted` line with the date (in UTC) and the meta.
- The title is the card's one link, plain at rest, with the font's arrow after it; it underlines (2px) on hover. The cover isn't a link and has `alt=""`, since the title says where the card goes.
- The cover is an 8rem square beside the text from 640px, under it on phones. A post with no cover gets a card with no image.
- In a post it keeps to the measure, with 2.5rem above and below. It's a block of the post, not a heading, so it leaves the post's outline alone.

**Don't.** Make the whole card a link, add a box or a tint, or line up more than two or three in a row: a longer list of posts is a `PostList`.

## PostFeature

One post at the top of a blog's index, in one of two layouts. **Split**, like a split `Hero`: the text and a square image 50/50 from 768px, text first on phones. **Wide**: the text across the full width, then the image under it at 16:9. The `PostList` of the other posts follows it.

**Markup.**

```html
<article class="post-feature">
  <div>
    <p class="post-feature-label">Featured</p>
    <h2 class="post-feature-title">Why one typeface is enough</h2>
    <p class="lead post-feature-summary">A site set in a single monospace font…</p>
    <p class="post-feature-meta"><time datetime="2026-10-20">Oct 20, 2026</time> · Type · 2 min read</p>
    <a class="btn" href="/blog/why-one-typeface-is-enough/" aria-label="Read post: Why one typeface is enough">Read post</a>
  </div>
  <img class="media media--1x1" src="…" alt="…" width="2000" height="2000" fetchpriority="high">
</article>
```

In Astro, `<PostFeature post={post} image={art} alt="What it shows" />`, with the same `Post` as `PostList` and an imported image. The image's shape picks the layout: wide for a landscape image, split for a square or portrait one. `layout="wide"` or `layout="split"` overrides it. `label` (default "Featured") and `action` (default "Read post") change the two short labels; `level="h1"` when nothing else on the page is the `h1`.

- It takes a hero's place and space: `space-12` above, more from 768px. A page with a `PostFeature` has no `Hero` or `PageTitle`; give it an `h1` (visually hidden is fine) naming the page.
- The label is small, bold and `accent-text`; the title is bold and tight at `clamp(2.5rem, 5.5vw, 5rem)`. The title isn't a link: the button is the one link to the post.
- The primary button is the page's one main action. Its name adds the post's title, so it says where it goes.
- Split crops the image square (`.media--1x1`); wide crops it 16:9 (`.media--16x9`) and adds `post-feature--wide` to the article, which also gives the summary a longer measure. Either way it loads eagerly, like a hero's. Give wide a landscape original and split a square or portrait one, so the crop takes little.
- Only one per page. Don't repeat the featured post in the list below it.

**In Kernel Mono** the feature sits on the slab, like the home page's `SlabHero`: across the page on a phone, black in light and gold in dark, with the label and the button in the slab mark's colors and the meta in `slab-ink`. Its media is a `Terminal` showing the post's first paragraph, so a post needs no cover to be featured: `<PostFeature post={post}><Terminal slot="media" title="slug.md" command="head slug.md"><p>…</p></Terminal></PostFeature>`. An image still works.

**Other media.** `image` and `alt` are optional. To show something other than a raster image, such as an SVG that follows the theme, leave them out and fill the `media` slot: `<PostFeature post={post}><svg slot="media" …></svg></PostFeature>`. Keep it square, or 16:9 with `layout="wide"`, and give it its own text alternative if it says anything.

## Pager

Numbered pages of a long list, such as a blog's index: the step back, the page numbers and the step on, under a 2px rule.

**Markup.**

```html
<nav class="pager" aria-label="Blog pages">
  <span></span>
  <ol class="pager-pages">
    <li><a href="/blog/" aria-current="page" aria-label="Page 1 of 2">1</a></li>
    <li><a href="/blog/page/2/" aria-label="Page 2 of 2">2</a></li>
  </ol>
  <a class="pager-step pager-next" href="/blog/page/2/" rel="next">Older<span aria-hidden="true"> →</span></a>
</nav>
```

On the first page an empty `<span>` holds the back step's place; on the last, leave the next step out.

In Astro, `<Pager current={2} total={4} url={(n) => (n === 1 ? '/blog/' : `/blog/page/${n}/`)} label="Blog pages" prev="Newer" next="Older" />`. It draws nothing when `total` is 1. With many pages it shows the first, the last and the two beside the current one, with an ellipsis for each gap: 1 … 4 5 6 … 12.

- The numbers are outlined squares, 2.75rem at least, like filter buttons: filled `ink` on hover and for the page you are on (`aria-current="page"`). Tabular numerals.
- The steps are small labels (14px, 600) with the font's arrows, hidden from screen readers, and turn `accent-text` on hover. One word each: Previous and Next by default; Newer and Older on a list that runs newest first.
- From 640px, one row: the back step, the numbers in the middle, the next step on the right. On phones the steps share the first line and the numbers wrap under them.
- Each number is named "Page 2 of 4", and the `nav` names what is paged ("Blog pages").
- **To turn the pages in place,** wrap the list and its pager in `<div data-paged>` and load `kit/pager.js` (in Astro, `Pager` loads it):

  ```html
  <div data-paged>
    <ol class="post-list">…</ol>
    <nav class="pager" aria-label="Blog pages">…</nav>
  </div>
  ```

  A click then swaps in the next page's list instead of loading the whole page. The page glides up to the top of the list (jumps, with Reduce Motion), keyboard focus moves there and a screen reader hears "Page 2 of 4". The address, the title, the `h1` and the Back button follow. The links stay real links to real pages, so each page still has its own URL and works without JavaScript. Only what is in the wrapper changes: put what opens the list before it, and anything counted by page inside it. One wrapper on a page. A script of your own that sets something up inside the list does it again on `pager:change`, an event on `document`.
- **Keep what opens the list on every page.** A `PostFeature` or a `PageTitle` stays at the top of page 2 and on; only the rows change. Say which page it is in the page's title ("Blog · Page 2").

**Don't.** Use it for fewer than two pages, renumber the rows from 1 on each page, or swap it for "Load more" or endless scrolling.

## PostHeader

The top of a blog post, in place of a `Hero` or `PageTitle`: a small label back to the index, the title, an optional lead, and a byline.

**Markup.**

```html
<header class="post-header">
  <a class="post-header-label" href="/blog/">Blog</a>
  <h1 class="post-header-title">Why one typeface is enough</h1>
  <p class="lead post-header-lead">A site set in a single monospace font…</p>
  <dl class="post-meta">
    <div><dt>Published</dt><dd><time datetime="2026-10-20">October 20, 2026</time></dd></div>
    <div><dt>By</dt><dd>Danny Englander</dd></div>
  </dl>
</header>
```

In Astro, `<PostHeader title="…" lead="…" back={{ label: 'Blog', href: '/blog/' }} date="2026-10-20" author="…" minutes={4} tags={['Type']} />`. It writes Published, By, Reading and Topics, leaving out any you don't pass.

- The label is the `label` style in `ink`, `accent-text` and underlined on hover. One or two words.
- The title is bold and tight at `clamp(2.5rem, 6vw, 5rem)`, between `page-title` and `h2`, since post titles run longer. It stops at 18em wide, so a long title breaks into lines of a few words, and it wraps a long word.
- The byline is a row of small `muted` labels over their values, under a 2px `ink` rule; it wraps on phones.
- A cover image, if any, goes after the header: full width, 16:9 (`.media .media--16x9`), never behind the title.

## PostBody

Long-form text from Markdown: `.post-body` styles the plain elements inside it, so the Markdown needs no classes.

**Markup.** `<div class="post-body"><Content /></div>`, after the `PostHeader`.

- Every block keeps to a 42rem measure, flush left: the `--post-measure` variable on `.post-body` (`[--post-measure:36rem]` changes it). Paragraphs and blocks are 1.25rem apart.
- **Blocks from components:** a `Gallery`, a `VideoEmbed`, a `PostCard` for another post, a `PostWide` around anything else. Each gets 2.5rem above and below.
- **Wide blocks.** A `.post-wide`, a `Gallery` or a `VideoEmbed` keeps the text's left edge and runs on to the width of the page, with 2.5rem above and below. Text stays at the measure around it, so the page keeps one left edge from top to bottom. Nothing in a post is centered on its own. See PostWide.
- **Components in a post** come from MDX: with `@astrojs/mdx` in the site's `integrations` and `**/*.{md,mdx}` in the collection's loader, a `.mdx` post imports a component and uses it between paragraphs. Plain `.md` posts keep working beside them. The prose styles for lists and figures are written with `:where()`, so a component inside a post keeps its own spacing.
- `h2` is bold at 1.75rem, 2.25rem from 768px, with `space-12` above it and no rule: inside one article, space and size mark a new part, and the 2px rule is kept for the page's own sections; `h3` is the plain h3 style (`size-600`, `size-700` from 768px) and `h4` the h4 style. Don't skip from the post's `h1` to an `h3`.
- Links are underlined, and on hover turn `accent-text` with a 2px underline, like `.link`.
- Lists have square markers (`ul`) or tabular numbers (`ol`), in `muted`.
- A quote is large and bold beside a 6px `accent` edge, the same edge as the active row. Keep quotes short; one or two per post.
- `hr` is a 2px `ink` rule. Images fill the measure, square, on `rule` until they load. A table has small headings over a 2px rule and 1px rules between rows.
- Code uses the kit's own `pre` and `code` styles.
- Markdown footnotes (`[^1]`) are numbered in `accent-text`, with no underline until hover; the notes sit at the end in 16px `muted` text under a 2px `ink` rule, each ending in an underlined `accent-text` arrow back to its number. A note about one word goes straight after it, mid-sentence and before any punctuation (`Overused Grotesk[^1], at two weights`); a note about a whole sentence goes after its full stop.

**Don't.** Set a whole paragraph in a quote to make it stand out, add colored callout boxes, or run text itself wide.

## PostWide

A block in a post that runs past the text: it keeps the text's left edge and goes on to the width of the page. For a wide figure, a table with many columns, a `CardGrid`.

**Markup.** `<div class="post-wide">…</div>`, straight inside `.post-body`. In Astro or MDX, `<PostWide>…</PostWide>`.

```mdx
import PostWide from '@agentic-design-kits/kernel-mono/astro/PostWide.astro';

<PostWide>
  <figure class="figure">
    <Image class="media media--16x9" src={photo} alt="…" sizes="(min-width: 88rem) 88rem, 100vw" />
    <figcaption>Caption or credit.</figcaption>
  </figure>
</PostWide>
```

- A `Gallery` or a `VideoEmbed` needs no wrapper: each is wide in a post by itself, and `width="text"` keeps it narrow.
- Give an image inside it `sizes` for the page's width, as above, so it isn't served at the text's.
- It is wide only as a direct child of `.post-body`. Elsewhere it is a plain block.

**Don't.** Put running text in it, or center it.

## PostNav

The previous and next posts, at the end of a post.

**Markup.**

```html
<nav class="post-nav" aria-label="More posts">
  <a href="/blog/older-post/" rel="prev"><span class="post-nav-label"><span aria-hidden="true">← </span>Previous</span><span class="post-nav-title">Older post</span></a>
  <a class="post-nav-next" href="/blog/newer-post/" rel="next"><span class="post-nav-label">Next<span aria-hidden="true"> →</span></span><span class="post-nav-title">Newer post</span></a>
</nav>
```

In Astro, `<PostNav prev={{ title, href }} next={{ title, href }} />` (`PostLink` in `kit/astro/types.ts`). Previous is the older post, Next the newer one; leave either off at the ends, and it draws nothing when both are off.

- A 2px `ink` rule, then a small `muted` label over each post's title, which underlines on hover.
- Stacked on phones with a 1px `rule` between; two columns from 640px, Next always on the right.
- The arrows are the font's own glyphs, hidden from screen readers.

## Slab

A block of solid color: the slab. Black in light, gold in dark (`#cfac00`, deeper than the yellow type). It carries the home page's title (`SlabHero`), a page title on a block (`PageTitle` with `tone="bar"`) and the open menu, with the top bar over it.

**Markup.** `<div class="slab">…</div>`. Inside, one word may sit on `.slab-mark`: the slab's colors reversed, yellow with black text in light and black with yellow text in dark.

- Text on it is `slab-ink`; the focus ring on it takes `slab-ink` too, so it shows on either color.
- The open menu takes the slab's colors by setting the bar tokens on `.panel` and on the top bar while `html[data-menu="open"]`: everything inside follows, labels, rules and the current page's underline included.

**Don't.** Put yellow text straight on white anywhere, or use more than one `.slab-mark` on a slab.

## SlabHero

The home page's hero: the slab across the page, past the gutters on a phone, with the title in two lines, the second on a `.slab-mark`.

```astro
---
import SlabHero from '@agentic-design-kits/kernel-mono/astro/SlabHero.astro';
---
<SlabHero label="Design kit 03" title="Kernel" mark="Mono" lead="A design kit your AI agent can implement." />
```

- `title` is the first line, in `display`; `mark` the second, one short word reads best. `label` is a small line above (the site's or the kit's name, but not the same words as the top bar's), `lead` a line below. The default slot adds anything under the lead.
- The title is the page's `h1`. One per site, on the home page; other pages take a `Hero` or a `PageTitle`.
- **Drawn art** goes in the `art` slot: `<SlabHero …><svg slot="art" class="slab-hero-art" viewBox="…" aria-hidden="true">…</svg></SlabHero>`. It runs under the text, up to 36rem across, and from 1200px sits beside it, taking the width the title and lead leave. Draw it wide, about 2.5:1, so it keeps its size in both places. `.slab-hero-art` strokes its paths in the slab mark's color, finer in light than in dark. It is decoration: `aria-hidden`, since the `h1` names the site. For art drawn for each place, put every drawing in the slot and mark it: `slab-hero-art--beside` shows only from 1200px; below that, `slab-hero-art--under` shows under the text, at most 24rem across, or a pair frames the lead, `slab-hero-art--above-lead` and `slab-hero-art--below-lead`, with the lead moved between them (still the one element, so it is read once). Set `--art-tuck` on `.slab-hero` to how far the pair reaches toward the lead, as a share of its width, and the lead tucks in by that much. The demo's is a pair of curly braces in engraved guilloché line work (`demo/src/components/brace.ts`): stood up as `{ }` beside the text, and one above and one below the lead under it.

## Tiles

A grid of links, each a large line icon over its name and a short value: the home page's way into the site.

```astro
---
import Tiles from '@agentic-design-kits/kernel-mono/astro/Tiles.astro';
---
<Tiles label="Sections" tiles={[{ label: 'Blog', href: '/blog/', icon: 'note', count: '12' }]} />
```

- Two across on a phone, three from 768px, ruled like a table with a 2px `ink` rule under the last row.
- The icon (a `Mark` name) is in `accent-text` and decorative; the name says where the link goes. `count` is optional: a number, a key, a word.
- A tile fills with the slab on hover, its icon and value turning `slab-ink`.
- It is a `nav`; give it a `label` when a page has more than one.

**Don't.** Leave a tile without a name, or use tiles for more than a dozen links: that is a list.

## Mark

The kit's line icons, one component: a 24px grid, a 1.75 stroke, round ends, in `currentColor`.

```astro
---
import Mark from '@agentic-design-kits/kernel-mono/astro/Mark.astro';
---
<a href="/notes/"><Mark name="note" size="sm" /> Notes</a>
```

- `name` is one of the keys of `marks` in `Mark.astro`; `size="sm"` draws it at 18px, the default is 24px.
- Always `aria-hidden`: an icon is beside a word that says it, or inside a control with a verb-first `aria-label`.
- A new icon is drawn in the same pen and added to `marks`.

## SiteMark

The small mark before the site's name in the top bar: a `>_` prompt (`Mark name="prompt"`) on a square of the slab's colors, `.site-mark`. While the menu is open it reverses, so it shows on the slab. It goes in `BaseLayout`'s `mark` slot and is `aria-hidden`: the link's name is the site's name. Below 375px it is hidden, so the name and the buttons fit on one row.

## Terminal

A small terminal window in the slab mark's colors (yellow with black text in light, black with yellow text in dark): a title bar, a prompt line with a command, the output, and a prompt with a block cursor. The featured post's media; it reads on the slab and on the page.

```astro
---
import Terminal from '@agentic-design-kits/kernel-mono/astro/Terminal.astro';
---
<Terminal title="one-cell.md" command="head one-cell.md">
  <p>Most kits pair a text face with a monospace font for code.</p>
</Terminal>
```

- `command` is the prompt line, without the `$`; `title` (optional) is a file name or a path in the title bar. The slot is the output: a paragraph or two of real text, read by screen readers. The title bar, the prompt lines and the cursor are `aria-hidden`.
- The cursor blinks three times, then holds still; with reduced motion it never blinks.
- Text in it is `size-100`, the floor.

**Don't.** Use it for code a reader should copy: that is a `pre` block. Or put more than a few lines in it.
