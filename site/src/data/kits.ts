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
      "Swiss / Bauhaus. Type-led, flat color, thick rules, one typeface: Overused Grotesk. One accent for each site, vermilion or azure. Light and dark modes are built in, following the visitor's system setting or a toggle.",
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
      "Swiss Minimal's strict grid, set in Cormorant, in copper green and copper, with engraved line work. No capitals anywhere. Light and dark modes are built in, following the visitor's system setting or a toggle.",
    // paper, ink, verdigris, copper
    swatches: ['#f2ede1', '#10201f', '#328f6c', '#b0612f'],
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
      "Swiss Minimal's strict grid, set in one monospace, Martian Mono, in black, white and one yellow, with slabs of color and line icons. No capitals anywhere. Light and dark modes are built in, following the visitor's system setting or a toggle.",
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
    summary: 'DESIGN.md: rules for color, type, layout, images, motion and accessibility. It also lists what not to do.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The parts',
    href: `${repo}/blob/main/COMPONENTS.md`,
    summary: 'COMPONENTS.md: the markup and behavior of each component, and what to do and not do with it.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The steps',
    href: `${repo}/blob/main/USING.md`,
    summary: 'USING.md: how an agent starts a new site with the kit, or restyles one you already have.',
    action: 'Read it',
    external: true,
  },
  {
    title: 'The values',
    href: `${repo}/blob/main/tokens.json`,
    summary: 'tokens.json: every token as data, with its value in light and dark, what it is for, and its contrast.',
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
    each button's text ("See it in Swiss Minimal"). `skip` lists the kits whose demo has no such
    page (Kernel Mono's demo is the lean one, with no gallery). */
export const highlights: { title: string; path: string; see: string; summary: string; skip?: string[] }[] = [
  {
    title: 'Beautiful code',
    path: '/beautiful-code/',
    see: 'See it',
    summary:
      'Code blocks in the kit’s own colors, with samples in several languages. Each color has a contrast of 4.5:1 or more, in light and dark.',
  },
  {
    title: 'Bespoke typography',
    path: '/type-and-color/',
    see: 'See it',
    summary:
      'One family per kit, a fixed scale and a few weights. Every type style and color token on one page, with its contrast ratio.',
  },
  {
    title: 'Elegant galleries',
    path: '/gallery/',
    skip: ['kernel-mono'],
    see: 'See them',
    summary:
      'Artwork shown whole, in columns or in rows of one height. Each image has alt text and a caption.',
  },
  {
    title: 'Accessible forms, beautifully styled',
    path: '/forms/',
    see: 'See them',
    summary: 'Text fields, select lists, radios, switches, dates, a file picker, and more.',
  },
  {
    title: 'Full-featured MDX blog',
    path: '/blog/',
    see: 'See it',
    summary:
      'Everything you need to publish. A featured post sits on top of a list that runs over several pages. A post can hold galleries, videos and wide blocks, and links to the next and previous ones.',
  },
  {
    title: `${Math.floor(componentCount.swissMinimal / 10) * 10}+ components`,
    path: '/components/',
    see: 'See them',
    summary: 'Buttons, cards, lists, dialogs, and panels that slide down from the top.',
  },
];

export { repo };
