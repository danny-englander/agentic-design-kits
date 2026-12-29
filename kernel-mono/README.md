<p align="center">
  <img src="demo/public/share-dark.png" width="600" alt="Kernel Mono, in wide black type on a yellow slab, with Mono on a black block.">
</p>

<p align="center"><a href="https://kernelmono.agenticdesignkits.com">kernelmono.agenticdesignkits.com</a></p>

# Kernel Mono Design Kit

A design kit your AI agent can implement, in plain CSS for any web stack. It takes the Swiss modular grid and sets it in Martian Mono, an open-source (OFL) monospace font, for a geeky look. Black, white and yellow lead the way, with slabs of color and line icons. Nothing is set in all caps, so it's easier to read.

The kit is stylesheets and a few small vanilla scripts, for any site that serves HTML. Astro components and a Tailwind v4 entry point come with it, as optional extras.

It is built on [Swiss Minimal](../README.md) and lives in a folder of its repository. See [Built on Swiss Minimal](#built-on-swiss-minimal).

It is on npm:

```bash
npm install @agentic-design-kits/kernel-mono
```

```css
@import "@agentic-design-kits/kernel-mono/tailwind.css";
```

That import is for a Tailwind v4 site. Any other site links the kit's stylesheets and loads its scripts instead; [`USING.md`](USING.md) has the steps. Swiss Minimal comes with it. To update, run `npm update`. Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026.

- [`DESIGN.md`](DESIGN.md): the rules (color, type, layout, images, motion, accessibility, Tailwind setup).
- [`COMPONENTS.md`](COMPONENTS.md): markup and rules for each component.
- [`TOOLING.md`](../TOOLING.md) (Swiss Minimal's, for every kit): recipes for accessibility tests (Playwright and axe) and date-tagged releases, and a manual checklist.
- [`USING.md`](USING.md): notes for AI agents on starting a new site with the kit and restyling an existing one. It comes with the npm package.
- [`llms.txt`](llms.txt): the index of the npm package's files for AI agents. (The demo site serves its own, from `demo/public/`.)
- [`AGENTS.md`](AGENTS.md): notes for AI agents (also `CLAUDE.md`) on working on this repository.
- [`kit/`](kit): [`README.md`](kit/README.md) (the package's page on npm), and what makes this Kernel Mono: `tailwind.css`, `kernel-mono.css`, `fonts.css` and the components written here (`BaseLayout`, `Mark`, `SlabHero`, `Terminal`, `Tiles`). `kit/shared/` passes on Swiss Minimal's components and scripts, so a site imports all of them from `@agentic-design-kits/kernel-mono`.
- [`fonts/`](fonts): Martian Mono (SIL OFL 1.1): the variable WOFF2 that sites load, and the static OTFs in `fonts/otf/` for design tools such as Affinity Designer. The OTFs stay out of the npm package.
- [`demo/`](demo): a small Astro site that uses every component. It installs the kit as the `@agentic-design-kits/kernel-mono` package, through the npm workspace in the repository's root [`package.json`](../package.json).

## Run the demo

Needs Node 24 or later (`demo/.nvmrc` pins 24).

```bash
cd demo
nvm use
npm install
npm run dev
```

## Test the demo

Builds the demo and scans every page, the menu tabs and the drawer for WCAG 2.1 AA problems in light and dark modes. See [`TOOLING.md`](../TOOLING.md).

```bash
cd demo
npx playwright install chromium
npm test
```

## Built on Swiss Minimal

The base stylesheet, the scripts and most components are Swiss Minimal's. Kernel Mono uses them as the `@agentic-design-kits/swiss-minimal` package and adds its own look on top. Both kits are in this repository, Swiss Minimal at the root and Kernel Mono in `kernel-mono/`, so Kernel Mono always uses the Swiss Minimal beside it.

- **The Kernel Mono look** lives in `kit/kernel-mono.css` and `kit/fonts.css`. Change those here.
- **A fix to a shared component** goes in Swiss Minimal's [`kit/`](../kit), and both demos have it at once.
- **When Swiss Minimal adds or removes a component or script,** run this at the repository's root, so Kernel Mono passes it on:

  ```bash
  npm run shared
  ```

The full rules are in "Kernel Mono is built on Swiss Minimal" in [`AGENTS.md`](AGENTS.md).

## Releases

Kernel Mono is released together with Swiss Minimal, by `npm run release` at the repository's root. See Releases in the root [`README`](../README.md). Before releasing something a visitor would notice, add it at the top of `demo/src/data/features.ts`.

## License

MIT: see [`LICENSE`](../LICENSE). The fonts in [`fonts/`](fonts) keep their own license, SIL OFL 1.1.
