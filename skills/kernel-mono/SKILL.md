---
name: kernel-mono
description: Build or restyle a website with the Kernel Mono design kit (@agentic-design-kits/kernel-mono), a kit set in the monospace font Martian Mono, black and white with yellow as the only color, with slabs of color and line icons, built on Swiss Minimal: plain CSS and small vanilla scripts for any web stack, with optional Astro components and a Tailwind v4 entry point. Use when a project has the kit installed or the user asks for Kernel Mono, and the task is to start a site, add or change a page or component, restyle an existing site, or check a page against the kit's rules.
---

# Kernel Mono

Kernel Mono is an agentic design kit: a set of rules for you to follow, not a library of components to copy and paste. The rules ship inside the npm package, at the version the site has installed. Read them there. This skill only tells you where to look and in what order; it does not repeat them.

## Find the kit

Look for `node_modules/@agentic-design-kits/kernel-mono/`.

- **It is there:** read its `llms.txt`, the index of the package's files.
- **It is not there:** install it with `npm install @agentic-design-kits/kernel-mono`, with Node 24 or later. Any site can use it: `USING.md` has a route for Astro (with Tailwind v4) and one for any other stack, which links the plain CSS and scripts. The Astro components work only in Astro. Check the project's `.nvmrc` before running `node`, `npm` or `npx`. With no site at all yet, make the project first: `USING.md`'s new-site steps begin with the command for it, and that file is in the kit's repository until the package is installed.

Swiss Minimal (`@agentic-design-kits/swiss-minimal`) is installed with it, as the kit it is built on. Import everything from `@agentic-design-kits/kernel-mono`, never from Swiss Minimal.

## Read, in this order

Paths are inside `node_modules/@agentic-design-kits/kernel-mono/` unless they say otherwise.

1. `USING.md`: the steps for the two jobs most people bring, starting a new site and restyling an existing one. Follow the section for your task.
2. `DESIGN.md`: the rules, and the "Do not" list at its end. Read all of it before writing markup or CSS.
3. `COMPONENTS.md`: read the section for each component you will use, for its markup, behavior and don'ts.
4. `tokens.json`: every token value. If the stylesheets disagree, `tokens.json` wins.
5. `node_modules/@agentic-design-kits/swiss-minimal/TOOLING.md`: the accessibility tests to copy into the site, and the manual checklist. It serves every kit.

## While you work

- In Astro, import everything from `@agentic-design-kits/kernel-mono` (`/tailwind.css`, `/astro/Hero.astro`, `/types`). A site on any other stack links the kit's stylesheets and scripts and copies each component's markup from `COMPONENTS.md`, as `USING.md` says. Never edit files in `node_modules`.
- Use the kit's classes and token utilities. Never add a color, a typeface, a shadow or a radius the kit does not have.
- No all-caps text on a page, and no text under 14px. One family, Martian Mono, for text and code alike.
- Yellow never sits on white: in the light theme it appears only on black (the slab, the primary button). See Color in `DESIGN.md`.
- Icons go beside words, never in their place. Use `Mark.astro`'s line icons; an icon-only control needs a verb-first `aria-label`. See Iconography in `DESIGN.md`.
- When the kit has no component for something, build it from the rules in `DESIGN.md`. When a rule and the request conflict, say so before going on.

## Before you finish

Run `npx kernel-mono-check` in the site. It reads the source against the kit's rules and lists each break with its file and line. Fix every FAIL and run it again until there are none; fix each WARN or leave it on purpose with a `kit-allow` note (`USING.md` says how, in "Check before calling it done").

Then check each page against the "Do not" list in `DESIGN.md`, at about 375px and 1280px wide, in light and dark modes. Run the site's type check and tests, and the axe tests from `TOOLING.md` if the site has them.
