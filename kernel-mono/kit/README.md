[![Kernel Mono, in wide black type on a yellow slab](https://raw.githubusercontent.com/danny-englander/agentic-design-kits/main/kernel-mono/demo/public/share-dark.png)](https://kernelmono.agenticdesignkits.com)

[kernelmono.agenticdesignkits.com](https://kernelmono.agenticdesignkits.com)

# Kernel Mono Design Kit

A design kit your AI agent can implement, in plain CSS for any web stack. It takes the Swiss modular grid and sets it in Martian Mono, an open-source (OFL) monospace font, for a geeky look. Black, white and yellow lead the way, with slabs of color and line icons. Nothing is set in all caps, so it's easier to read.

The kit is stylesheets and a few small vanilla scripts, for any site that serves HTML. Astro components and a Tailwind v4 entry point come with it, as optional extras.

It is not a library of components to copy and paste. It is a set of rules, and an agent that follows them: what each color is for, which weights to use, where a rule goes, and when not to add anything at all. Prompt what you want to implement, and a coding agent picks the components, writes the code and checks it against the rules. See [Agentic Driven Development](https://kernelmono.agenticdesignkits.com/agentic-driven-development/) on the demo site.

Kernel Mono is one of the [Agentic Design Kits](https://github.com/danny-englander/agentic-design-kits). It is built on [Swiss Minimal](https://www.npmjs.com/package/@agentic-design-kits/swiss-minimal), which is installed with it.

## Install

```bash
npm install @agentic-design-kits/kernel-mono
```

**Any stack.** Link Swiss Minimal's stylesheet, then this kit's fonts and its own stylesheet, in that order, and load the scripts the page uses (they are Swiss Minimal's, installed with this package). Each stylesheet finds its fonts in the `fonts/` beside its `kit/`:

```html
<link rel="stylesheet" href="/node_modules/@agentic-design-kits/swiss-minimal/kit/theme.css">
<link rel="stylesheet" href="/node_modules/@agentic-design-kits/kernel-mono/kit/fonts.css">
<link rel="stylesheet" href="/node_modules/@agentic-design-kits/kernel-mono/kit/kernel-mono.css">
<script type="module" src="/node_modules/@agentic-design-kits/swiss-minimal/kit/panel.js"></script>
```

Serve those paths however the site serves files, or copy each package's `kit/` and `fonts/` side by side into the site. The markup for each component is in `COMPONENTS.md`, and `kit/example.html` is a whole page built this way. `USING.md` has the steps, the no-flash theme script among them.

**Tailwind v4.** One import, at the top of the site's global stylesheet, loads Tailwind, Swiss Minimal and the Kernel Mono look:

```css
@import "@agentic-design-kits/kernel-mono/tailwind.css";
```

**Astro.** Components, types and scripts are imported by name, all from this package. The components are Astro-only:

```astro
---
import BaseLayout from '@agentic-design-kits/kernel-mono/astro/BaseLayout.astro';
import Hero from '@agentic-design-kits/kernel-mono/astro/Hero.astro';
import type { MenuItem } from '@agentic-design-kits/kernel-mono/types';
---
```

To update, run `npm update`. Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026, and `2026.1113.1` a second that day.

## In the package

- `USING.md`: the steps for starting a new site with the kit, and for restyling an existing one. Agents start here.
- `llms.txt`: an index of the files below for AI agents, with one line on what each is for.
- `DESIGN.md`: the rules (color, type, layout, images, motion, accessibility, the Tailwind setup) and a "Do not" list. Read it first.
- `COMPONENTS.md`: the markup, behavior and do's and don'ts for each component.
- `tokens.json`: every token value, for light and dark modes.
- `kit/`: what makes this Kernel Mono: `tailwind.css`, `kernel-mono.css`, `fonts.css` and the components written here (`BaseLayout`, `Mark`, `SlabHero`, `Terminal`, `Tiles`). `kit/shared/` passes on Swiss Minimal's components and scripts.
- `check/`: the design check, `npx kernel-mono-check`. It reads a site's source against this kit's rules and lists each break with its file and line, so an agent can fix them and run it again.
- `fonts/`: Martian Mono, one variable file for text and code alike.

Recipes for accessibility tests (Playwright and axe) and a manual checklist are in Swiss Minimal's `TOOLING.md`, at `node_modules/@agentic-design-kits/swiss-minimal/TOOLING.md`.

## For AI agents

Read `USING.md` in this package (`node_modules/@agentic-design-kits/kernel-mono/USING.md`): it covers starting a new site with the kit and restyling an existing one, step by step, and names the other files to read. The same file is [on GitHub](https://github.com/danny-englander/agentic-design-kits/blob/main/kernel-mono/USING.md), for reading before the kit is installed. The demo site's [Agentic Driven Development](https://kernelmono.agenticdesignkits.com/agentic-driven-development/) page has prompts to start from.

The kit is also an agent skill, so an agent picks it up when a task calls for it, with no pointer to the docs in the prompt:

```bash
npx skills add danny-englander/agentic-design-kits --skill kernel-mono
```

The skill holds no rules of its own. It sends the agent to the files in this package, so it never falls behind the version that is installed.

## License

MIT. The fonts keep their own license, SIL OFL 1.1; each license file is beside its font in `fonts/`.
