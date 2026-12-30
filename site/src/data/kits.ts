import type { Card } from '@agentic-design-kits/swiss-minimal/types';

const repo = 'https://github.com/danny-englander/agentic-design-kits';

/** The kits, in the order the page lists them. `code` is the initials on each kit's oval badge. */
export const kits = [
  {
    name: 'Swiss Minimal',
    href: 'https://www.swissminimal.ch',
    agents: 'https://www.swissminimal.ch/agentic-driven-development/',
    pkg: 'swiss-minimal',
    code: 'SM',
    // The demo's newSitePrompt (demo/src/data/prompts.ts): keep the two in step.
    prompt: `Start a new Astro site with the Swiss Minimal design kit.
Follow "Starting a new site with the kit" in ${repo}/blob/main/USING.md
Pages: Home, Work, About and Contact. Accent: azure.
Add an AGENTS.md for the site that points at the kit's docs.`,
    description:
      'Swiss and Bauhaus design at its plainest: bold type, flat color, thick lines and one typeface, Overused Grotesk. Pick one accent for your site, vermilion or azure.',
    // paper, ink, vermilion, azure
    swatches: ['#f3f0e9', '#0e0e0e', '#e5301b', '#0f8f8c'],
  },
  {
    name: 'Verdigris',
    href: 'https://www.verdigris.ch',
    agents: 'https://www.verdigris.ch/agentic-driven-development/',
    pkg: 'verdigris',
    code: 'VG',
    // The demo's newSitePrompt (verdigris/demo/src/data/prompts.ts): keep the two in step.
    prompt: `Start a new Astro site with the Verdigris design kit.
Follow "Starting a new site with the kit" in ${repo}/blob/main/verdigris/USING.md
Pages: Home, Work, About and Contact.
Add an AGENTS.md for the site that points at the kit's docs.`,
    description:
      'The Swiss modular grid with an old-world feel. Cormorant, an elegant open-source serif, is paired with copper green, warm copper and line work that looks engraved.',
    // paper, ink, verdigris, copper
    swatches: ['#f6edd7', '#10201f', '#328f6c', '#b0612f'],
  },
  {
    name: 'Kernel Mono',
    href: 'https://kernelmono.agenticdesignkits.com',
    agents: 'https://kernelmono.agenticdesignkits.com/agentic-driven-development/',
    pkg: 'kernel-mono',
    code: 'KM',
    // The demo's newSitePrompt (kernel-mono/demo/src/data/prompts.ts): keep the two in step.
    prompt: `Start a new Astro site with the Kernel Mono design kit.
Follow "Starting a new site with the kit" in ${repo}/blob/main/kernel-mono/USING.md
Pages: Home, Notes, About and Contact.
Add an AGENTS.md for the site that points at the kit's docs.`,
    description:
      'Built on the Swiss modular grid and set in Martian Mono, an open-source (OFL) monospace font, for a geeky look. Black, white and yellow lead the way, with slabs of color and line icons.',
    // paper, ink, yellow, the dark slab's gold
    swatches: ['#ffffff', '#0b0b0b', '#f7d117', '#cfac00'],
  },
];

/** What an owner asks their agent for, and what it builds, in either kit. A few of the rows on
    each demo's Agentic Driven Development page (src/data/prompts.ts in each demo). */
export const requests = [
  { ask: 'Add a page of my past projects that people can filter by type', gets: 'Numbered list rows, with filter chips folded in an accordion' },
  { ask: 'Add a contact form', gets: 'Underlined fields, a select, a switch and one filled Send button' },
  { ask: 'Put my artwork on the home page', gets: 'A hero, with the image beside the title or under it, by its shape' },
  { ask: 'Add a blog, with one post featured at the top', gets: 'A featured post beside its image, the rest by date, and numbered pages' },
  { ask: 'Show the install steps for my tool', gets: 'A code block, with commands in bold' },
];

/** What each kit is made of: the files an agent reads. */
export const parts: Card[] = [
  {
    title: 'The rules',
    href: `${repo}/blob/main/DESIGN.md`,
    summary: 'DESIGN.md: how everything should look and behave, from color and type to motion. It also lists what not to do.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The parts',
    href: `${repo}/blob/main/COMPONENTS.md`,
    summary: 'COMPONENTS.md: how to build each component, how it behaves, and what to avoid.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The steps',
    href: `${repo}/blob/main/USING.md`,
    summary: 'USING.md: how your agent starts a new site with the kit, or restyles the one you have.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The values',
    href: `${repo}/blob/main/tokens.json`,
    summary: 'tokens.json: every design value in one file, in light and dark modes, with what it’s for and its contrast.',
    action: 'Read it',
    external: true,
  },
];

// The number of components in each kit: the sections of its COMPONENTS.md, counted at build time,
// so the page never falls behind the docs. (This site lives in the kits' repository; a site
// outside it would read them from the package.)
const docs = import.meta.glob(['../../../COMPONENTS.md', '../../../verdigris/COMPONENTS.md'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const sections = (path: string) => (docs[path].match(/^## /gm) ?? []).length;
export const componentCount = {
  swissMinimal: sections('../../../COMPONENTS.md'),
  verdigris: sections('../../../verdigris/COMPONENTS.md'),
};

/** What the kits show off. Each has a page of the same name in the demos, at `path`; `see` starts
    each button's text ("See it in Swiss Minimal"). */
export const highlights: { title: string; path: string; see: string; summary: string }[] = [
  {
    title: 'Beautiful code',
    path: '/beautiful-code/',
    see: 'See it',
    summary:
      'Code that’s a pleasure to read, in the kit’s own colors, with samples in several languages. Every color has strong contrast (4.5:1 or more), in light and dark modes.',
  },
  {
    title: 'Bespoke typography',
    path: '/type-and-color/',
    see: 'See it',
    summary:
      'One type family per kit, a fixed scale and just a few weights. See every type style and color on one page, with its contrast ratio.',
  },
  {
    title: 'Elegant galleries',
    path: '/gallery/',
    see: 'See them',
    summary:
      'Your artwork, shown whole, in columns or in even rows. Every image gets a caption, and alt text for people who can’t see it.',
  },
  {
    title: 'Accessible forms, beautifully styled',
    path: '/forms/',
    see: 'See them',
    summary: 'Everything a form needs, from text fields and switches to date and file pickers.',
  },
  {
    title: 'Full-featured MDX blog',
    path: '/blog/',
    see: 'See it',
    summary:
      'Everything you need to publish. Feature one post at the top, and list the rest below it, page by page. Posts can hold galleries, videos and wide blocks, and they link to the ones before and after.',
  },
  {
    title: `${Math.floor(componentCount.swissMinimal / 10) * 10}+ components`,
    path: '/components/',
    see: 'See them',
    summary: 'The pieces of a whole site: buttons, cards, lists, dialogs, and panels that slide down from the top.',
  },
];

export { repo };
