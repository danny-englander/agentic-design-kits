[![The demo's home page in dark mode: "Swiss Minimal" in large bold type beside an abstract composition of black, grey and red shapes](https://raw.githubusercontent.com/danny-englander/agentic-design-kits/main/docs/home-dark.webp)](https://www.swissminimal.ch)

[swissminimal.ch](https://www.swissminimal.ch)

# Swiss Minimal Design Kit

A design kit your AI agent can implement, in plain CSS for any web stack. It's Swiss and Bauhaus design at its plainest: bold type, flat color, thick lines and one typeface, Overused Grotesk.

The kit is a stylesheet and a few small vanilla scripts, for any site that serves HTML. Astro components and a Tailwind v4 entry point come with it, as optional extras.

It is not a library of components to copy and paste. It is a set of rules, and an agent that follows them: what each color is for, which weights to use, where a rule goes, and when not to add anything at all. Prompt what you want to implement, and a coding agent picks the components, writes the code and checks it against the rules. See [Agentic Driven Development](https://www.swissminimal.ch/agentic-driven-development/) on the demo site.

Swiss Minimal is one of the [Agentic Design Kits](https://github.com/danny-englander/agentic-design-kits). [Verdigris](https://www.npmjs.com/package/@agentic-design-kits/verdigris) is built on it.

## Install

```bash
npm install @agentic-design-kits/swiss-minimal
```

**Any stack.** Link the stylesheet, and load the scripts the page uses. The fonts are in the package's `fonts/`, beside `kit/`, and `theme.css` finds them there:

```html
<link rel="stylesheet" href="/node_modules/@agentic-design-kits/swiss-minimal/kit/theme.css">
<script type="module" src="/node_modules/@agentic-design-kits/swiss-minimal/kit/panel.js"></script>
```

Serve those paths however the site serves files (a bundler can import `@agentic-design-kits/swiss-minimal/theme.css`), or copy `kit/` and `fonts/` side by side into the site. The markup for each component is in `COMPONENTS.md`, and `kit/example.html` is a whole page built this way. `USING.md` has the steps, the no-flash theme script among them.

**Tailwind v4.** One import, at the top of the site's global stylesheet, loads Tailwind and the kit:

```css
@import "@agentic-design-kits/swiss-minimal/tailwind.css";
```

**Astro.** Components, types and scripts are imported by name. The components are Astro-only:

```astro
---
import BaseLayout from '@agentic-design-kits/swiss-minimal/astro/BaseLayout.astro';
import Hero from '@agentic-design-kits/swiss-minimal/astro/Hero.astro';
import type { MenuItem } from '@agentic-design-kits/swiss-minimal/types';
---
```

To update, run `npm update`. Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026, and `2026.1113.1` a second that day.

Each site picks one accent: vermilion (the default, a red leaning toward orange) or azure (a blue leaning toward green), with `<BaseLayout accent="azure">` or `<html data-accent="azure">`.

## In the package

- `USING.md`: the steps for starting a new site with the kit, and for restyling an existing one. Agents start here.
- `llms.txt`: an index of the files below for AI agents, with one line on what each is for.
- `DESIGN.md`: the rules (color, type, layout, images, motion, accessibility, the Tailwind setup) and a "Do not" list. Read it first.
- `COMPONENTS.md`: the markup, behavior and do's and don'ts for each component.
- `TOOLING.md`: recipes for accessibility tests (Playwright and axe), and a manual checklist.
- `tokens.json`: every token value, for both accents in light and dark modes.
- `kit/`: `tailwind.css`, `theme.css`, a few small plain scripts and the Astro components.
- `check/`: the design check, `npx swiss-minimal-check`. It reads a site's source against the rules and lists each break with its file and line, so an agent can fix them and run it again.
- `fonts/`: Overused Grotesk, and Source Code Pro for code.

## For AI agents

Read `USING.md` in this package (`node_modules/@agentic-design-kits/swiss-minimal/USING.md`): it covers starting a new site with the kit and restyling an existing one, step by step, and names the other files to read. The same file is [on GitHub](https://github.com/danny-englander/agentic-design-kits/blob/main/USING.md), for reading before the kit is installed. The demo site's [Agentic Driven Development](https://www.swissminimal.ch/agentic-driven-development/) page has prompts to start from.

The kit is also an agent skill, so an agent picks it up when a task calls for it, with no pointer to the docs in the prompt:

```bash
npx skills add danny-englander/agentic-design-kits --skill swiss-minimal
```

The skill holds no rules of its own. It sends the agent to the files in this package, so it never falls behind the version that is installed.

## License

MIT. The fonts keep their own license, SIL OFL 1.1; each license file is beside its font in `fonts/`.
