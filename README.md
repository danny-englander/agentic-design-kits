# Agentic Design Kits

<p align="center">
  <a href="https://www.agenticdesignkits.com"><img src=".github/readme/infinity.svg" width="560" alt="An infinity sign drawn as guilloché line work, the mark of Agentic Design Kits"></a>
  <br>
  <a href="https://www.agenticdesignkits.com">www.agenticdesignkits.com</a>
</p>

[![CI](https://github.com/danny-englander/agentic-design-kits/actions/workflows/ci.yml/badge.svg)](https://github.com/danny-englander/agentic-design-kits/actions/workflows/ci.yml)
[![Node 24+](https://img.shields.io/badge/node-24%2B-blue)](https://nodejs.org/)
[![Astro 7](https://img.shields.io/badge/astro-7-blue)](https://astro.build/)
[![Tailwind v4](https://img.shields.io/badge/tailwind-v4-blue)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/github/license/danny-englander/agentic-design-kits)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/danny-englander/agentic-design-kits)](https://github.com/danny-englander/agentic-design-kits/commits/main)

Design kits your AI agent can implement for any web stack.

**Agentic Driven Development:** a set of rules an agent follows combined with your prompts to create beautiful bespoke UIs and websites.

Each kit is a stylesheet and a few small vanilla scripts, so it works in any site that serves HTML. Astro components and a Tailwind v4 entry point come with it, as optional extras for sites built that way. There are no React or Vue components yet.

A kit here is not a library of components to copy and paste. It is the rules: what each color is for, which weights to use, where a rule goes, and when not to add anything at all. Prompt what you want in plain words, the way you would to a designer. Your coding agent picks the components, writes the code, and runs the kit's design check to read the result against the rules.

## The kits

| Kit | Demo | The look | Source |
| --- | --- | --- | --- |
| **Swiss Minimal** | [swissminimal.ch](https://www.swissminimal.ch) | Swiss / Bauhaus: type-led, flat color, thick rules, one typeface (Overused Grotesk). One accent for each site, vermilion or azure. | the repository's root |
| **Verdigris** | [verdigris.ch](https://www.verdigris.ch) | Swiss Minimal's strict grid, set in Cormorant, in copper green and copper, with engraved line work. No capitals anywhere. | [`verdigris/`](verdigris) |
| **Kernel Mono** | [kernelmono.agenticdesignkits.com](https://kernelmono.agenticdesignkits.com) | Swiss Minimal's strict grid, set in one monospace (Martian Mono), in black, white and one yellow, with slabs of color and line icons. No capitals anywhere. | [`kernel-mono/`](kernel-mono) |

Swiss Minimal is the base. Verdigris and Kernel Mono are built on it: each uses Swiss Minimal's stylesheet, scripts and components as they are, and adds its own tokens, typeface and ornament on top. A fix to a shared component is made once, in Swiss Minimal, and every kit has it.

Each demo site has an Agentic Driven Development page with prompts to start from: [swissminimal.ch/agentic-driven-development](https://www.swissminimal.ch/agentic-driven-development/), [verdigris.ch/agentic-driven-development](https://www.verdigris.ch/agentic-driven-development/) and [kernelmono.agenticdesignkits.com/agentic-driven-development](https://kernelmono.agenticdesignkits.com/agentic-driven-development/).

## What a kit is made of

Each kit has the same parts, written so that an agent can read them and a person can check the result.

- **`DESIGN.md`:** the rules (color, type, layout, images, motion, accessibility, the Tailwind setup) and a "Do not" list.
- **`COMPONENTS.md`:** the markup, behavior and do's and don'ts for each component.
- **`USING.md`:** notes for AI agents on starting a new site with the kit and restyling an existing one. It comes with the npm package.
- **`skills/`:** each kit as an agent skill (`skills/swiss-minimal/`, `skills/verdigris/`, `skills/kernel-mono/`), installed with `npx skills add danny-englander/agentic-design-kits --skill <name>`. A skill only points an agent at the docs in the installed package.
- **`llms.txt`:** the index of the npm package's files for AI agents. Packing fails if it names a file the package lacks. (Each demo site serves its own `llms.txt`, from `demo/public/`.)
- **`AGENTS.md`** (also `CLAUDE.md`): notes for AI agents on working on the kit itself.
- **`tokens.json`:** every token value, light and dark, with a note on what each is for. `npm run tokens` writes `kit/theme.css`'s token block from it.
- **`kit/`:** the CSS (plain, with a Tailwind v4 entry point), a few small plain scripts and the Astro components.
- **`fonts/`:** the kit's typeface.
- **`demo/`:** a small Astro site that uses every component, and the tests that scan it.

## In this repository

The repository is one npm workspace. Each demo installs its kit as a package through that workspace, so it always runs the files in `kit/` and `fonts/` beside it.

**Swiss Minimal**, at the root:

- [`DESIGN.md`](DESIGN.md), [`COMPONENTS.md`](COMPONENTS.md), [`USING.md`](USING.md), [`AGENTS.md`](AGENTS.md) and [`tokens.json`](tokens.json).
- [`kit/`](kit): [`README.md`](kit/README.md) (the package's page on npm), `tailwind.css`, `theme.css`, the scripts (`panel.js`, `new-dot.js`, `drawer.js`, `jump.js`, `marquee.js`, `file-pick.js`, `output.js`, `dialog.js`, `favorites.js`, `icon-controls.js`) and the Astro components.
- [`fonts/`](fonts): Overused Grotesk, and Source Code Pro for code (both SIL OFL 1.1).
- [`demo/`](demo): the site at swissminimal.ch.

**Verdigris**, in [`verdigris/`](verdigris), with its own [`README`](verdigris/README.md):

- [`DESIGN.md`](verdigris/DESIGN.md), [`COMPONENTS.md`](verdigris/COMPONENTS.md), [`USING.md`](verdigris/USING.md), [`AGENTS.md`](verdigris/AGENTS.md) and [`tokens.json`](verdigris/tokens.json).
- [`verdigris/kit/`](verdigris/kit): [`README.md`](verdigris/kit/README.md) (the package's page on npm), and only what makes it Verdigris: `tailwind.css`, `verdigris.css`, `fonts.css` and the components written there (`BaseLayout`, `Mark`, `Rosette`). `kit/shared/` passes on Swiss Minimal's components and scripts, so a site imports all of them from `@agentic-design-kits/verdigris`.
- [`verdigris/fonts/`](verdigris/fonts): Cormorant (SIL OFL 1.1).
- [`verdigris/demo/`](verdigris/demo): the site at verdigris.ch.

**Kernel Mono**, in [`kernel-mono/`](kernel-mono), with its own [`README`](kernel-mono/README.md):

- [`DESIGN.md`](kernel-mono/DESIGN.md), [`COMPONENTS.md`](kernel-mono/COMPONENTS.md), [`USING.md`](kernel-mono/USING.md), [`AGENTS.md`](kernel-mono/AGENTS.md) and [`tokens.json`](kernel-mono/tokens.json).
- [`kernel-mono/kit/`](kernel-mono/kit): [`README.md`](kernel-mono/kit/README.md) (the package's page on npm), and only what makes it Kernel Mono: `tailwind.css`, `kernel-mono.css`, `fonts.css` and the components written there (`BaseLayout`, `Mark`, `SlabHero`, `Tiles`). `kit/shared/` passes on Swiss Minimal's components and scripts.
- [`kernel-mono/fonts/`](kernel-mono/fonts): Martian Mono (SIL OFL 1.1): the variable WOFF2 for sites, and static OTFs in `otf/` for design tools.
- [`kernel-mono/demo/`](kernel-mono/demo): the site for kernelmono.agenticdesignkits.com.

**For every kit:**

- [`TOOLING.md`](TOOLING.md): the design check each kit ships (`npx swiss-minimal-check`, `verdigris-check`, `kernel-mono-check`), recipes for accessibility tests (Playwright and axe) and date-tagged releases, and a manual checklist.
- [`check/`](check): the design check itself, with its tests in [`tests/check/`](tests/check).
- [`scripts/`](scripts): the release and packing scripts, and `readme-art.ts`, which draws the infinity sign at the top of this README from the landing site's.
- [`site/`](site): the landing site at agenticdesignkits.com, one page that introduces the three kits, built with Swiss Minimal.

## Install a kit

All three kits are on npm, under the `@agentic-design-kits` scope.

Swiss Minimal:

```bash
npm install @agentic-design-kits/swiss-minimal
```

```css
@import "@agentic-design-kits/swiss-minimal/tailwind.css";
```

Verdigris, which brings Swiss Minimal with it:

```bash
npm install @agentic-design-kits/verdigris
```

```css
@import "@agentic-design-kits/verdigris/tailwind.css";
```

Kernel Mono, which brings Swiss Minimal with it too:

```bash
npm install @agentic-design-kits/kernel-mono
```

```css
@import "@agentic-design-kits/kernel-mono/tailwind.css";
```

To have your agent read a kit's rules by itself, add the kit as a skill too (`swiss-minimal`, `verdigris` or `kernel-mono`):

```bash
npx skills add danny-englander/agentic-design-kits --skill swiss-minimal
```

To update, run `npm update`, or the same command again. Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026, and `2026.1113.1` a second that day. The steps after that (the layout, the menu, a blog, code in Markdown) are under "Starting a new site with the kit" in each kit's `USING.md`, which comes with the package.

## Run a demo

Needs Node 24 or later (each demo's `.nvmrc` pins 24). Swiss Minimal:

```bash
cd demo
nvm use
npm install
npm run dev
```

For Verdigris and Kernel Mono, the same in `verdigris/demo` and `kernel-mono/demo`. They can run side by side; each dev server takes the next free port.

## Test a demo

Builds the demo and scans every page, the menu tabs and the drawer for WCAG 2.1 AA problems in light and dark, plus behavior tests. See [`TOOLING.md`](TOOLING.md).

```bash
cd demo
npx playwright install chromium
npm test
```

For Verdigris and Kernel Mono, the same in `verdigris/demo` and `kernel-mono/demo`. A change to Swiss Minimal's `kit/` or `fonts/` changes both too, so run all three. When Swiss Minimal adds, removes or renames a component or script, run this at the repository's root, so Verdigris and Kernel Mono pass it on:

```bash
npm run shared
```

## Releases

Each release is a date tag on main (`v2026.10.19`, or `v2026.10.19.2` for a second that day) with a GitHub Release. One release covers all three kits: its notes come from each demo's Features list (`demo/src/data/features.ts`, `verdigris/demo/src/data/features.ts` and `kernel-mono/demo/src/data/features.ts`), and every kit is published to npm (`@agentic-design-kits/swiss-minimal`, `@agentic-design-kits/verdigris`, `@agentic-design-kits/kernel-mono`) with the date as their version. At the repository's root:

```bash
npm run release -- --dry-run
```

```bash
npm run release
```

The dry run shows the tag and notes and changes nothing. The real run asks first, then runs every demo's tests, pushes main, pushes the tag and publishes the GitHub Release. The push to main deploys every site, and the pushed tag starts the Publish workflow ([`.github/workflows/publish.yml`](.github/workflows/publish.yml)), which puts every kit on npm. It only runs on a clean, up-to-date main, and stops if a new feature isn't dated today. Before releasing something a visitor would notice, add it at the top of that kit's `features.ts`. `npm run pack -- --tag v2026.11.10` writes the package files to `packed/` without releasing, to look at what npm would get. The script is Dial Hopping's, adapted; see "Releases" in [`TOOLING.md`](TOOLING.md).

## License

MIT: see [`LICENSE`](LICENSE). The fonts in [`fonts/`](fonts), [`verdigris/fonts/`](verdigris/fonts) and [`kernel-mono/fonts/`](kernel-mono/fonts) keep their own license, SIL OFL 1.1.
