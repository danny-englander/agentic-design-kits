// The prompts visitors copy into a coding agent, and links to the kit's docs on GitHub.
// Kernel Mono lives in the kernel-mono/ folder of Swiss Minimal's repository.
export const repo = 'https://github.com/danny-englander/agentic-design-kits';
// TOOLING.md is Swiss Minimal's, at the root, and serves both kits.
export const doc = (file: string) => `${repo}/blob/main/${file === 'TOOLING.md' ? '' : 'kernel-mono/'}${file}`;

export const newSitePrompt = `Start a new Astro site with the Kernel Mono design kit.
Follow "Starting a new site with the kit" in ${doc('USING.md')}
Pages: Home, Notes, About and Contact.
Add an AGENTS.md for the site that points at the kit's docs.`;

/** The command that installs the kit's skill, once, in any agent that takes skills. */
export const skillCommand = 'npx skills add danny-englander/agentic-design-kits --skill kernel-mono';

/** What a site's owner might ask their agent for, and the kit components the agent reaches for.
    Written in the owner's voice: "my" site, and "people" for the site's visitors. The Agentic
    Driven Development page lists them all; the home page the first four. */
export const requests = [
  { ask: 'Add a page of my past projects that people can filter by type', gets: 'Numbered list rows, with filter chips folded in an accordion' },
  { ask: 'Let people star the projects they like, and filter to just those', gets: 'A favorite star on each row, and a Favorites filter' },
  { ask: 'Add a contact form', gets: 'Underlined fields, a select, a switch and one filled Send button' },
  { ask: 'Put my artwork on the home page', gets: 'A hero, with the image beside the title or under it, by its shape' },
  { ask: 'Add a blog, with one post featured at the top', gets: 'A featured post beside its image, the rest by date, and numbered pages' },
  { ask: 'Keep a list of what changed and when', gets: 'A dated list, newest first' },
  { ask: 'Show the install steps for my tool', gets: 'A code block, with commands in bold' },
  { ask: 'Color the code samples in my posts', gets: 'Code in three colors, set up once for every Markdown post' },
];
