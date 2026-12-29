<p align="center">
  <img src="docs/rosette-dark.svg" width="360" alt="An engine-turned rosette, line work in verdigris and copper on a dark ground.">
</p>

<p align="center"><a href="https://www.verdigris.ch">verdigris.ch</a></p>

# Verdigris Design Kit

A design kit your AI agent can implement, in plain CSS for any web stack. It's the Swiss modular grid with an old-world feel. Cormorant, an elegant open-source serif, is paired with copper green, warm copper and just enough ornament. Nothing is set in all caps, so it's easier to read.

The kit is stylesheets and a few small vanilla scripts, for any site that serves HTML. Astro components and a Tailwind v4 entry point come with it, as optional extras.

It is built on [Swiss Minimal](../README.md) and lives in a folder of its repository. See [Built on Swiss Minimal](#built-on-swiss-minimal).

It is on npm:

```bash
npm install @agentic-design-kits/verdigris
```

```css
@import "@agentic-design-kits/verdigris/tailwind.css";
```

That import is for a Tailwind v4 site. Any other site links the kit's stylesheets and loads its scripts instead; [`USING.md`](USING.md) has the steps. Swiss Minimal comes with it. To update, run `npm update`. Versions follow the release date: `2026.1113.0` is the first release on 13 November 2026.

- [`DESIGN.md`](DESIGN.md): the rules (color, type, layout, images, motion, accessibility, Tailwind setup).
- [`COMPONENTS.md`](COMPONENTS.md): markup and rules for each component.
- [`TOOLING.md`](../TOOLING.md) (Swiss Minimal's, for both kits): recipes for accessibility tests (Playwright and axe) and date-tagged releases, and a manual checklist.
- [`USING.md`](USING.md): notes for AI agents on starting a new site with the kit and restyling an existing one. It comes with the npm package.
- [`llms.txt`](llms.txt): the index of the npm package's files for AI agents. (The demo site serves its own, from `demo/public/`.)
- [`AGENTS.md`](AGENTS.md): notes for AI agents (also `CLAUDE.md`) on working on this repository.
- [`kit/`](kit): [`README.md`](kit/README.md) (the package's page on npm), and what makes this Verdigris: `tailwind.css`, `verdigris.css`, `fonts.css` and the components written here (`BaseLayout`, `Mark`, `Rosette`). `kit/shared/` passes on Swiss Minimal's components and scripts, so a site imports all of them from `@agentic-design-kits/verdigris`.
- [`fonts/`](fonts): Cormorant (SIL OFL 1.1). Source Code Pro, for code, comes with Swiss Minimal.
- [`demo/`](demo): a small Astro site that uses every component. It installs the kit as the `@agentic-design-kits/verdigris` package, through the npm workspace in the repository's root [`package.json`](../package.json).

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

The base stylesheet, the scripts and most components are Swiss Minimal's. Verdigris uses them as the `@agentic-design-kits/swiss-minimal` package and adds its own look on top. Both kits are in this repository, Swiss Minimal at the root and Verdigris in `verdigris/`, so Verdigris always uses the Swiss Minimal beside it.

- **The Verdigris look** lives in `kit/verdigris.css` and `kit/fonts.css`. Change those here.
- **A fix to a shared component** goes in Swiss Minimal's [`kit/`](../kit), and both demos have it at once.
- **When Swiss Minimal adds or removes a component or script,** run this at the repository's root, so Verdigris passes it on:

  ```bash
  npm run shared
  ```

The full rules are in "Verdigris is built on Swiss Minimal" in [`AGENTS.md`](AGENTS.md).

## Releases

Verdigris is released together with Swiss Minimal, by `npm run release` at the repository's root. See Releases in the root [`README`](../README.md). Before releasing something a visitor would notice, add it at the top of `demo/src/data/features.ts`.

## License

MIT: see [`LICENSE`](../LICENSE). The fonts in [`fonts/`](fonts) keep their own license, SIL OFL 1.1.
