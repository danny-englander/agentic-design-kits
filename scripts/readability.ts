// Scores the prose of the three sites and the kits' docs with the Flesch-Kincaid grade level,
// aiming at a sixth-grade reader. It only reports: nothing fails, whatever the scores.
//   npm run readability                      all three sites and the docs
//   npm run readability -- demo docs         only some (demo, verdigris, kernel-mono, site, docs)
//   npm run readability -- --build           build the three sites first
//   npm run readability -- --top 10          list ten hardest sentences per page (default 5)
//   npm run readability -- --target 8        count sentences above grade 8 (default 6)
//   npm run readability -- --min-words 3     shortest run of words that counts as a sentence (default 5)
//   npm run readability -- --json            the numbers as JSON, for other tools
// The sites are read from their dist/ folders, so build them first (or pass --build).
// How it reads a page, and why, is under "Readability" in TOOLING.md.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fleschKincaid } from 'flesch-kincaid';
import { marked } from 'marked';
import { parse, type HTMLElement, type Node } from 'node-html-parser';
import { syllable } from 'syllable';

const root = new URL('..', import.meta.url).pathname;

// --- Options --------------------------------------------------------------------------------

const args = process.argv.slice(2);
const option = (name: string, fallback: number) => {
  const at = args.indexOf(name);
  return at === -1 ? fallback : Number(args[at + 1]);
};
const top = option('--top', 5);
const target = option('--target', 6);
const minWords = option('--min-words', 5);
const asJson = args.includes('--json');
const build = args.includes('--build');
const wanted = args.filter((a, i) => !a.startsWith('--') && !['--top', '--target', '--min-words'].includes(args[i - 1] ?? ''));

const sources = [
  { key: 'demo', name: 'Swiss Minimal demo', dir: 'demo' },
  { key: 'verdigris', name: 'Verdigris demo', dir: 'verdigris/demo' },
  { key: 'kernel-mono', name: 'Kernel Mono demo', dir: 'kernel-mono/demo' },
  { key: 'site', name: 'Landing site', dir: 'site' },
  { key: 'docs', name: 'Docs', dir: '' },
].filter((s) => wanted.length === 0 || wanted.includes(s.key));

const docs = ['README.md', 'USING.md', 'DESIGN.md', 'COMPONENTS.md'].flatMap((f) => [f, `verdigris/${f}`, `kernel-mono/${f}`]);

// --- Code names -----------------------------------------------------------------------------
// Names of tools, files and tokens are long, or read as letters, and say nothing about how hard
// the sentence is. Each one becomes a one-syllable stand-in word, so the sentence keeps its
// length in words but loses the syllables the name would add.

const NAMES = [
  'Astro', 'Tailwind', 'TailwindCSS', 'Netlify', 'Vercel', 'Cloudflare', 'GitHub', 'npm', 'npx', 'pnpm',
  'nvm', 'Node', 'JavaScript', 'TypeScript', 'Playwright', 'axe', 'Vale', 'LanguageTool', 'Shiki',
  'Markdown', 'MDX', 'Verdigris', 'Kernel', 'Cormorant', 'Garamond', 'Martian', 'Inter', 'Helvetica',
  'Figma', 'Claude', 'Codex', 'Cursor', 'Copilot', 'VoiceOver', 'macOS', 'iOS', 'Safari', 'Chrome',
  'Firefox', 'WebKit', 'Chromium', 'OKLCH', 'oklch',
];
const nameWords = new RegExp(`(?<![\\w-])(?:${NAMES.join('|')})(?![\\w-])`, 'g');

const STAND_IN = 'name';
function replaceCodeNames(text: string): string {
  return (
    text
      // Inline code, kept in backticks when the page was read
      .replace(/`[^`]*`/g, STAND_IN)
      // URLs and domains: https://…, www.…, agenticdesignkits.com
      .replace(/\bhttps?:\/\/\S+/g, STAND_IN)
      .replace(/\b(?:www\.)?[a-z0-9-]+\.(?:com|ch|org|dev|io|net|app)\b\S*/gi, STAND_IN)
      // Package names, paths and file names: @scope/pkg, kit/astro/Hero.astro, AGENTS.md, .nvmrc
      .replace(/@[\w-]+\/[\w./-]+/g, STAND_IN)
      .replace(/(?:^|(?<=\s))[\w.-]*\/[\w./*-]+/g, STAND_IN)
      .replace(/(?<![\w-])\.?[\w-]+\.(?:md|json|css|js|mjs|ts|tsx|astro|html|txt|toml|ya?ml|svg|woff2?|nvmrc)\b/g, STAND_IN)
      .replace(/(?<![\w-])\.[a-z][\w-]+/g, STAND_IN)
      // Tokens and identifiers: --color-accent, data-accent="azure", camelCase, snake_case, #ids
      .replace(/--[\w-]+/g, STAND_IN)
      .replace(/\b[\w-]+="[^"]*"/g, STAND_IN)
      .replace(/\b[a-z]+[A-Z][\w]*\b/g, STAND_IN)
      .replace(/\b[A-Z][a-z]+[A-Z]\w*\b/g, STAND_IN)
      .replace(/\b\w+_\w+\b/g, STAND_IN)
      .replace(/(?<![\w&])#[\w-]+/g, STAND_IN)
      // Product names, and acronyms read letter by letter (CSS, WCAG, HTML)
      .replace(nameWords, STAND_IN)
      .replace(/\b[A-Z]{2,}s?\b/g, STAND_IN)
      // Numbers and sizes: 375px, 1280, 2.1, 4.5:1. A number is a word, not a hard one.
      .replace(/\b\d[\d.,:×x]*(?:px|rem|em|ms|s|%|ch|vw|vh|kb|mb)?\b/gi, 'ten')
  );
}

// --- Reading a page -------------------------------------------------------------------------

// Only <main> is read, so the site's header and footer are already out. Not read inside it:
// navigation, code, form controls, tables (data, not prose), and text no one sees.
const DROP_TAGS = new Set(['NAV', 'PRE', 'SCRIPT', 'STYLE', 'TEMPLATE', 'SVG', 'NOSCRIPT',
  'BUTTON', 'SELECT', 'TEXTAREA', 'INPUT', 'TABLE', 'DIALOG']);
// Inline code is kept in backticks, so the report shows it, and is scored as one stand-in word.
const CODE_TAGS = new Set(['CODE', 'KBD', 'SAMP', 'VAR']);
// The blocks that are read, each one as its own run of sentences.
const BLOCKS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'DT', 'DD', 'FIGCAPTION', 'BLOCKQUOTE']);

function dropped(el: HTMLElement): boolean {
  return (
    DROP_TAGS.has(el.tagName) ||
    el.hasAttribute('hidden') ||
    el.getAttribute('aria-hidden') === 'true' ||
    el.classList.contains('sr-only')
  );
}

// The text of a block, leaving out blocks nested in it (they are read on their own).
function textOf(el: HTMLElement): string {
  let out = '';
  for (const child of el.childNodes as Node[]) {
    if (child.nodeType === 3) out += child.text;
    else if (child.nodeType === 1) {
      const c = child as HTMLElement;
      if (dropped(c) || BLOCKS.has(c.tagName)) out += ' ';
      else if (CODE_TAGS.has(c.tagName)) out += `\`${c.text.replace(/`/g, '')}\``;
      else if (c.tagName === 'BR') out += ' ';
      else out += textOf(c);
    }
  }
  return out;
}

function blocksOf(el: HTMLElement, out: string[] = []): string[] {
  for (const child of el.childNodes as Node[]) {
    if (child.nodeType !== 1) continue;
    const c = child as HTMLElement;
    if (dropped(c)) continue;
    if (BLOCKS.has(c.tagName)) {
      const text = textOf(c).replace(/­/g, '').replace(/\s+/g, ' ').trim();
      if (/[a-z]/i.test(text)) out.push(text);
    }
    blocksOf(c, out);
  }
  return out;
}

// --- Scoring --------------------------------------------------------------------------------

type Sentence = { text: string; words: number; syllables: number; grade: number };

const ABBREVIATIONS = /\b(e\.g|i\.e|etc|vs|cf|Mr|Ms|Dr|St|No)\./g;

// A block is split at . ! ? followed by a space. A block with no closing mark (a heading, a list
// item) is still one sentence of its own.
function sentencesOf(block: string): string[] {
  // Inline code is kept whole: a full stop and a space inside it don't end a sentence.
  const kept = block
    .replace(ABBREVIATIONS, (m) => m.replace(/\./g, '․'))
    .replace(/`[^`]*`/g, (m) => m.replace(/\s/g, '⁣'));
  return kept
    .split(/(?<=[.!?…]["'”’)]*)\s+/)
    .map((s) => s.replace(/․/g, '.').replace(/⁣/g, ' ').trim())
    .filter((s) => /[a-z]/i.test(s));
}

function score(original: string): Sentence {
  const words = replaceCodeNames(original)
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
  const syllables = words.reduce((n, w) => n + Math.max(1, syllable(w)), 0);
  const grade = words.length ? fleschKincaid({ sentence: 1, word: words.length, syllable: syllables }) : 0;
  return { text: original, words: words.length, syllables, grade };
}

type Page = {
  page: string; grade: number; words: number; sentences: number; over: number; short: number; hardest: Sentence[];
};

// Headings, labels and swatch names of a word or two are not sentences: the formula gives a
// one-word heading like "Components" grade 20 and a run of them pulls a page's grade down. Runs
// shorter than --min-words are left out of the score and only counted.
function scorePage(page: string, blocks: string[]): Page {
  const scored = blocks.flatMap(sentencesOf).map(score).filter((s) => s.words > 0);
  const all = scored.filter((s) => s.words >= minWords);
  const words = all.reduce((n, s) => n + s.words, 0);
  const syllables = all.reduce((n, s) => n + s.syllables, 0);
  const grade = words ? fleschKincaid({ sentence: all.length, word: words, syllable: syllables }) : 0;
  const hardest = [...all].sort((a, b) => b.grade - a.grade).slice(0, top);
  return { page, grade, words, sentences: all.length, over: all.filter((s) => s.grade > target).length, short: scored.length - all.length, hardest };
}

// --- Sources --------------------------------------------------------------------------------

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return f.endsWith('.html') ? [p] : [];
  });
}

function readSite(dir: string): Page[] {
  const dist = join(root, dir, 'dist');
  if (build) execSync('npm run build', { cwd: join(root, dir), stdio: 'ignore' });
  if (!existsSync(dist)) {
    console.error(`No ${dir}/dist. Build it first (npm run build in ${dir}), or pass --build.`);
    process.exit(1);
  }
  return htmlFiles(dist)
    .map((file) => {
      const doc = parse(readFileSync(file, 'utf8'));
      const main = doc.querySelector('main') ?? doc.querySelector('body') ?? doc;
      const url = '/' + relative(dist, file).replace(/index\.html$/, '').replace(/\.html$/, '');
      return scorePage(url, blocksOf(main));
    })
    .sort((a, b) => a.page.localeCompare(b.page));
}

function readDocs(): Page[] {
  return docs.map((file) => {
    const html = marked.parse(readFileSync(join(root, file), 'utf8'), { async: false });
    return scorePage(file, blocksOf(parse(html)));
  });
}

// --- Report ---------------------------------------------------------------------------------

const fixed = (n: number) => n.toFixed(1);
const report = sources.map((s) => ({ ...s, pages: s.key === 'docs' ? readDocs() : readSite(s.dir) }));

if (asJson) {
  console.log(JSON.stringify(report.map(({ name, pages }) => ({ name, target, pages })), null, 2));
} else {
  const lines: string[] = [
    `# Readability: Flesch-Kincaid grade, aiming at ${target}`, '',
    `Sentences of ${minWords} words or more. Code names count as one short word (see TOOLING.md).`, '',
  ];
  for (const { name, pages } of report) {
    const words = pages.reduce((n, p) => n + p.words, 0);
    const mean = pages.reduce((n, p) => n + p.grade * p.words, 0) / (words || 1);
    lines.push(`## ${name}`, '', `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}, ${words} words, grade ${fixed(mean)} overall.`, '');
    lines.push(`| Page | Grade | Words | Sentences | Above ${target} | Short, left out |`, '| --- | ---: | ---: | ---: | ---: | ---: |');
    for (const p of pages) lines.push(`| ${p.page} | ${fixed(p.grade)} | ${p.words} | ${p.sentences} | ${p.over} | ${p.short} |`);
    lines.push('', `### Hardest sentences`, '');
    for (const p of pages) {
      lines.push(`**${p.page}**`, '');
      for (const s of p.hardest) lines.push(`- ${fixed(s.grade)}: ${s.text.replace(/\|/g, '\\|')}`);
      lines.push('');
    }
  }
  console.log(lines.join('\n'));
}
