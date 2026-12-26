// The design check: reads a site built with one of the kits and reports where its source breaks
// the kit's rules (DESIGN.md, and its "Do not" list above all). It reads files only, with Node's
// own modules: no build, no browser, no packages. Each kit runs it through its own command:
//
//   npx swiss-minimal-check [site-dir] [--json]
//   npx verdigris-check     [site-dir] [--json]
//   npx kernel-mono-check   [site-dir] [--json]
//
// FAIL is a rule from the kit's "Do not" list or a hard accessibility rule. WARN is a strong
// default, or a pattern a script can only guess at. The exit code is 1 when anything FAILs, so an
// agent can fix and run it again until it is 0.
//
// A line kept on purpose says so, on that line or the one above it, with the rule's id and a
// reason (the reason is required):   /* kit-allow: round-mark — the footer's oval badge */
//
// It matches patterns in the source; it does not render the page. Contrast, labels and focus
// order are the axe scan's (TOOLING.md), and the manual checks there are still a person's.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';

// ---------------------------------------------------------------- the kits
//
// What differs between the kits. Everything else is the same rule for all three.

const WEIGHT_NAMES = { thin: 100, extralight: 200, light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };

export const KITS = {
  'swiss-minimal': {
    title: 'Swiss Minimal',
    weights: [400, 500, 700],
    weightsSay: 'One typeface, two weights: 700 and 500, with 400 for body copy.',
    floorPx: 14,
    caps: 'short', // all caps for one or two words only
    monoForCodeOnly: true,
    plainAccents: ['accent'],
    onePerPage: [],
  },
  verdigris: {
    title: 'Verdigris',
    weights: [300, 500, 600],
    weightsSay: 'Cormorant in light (display, 1.75rem and up), medium (text) and semibold (names and labels).',
    floorPx: 18,
    caps: 'none',
    monoForCodeOnly: true,
    plainAccents: ['accent', 'copper'],
    onePerPage: [
      { id: 'one-plate', pattern: /<[^>]*\bclass=["'][^"']*(?<![\w-])plate(?![\w-])|<Plate\b/g, says: 'One plate to a page.' },
      { id: 'one-fleuron-rule', pattern: /<FleuronRule\b|\bclass=["'][^"']*(?<![\w-])fleuron-rule(?![\w-])/g, says: 'One fleuron rule to a page.' },
    ],
  },
  'kernel-mono': {
    title: 'Kernel Mono',
    weights: [300, 400, 600, 800],
    weightsSay: 'Three weights: 400 reading, 600 labels, names and code, 800 headings (and 300 for a lead).',
    floorPx: 14,
    caps: 'none',
    monoForCodeOnly: false, // Martian Mono is the only family
    plainAccents: ['accent'],
    onePerPage: [{ id: 'one-slab-hero', pattern: /<SlabHero\b/g, says: 'One slab hero to a page.' }],
  },
};

// ---------------------------------------------------------------- reading a line

const TW_PALETTE = 'slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const TW_COLOR_PREFIX = 'text|bg|border(?:-[trblxy])?|ring|ring-offset|fill|stroke|outline|decoration|divide|from|via|to|accent|caret|placeholder|shadow';
const ALL = ['css', 'astro', 'html', 'mdx'];
const MARKUP = ['astro', 'html', 'mdx'];
const PROSE = ['astro', 'html', 'md', 'mdx'];

const first = (text, pattern) => {
  const m = text?.match(pattern);
  return m ? m[0].trim() : null;
};

/** The values of the class attributes on a line, space-padded; '' when there are none. */
export const classText = (line) => {
  const parts = [];
  for (const m of line.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/g)) parts.push(m[1] ?? m[2] ?? m[3]);
  for (const m of line.matchAll(/class:list=\{\[([^\]]*)\]\}/g)) parts.push(m[1].replace(/["'`,]/g, ' '));
  return parts.length ? ` ${parts.join(' ')} ` : '';
};

/** True when a line's selector or element is about code: code, pre, kbd, samp, a file name, a command. */
const aboutCode = (line) => /<(?:pre|code|kbd|samp)\b|(?:^|[\s.#:(-])(?:code|pre|kbd|samp|cmd|terminal|file|tok)(?:[\s.#:{,)-]|$)/.test(line.split('{')[0] + classText(line));

/** Visible text on a line: tags and expressions taken out. */
const textOf = (line) => line.replace(/<[^>]*>/g, ' ').replace(/\{[^}]*\}/g, ' ');

// ---------------------------------------------------------------- the rules
//
// Each rule: an id, FAIL or WARN, what the kit says, the kinds of file it reads, and a test on
// one line (comments blanked out) that returns a note on what it found, or null. A rule with
// `whole` tests each match of that pattern in the whole file instead, for tags across lines.

function rulesFor(kit) {
  const weights = new Set(kit.weights);
  const badWeightNames = Object.entries(WEIGHT_NAMES).filter(([, w]) => !weights.has(w)).map(([n]) => n);
  const plain = kit.plainAccents.join('|');

  return [
    // --- Flat
    {
      id: 'shadow', level: 'FAIL', files: ALL,
      says: 'No shadows.',
      test: (l) =>
        first(l, /\b(?:box|text)-shadow\s*:\s*(?!\s|none\b|0\s*;|var\(--)[^;]+/) ??
        first(l, /filter\s*:[^;]*drop-shadow\([^)]*\)/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*(?:drop-|text-)?shadow(?:-(?!none\b)[\w[\]/.-]+)?(?=\s)/),
    },
    {
      id: 'gradient', level: 'FAIL', files: ALL,
      says: 'No gradients. (A scrolling title\'s edge fade is the kit\'s own, inside its CSS.)',
      test: (l) =>
        first(l, /(?:repeating-)?(?:linear|radial|conic)-gradient\(/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*bg-(?:gradient-to|linear|radial|conic)-[\w[\]/-]+/),
    },
    {
      id: 'rounded', level: 'FAIL', files: ALL,
      says: 'Everything is square.',
      test: (l) =>
        first(l, /border(?:-[a-z]+)*-radius\s*:\s*(?!\s|0\b|0px\b|none\b|50%|var\(--radius-(?:none|round)\))[^;]+/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*rounded(?:-[a-z]{1,2})?(?:-(?!none\b|full\b)[\w[\]/.-]+)?(?=\s)/),
    },
    {
      id: 'round-mark', level: 'WARN', files: ALL,
      says: 'A circle or oval is for the kit\'s eight marks only (spinner, "new" dot, radio, drawer arrow, Ellipse, NumCircle, the banner\'s X, InfoTip). Use the component if it is one.',
      test: (l) =>
        first(l, /border(?:-[a-z]+)*-radius\s*:\s*(?:50%|var\(--radius-round\))/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*rounded-full(?![\w-])/),
    },
    {
      id: 'glass', level: 'FAIL', files: ALL,
      says: 'No glass: nothing blurred behind the interface.',
      test: (l) =>
        first(l, /backdrop-filter\s*:\s*(?!\s|none)[^;]+/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*backdrop-(?:blur|saturate|brightness)[\w[\]/-]*/),
    },

    // --- Type
    {
      id: 'weight', level: 'FAIL', files: ALL,
      says: kit.weightsSay,
      test: (l) => {
        if (kit.monoForCodeOnly && aboutCode(l)) return null; // code has its own family, at 400
        const css = l.match(/font-weight\s*:\s*(\d{3}|bold|normal|lighter|bolder)\b/);
        if (css) {
          const w = { bold: 700, normal: 400 }[css[1]] ?? Number(css[1]);
          if (!weights.has(w)) return css[0];
        }
        const named = first(classText(l), new RegExp(`(?<![\\w-])(?:[a-z0-9-]+:)*font-(?:${badWeightNames.join('|')})(?![\\w-])`));
        if (named) return named;
        const num = classText(l).match(/(?<![\w-])font-\[(\d{3})\]/);
        return num && !weights.has(Number(num[1])) ? num[0] : null;
      },
    },
    {
      id: 'second-family', level: 'FAIL', files: ALL,
      says: 'One family, through --font-sans (and --font-mono for code). No web font from a service.',
      test: (l) =>
        first(l, /font-family\s*:\s*(?!\s|var\(--font-(?:sans|mono)\)|inherit\b)[^;]+/) ??
        first(classText(l), /(?<![\w-])font-serif(?![\w-])/) ??
        first(l, /fonts\.(?:googleapis|gstatic)\.com|use\.typekit\.net|fonts\.bunny\.net/),
    },
    kit.monoForCodeOnly && {
      id: 'mono-outside-code', level: 'WARN', files: ALL,
      says: 'Monospace is for code (code, file names, commands, keys): not for labels, numbers or headings.',
      test: (l) => (aboutCode(l) ? null : first(classText(l), /(?<![\w-])font-mono(?![\w-])/) ?? first(l, /font-family\s*:\s*var\(--font-mono\)/)),
    },
    {
      id: 'tiny-text', level: 'FAIL', files: ALL,
      says: `${kit.floorPx}px is the floor. Nothing is smaller.`,
      test: (l) => {
        if (kit.floorPx > 14 && aboutCode(l)) return null; // Verdigris's floor is for Cormorant, not code
        const floorRem = kit.floorPx / 16;
        const px = l.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/);
        if (px && Number(px[1]) < kit.floorPx) return px[0];
        const rem = l.match(/font-size\s*:\s*(\d*\.?\d+)rem/);
        if (rem && Number(rem[1]) < floorRem) return rem[0];
        const tw = classText(l).match(/(?<![\w-])(?:[a-z0-9-]+:)*text-(?:(xs|sm)|\[(\d*\.?\d+)(px|rem)\])(?![\w-])/);
        if (tw) {
          if (tw[1] === 'xs') return tw[0];
          if (tw[1] === 'sm' && kit.floorPx > 14) return tw[0];
          if (tw[2]) {
            const n = Number(tw[2]);
            if ((tw[3] === 'px' && n < kit.floorPx) || (tw[3] === 'rem' && n < floorRem)) return tw[0];
          }
        }
        return null;
      },
    },
    {
      id: 'muted-paragraph', level: 'FAIL', files: MARKUP,
      says: 'A paragraph is never muted: every p is ink. Muted is for meta, dates, numbers and labels.',
      test: (l) => {
        const tag = l.match(/<p\b[^>]*>/)?.[0];
        if (!tag) return null;
        const cls = classText(tag);
        return /(?<![\w-])(?:text-muted|muted)(?![\w-])/.test(cls) && !/(?<![\w-])label(?![\w-])/.test(cls) ? tag : null;
      },
    },
    kit.caps === 'none' && {
      id: 'capitals', level: 'FAIL', files: ALL,
      says: 'No capitals: no uppercase, no small caps.',
      test: (l) =>
        first(l, /text-transform\s*:\s*uppercase|font-variant(?:-caps)?\s*:\s*(?:all-)?small-caps|["'](?:smcp|c2sc)["']/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*uppercase(?![\w-])/),
    },

    // --- Color
    {
      id: 'tailwind-palette', level: 'FAIL', files: [...MARKUP, 'tsx', 'ts', 'js'],
      says: 'Colors only through the kit\'s token utilities (text-ink, bg-paper, text-accent-text…), never Tailwind\'s palette.',
      test: (l) =>
        first(classText(l), new RegExp(`(?<![\\w-])(?:[a-z0-9-]+:)*(?:${TW_COLOR_PREFIX})-(?:(?:${TW_PALETTE})-\\d{2,3}|black|white|\\[#[0-9a-fA-F]{3,8}\\])(?:/\\d+)?(?![\\w-])`)),
    },
    {
      id: 'raw-color', level: 'WARN', files: ['css', 'astro'],
      says: 'Never add a color. Use the tokens (var(--ink), var(--accent-text)…), so both themes work.',
      test: (l, ctx) =>
        ctx.inSvg || /^\s*--[\w-]+\s*:/.test(l)
          ? null
          : first(l, /(?<![\w-])(?:color|background(?:-color)?|border(?:-[a-z]+)*(?:-color)?|outline(?:-color)?|fill|stroke)\s*:\s*[^;]*(?:#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\()[^;]*/),
    },
    {
      id: 'accent-small-text', level: 'FAIL', files: ALL,
      says: `Never set small text in plain ${kit.plainAccents.join(' or ')}: use the -text token on the page and -bright on a dark block. The plain token is for large shapes.`,
      test: (l) => {
        const cls = classText(l);
        const large = /(?<![\w-])(?:text-[3-9]xl|display|h1|h2|page-title)(?![\w-])/.test(cls) || /<h1\b/.test(l);
        return (
          (large ? null : first(cls, new RegExp(`(?<![\\w-])(?:[a-z0-9-]+:)*text-(?:${plain})(?![\\w-])`))) ??
          first(l, new RegExp(`(?<![\\w-])color\\s*:\\s*var\\(--(?:${plain})\\)`))
        );
      },
    },

    // --- Content and voice
    {
      id: 'long-caps', level: 'WARN', files: PROSE,
      says: kit.caps === 'none' ? 'No capitals typed into text. Real acronyms in running text, like "AI", are fine.' : 'All caps only for one or two words. Anything longer is sentence case.',
      test: (l, ctx) =>
        ctx.inCode ? null : first(textOf(l), kit.caps === 'none' ? /\b[A-Z]{3,}(?:\s+[A-Z]{3,})+\b/ : /\b[A-Z][A-Z'’]+(?:\s+[A-Z][A-Z'’]+){2,}\b/),
    },
    {
      id: 'exclamation', level: 'WARN', files: PROSE,
      says: 'Plain, short, declarative. No exclamation marks.',
      test: (l, ctx) => (ctx.inCode ? null : first(textOf(l), /[A-Za-z][^.!?<>{}`]{0,40}!(?=\s|$|["'”’)])/)),
    },
    {
      id: 'emoji', level: 'WARN', files: PROSE,
      says: 'No emoji. The font\'s own arrows and shapes are fine.',
      // Arrows (U+2190–21FF) and geometric shapes (U+25A0–25FF) are the font's own glyphs.
      test: (l, ctx) => (ctx.inCode ? null : first(l, /(?![←-⇿■-◿©®™](?!️))\p{Extended_Pictographic}️?/u)),
    },

    // --- Images
    {
      id: 'image-filter', level: 'FAIL', files: ALL,
      says: 'An image keeps its own colors: no filter, tint or overlay.',
      test: (l) =>
        first(l, /(?<![\w-])filter\s*:\s*(?!\s|none)[^;]*(?:grayscale|sepia|blur|saturate|hue-rotate|brightness|contrast)\([^;]*/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*(?:grayscale|sepia|blur|saturate|hue-rotate|brightness|contrast)(?:-[\w[\]/.]+)?(?=\s)/),
    },
    {
      id: 'image-motion', level: 'FAIL', files: ALL,
      says: 'No parallax, zoom or pan. A hover may swap an image, never scale it.',
      test: (l) => first(classText(l), /(?<![\w-])(?:group-)?hover:scale-[\w[\].]+/) ?? first(l, /background-attachment\s*:\s*fixed/),
    },
    {
      id: 'img-alt', level: 'FAIL', files: MARKUP,
      says: 'Every image has alt text, or alt="" when it only repeats the text beside it.',
      whole: /<(?:img|Image|Picture)\b[^>]*>/g,
      test: (tag) => (/\balt\s*=/.test(tag) || /\{\.\.\./.test(tag) ? null : tag.slice(0, 60)),
    },
    {
      id: 'img-size', level: 'WARN', files: MARKUP,
      says: 'Give every image its width and height (or a ratio), so the page does not jump.',
      whole: /<img\b[^>]*>/g,
      test: (tag) => (/\bwidth\s*=/.test(tag) && /\bheight\s*=/.test(tag)) || /\{\.\.\./.test(tag) ? null : tag.slice(0, 60),
    },

    // --- Motion
    {
      id: 'endless-motion', level: 'WARN', files: ALL,
      says: 'Only the kit\'s activity indicators loop. Nothing else keeps moving.',
      test: (l) =>
        first(l, /animation(?:-iteration-count)?\s*:[^;]*\binfinite\b[^;]*/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*animate-(?:spin|ping|pulse|bounce)(?![\w-])/),
    },

    // --- States and accessibility
    {
      id: 'focus-hidden', level: 'FAIL', files: ALL,
      says: 'Never hide the focus ring.',
      test: (l) =>
        first(l, /(?<![\w-])outline\s*:\s*(?:none|0)\b[^;]*/) ??
        first(l, /outline-(?:width|style)\s*:\s*(?:0|none)\b/) ??
        first(classText(l), /(?<![\w-])(?:[a-z0-9-]+:)*outline-(?:none|hidden|0)(?![\w-])/),
    },
    {
      id: 'cursor-dropped', level: 'FAIL', files: ALL,
      says: 'A hand cursor on everything clickable.',
      test: (l) =>
        first(l, /(?:button|summary|label|(?<![\w-])a)\b[^{]*\{[^}]*cursor\s*:\s*(?:default|auto)/) ??
        (/<(?:button|a)\b/.test(l) ? first(classText(l), /(?<![\w-])cursor-(?:default|auto)(?![\w-])/) : null),
    },
    {
      id: 'new-tab-unannounced', level: 'WARN', files: MARKUP,
      says: 'A link that opens a new tab says "(opens in a new tab)" to screen readers.',
      whole: /<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>[\s\S]*?<\/a>/g,
      test: (tag) => (/opens in a new tab/i.test(tag) ? null : tag.slice(0, 60).replace(/\s+/g, ' ')),
    },

    // --- Icons
    {
      id: 'icon-font', level: 'FAIL', files: [...ALL, 'ts', 'tsx', 'js'],
      says: 'No icon font and no icon CDN. Icons are inline SVG (astro-icon, or the kit\'s own marks).',
      test: (l) =>
        first(l, /fonts\.googleapis\.com\/icon|material-icons|material-symbols-(?:outlined|rounded|sharp)\b|font-?awesome|\bclass=["'][^"']*\bfa[srlbd]?\s+fa-|bootstrap-icons|ionicons|cdn\.jsdelivr\.net\/npm\/[\w@-]*icons?/i),
    },

    // --- Plain CSS
    {
      id: 'three-value-box', level: 'WARN', files: ['css', 'astro'],
      says: 'Padding and margin take one, two or four values, never three.',
      test: (l) => first(l, /(?<![\w-])(?:padding|margin)\s*:\s*(?:[^\s;{}]+\s+){2}[^\s;{}]+\s*(?:!important)?\s*;/),
    },
  ].filter(Boolean);
}

// ---------------------------------------------------------------- files

const SOURCE_EXT = new Set(['.astro', '.css', '.md', '.mdx', '.html', '.ts', '.tsx', '.js', '.mjs']);
const SKIP_DIRS = new Set(['node_modules', 'dist']);

// A site without npm copies the kit's kit/ folder into its own. That folder is the kit's, not the
// site's, so it is not read: it is known by the stylesheet each kit keeps there, and how it opens.
const KIT_FOLDER_MARKS = {
  'theme.css': '/* Swiss Minimal theme kit',
  'verdigris.css': '/* Verdigris: the theme on top of Swiss Minimal',
  'kernel-mono.css': '/* Kernel Mono: the theme on top of Swiss Minimal',
};
const isKitFolder = (dir, names) =>
  Object.entries(KIT_FOLDER_MARKS).some(([f, mark]) => names.includes(f) && readFileSync(join(dir, f), 'utf8').startsWith(mark));

function walk(dir, out = []) {
  const names = readdirSync(dir);
  if (isKitFolder(dir, names)) return out;
  for (const name of names) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (SOURCE_EXT.has(extname(name))) out.push(p);
  }
  return out;
}

const kindOf = (file) => ({ mjs: 'js' })[extname(file).slice(1)] ?? extname(file).slice(1);

/** Blanks out comments, keeping every newline so line numbers hold. */
function stripComments(src, kind) {
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  let out = src.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (kind !== 'css') out = out.replace(/<!--[\s\S]*?-->/g, blank);
  if (['ts', 'tsx', 'js', 'astro'].includes(kind)) out = out.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, a) => a + blank(m.slice(a.length)));
  return out;
}

/** True when line i, or the line above it, keeps rule `id` on purpose with a reason. */
function allowed(lines, i, id) {
  for (const line of [lines[i], lines[i - 1]]) {
    const m = line?.match(/kit-allow:\s*([\w-]+(?:\s*,\s*[\w-]+)*)\s+[—–-]+\s*\S/);
    if (m && m[1].split(/\s*,\s*/).includes(id)) return true;
  }
  return false;
}

// ---------------------------------------------------------------- blog posts

/** A title as an address: "Why one typeface is enough" is why-one-typeface-is-enough. */
export const addressOf = (title) =>
  title.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

/** A one-line value from Markdown frontmatter, with its line; null when it isn't there. */
function frontmatter(lines, key) {
  if (lines[0]?.trim() !== '---') return null;
  for (let i = 1; i < lines.length && lines[i].trim() !== '---'; i++) {
    const v = lines[i].match(new RegExp(`^${key}:\\s*(.+?)\\s*$`))?.[1];
    if (!v) continue;
    if (/^[|>]/.test(v)) return null; // a value on the lines below
    const quoted = v.match(/^"((?:[^"\\]|\\.)*)"/)?.[1].replace(/\\(.)/g, '$1') ?? v.match(/^'((?:[^']|'')*)'/)?.[1].replace(/''/g, "'");
    return { value: quoted ?? v.replace(/\s+#.*$/, ''), line: i };
  }
  return null;
}

// ---------------------------------------------------------------- the check

/**
 * Checks the site at `root` against `kitName`'s rules.
 * Returns { kit, files, findings }, each finding { level, id, file, line, note, says }.
 */
export function check(root, kitName = 'swiss-minimal') {
  const kit = KITS[kitName];
  if (!kit) throw new Error(`No such kit: ${kitName}`);
  const rules = rulesFor(kit);
  const findings = [];
  const add = (level, id, file, line, note, says) => findings.push({ level, id, file, line, note, says });

  const srcDir = existsSync(join(root, 'src')) ? join(root, 'src') : root;
  const files = walk(srcDir);

  for (const file of files) {
    const kind = kindOf(file);
    const rel = relative(root, file);
    const raw = readFileSync(file, 'utf8');
    const rawLines = raw.split('\n');
    const text = stripComments(raw, kind);
    const lines = text.split('\n');

    // Where each line sits: frontmatter, a <script>, an <svg>, a code block. Frontmatter and
    // scripts hold logic, so only the class and icon rules read them.
    let inFrontmatter = ['astro', 'md', 'mdx'].includes(kind) && lines[0]?.trim() === '---';
    let inScript = false, inSvg = false, inCode = false;
    lines.forEach((l, i) => {
      if (i > 0 && inFrontmatter && l.trim() === '---') { inFrontmatter = false; return; }
      if (/<script\b(?![^>]*\/>)/.test(l)) inScript = true;
      if (/<svg\b(?![^>]*\/>)/.test(l)) inSvg = true;
      if (/^\s*(```|~~~)/.test(l)) inCode = !inCode;
      if (/<(?:pre|code)\b/.test(l)) inCode = true;
      const ctx = { inSvg, inCode };
      const logic = inFrontmatter || inScript || ['ts', 'tsx', 'js'].includes(kind);
      for (const r of rules) {
        if (r.whole || !r.files.includes(kind)) continue;
        if (logic && !['tailwind-palette', 'icon-font', 'second-family'].includes(r.id)) continue;
        const note = r.test(l, ctx);
        if (note && !allowed(rawLines, i, r.id)) add(r.level, r.id, rel, i + 1, note, r.says);
      }
      if (/<\/script>/.test(l)) inScript = false;
      if (/<\/svg>/.test(l)) inSvg = false;
      if (/<\/(?:pre|code)>/.test(l)) inCode = false;
    });

    for (const r of rules) {
      if (!r.whole || !r.files.includes(kind)) continue;
      for (const m of text.matchAll(r.whole)) {
        const line = text.slice(0, m.index).split('\n').length;
        const note = r.test(m[0]);
        if (note && !allowed(rawLines, line - 1, r.id)) add(r.level, r.id, rel, line, note, r.says);
      }
    }

    if (/[/\\]pages[/\\]/.test(file)) {
      for (const once of kit.onePerPage) {
        const hits = [...text.matchAll(once.pattern)];
        if (hits.length > 1) {
          const line = text.slice(0, hits[1].index).split('\n').length;
          if (!allowed(rawLines, line - 1, once.id)) add('FAIL', once.id, rel, line, `${hits.length} on this page`, once.says);
        }
      }
    }
  }

  // ---- the project as a whole
  const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : null);
  const project = (level, id, file, note, says) => add(level, id, file, 0, note, says);
  const pkgName = `@agentic-design-kits/${kitName}`;
  const pkgText = read('package.json');
  const pkg = JSON.parse(pkgText ?? '{}');
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };

  // The Astro setup (USING.md, "A new Astro site") is checked only on an Astro site. A site on
  // any other stack links the kit's plain CSS and scripts, and the Astro rules don't apply to it.
  const configFile = ['astro.config.mjs', 'astro.config.ts', 'astro.config.js', 'astro.config.mts', 'astro.config.cjs'].find((f) => read(f) !== null);
  const isAstro = Boolean(configFile || deps.astro);

  // A site with no package.json has no npm: it copies the kit (USING.md, "Any stack").
  if (pkgText !== null && !deps[pkgName] && pkg.name !== pkgName)
    project('WARN', 'no-kit', 'package.json', `${pkgName} is not a dependency.`, 'Install the kit from npm (USING.md, "A new Astro site", step 3).');

  let up = resolve(root), nvmrc = false;
  for (let i = 0; i < 4 && !nvmrc; i++, up = resolve(up, '..')) nvmrc = existsSync(join(up, '.nvmrc'));
  if (pkgText !== null && !nvmrc) project('WARN', 'nvmrc', '.', 'No .nvmrc.', 'Write down the Node version: node --version > .nvmrc');

  const config = configFile ? read(configFile) : '';
  const astroMajor = Number(String(deps.astro ?? '').match(/\d+/)?.[0] ?? 0);
  if (isAstro && configFile && astroMajor >= 7 && !/compressHTML\s*:\s*true/.test(config))
    project('WARN', 'compress-html', configFile, 'Astro 7 or later without compressHTML: true.', 'Words beside links and inline code can run together (USING.md, "A new Astro site", step 2).');
  if (isAstro && configFile && files.some((f) => /\.mdx?$/.test(f)) && !/theme\s*:\s*['"]css-variables['"]/.test(config))
    project('FAIL', 'code-theme', configFile, 'Markdown without shikiConfig: { theme: \'css-variables\' }.', 'Code blocks get the highlighter\'s own colors and background, not the kit\'s.');

  // A post is a Markdown file with a title, in a folder named blog or posts. Its address is its
  // `slug` when it has one, or its file name (the folder's name for an index.md). Outside Astro,
  // static site generators drop a date from the front of the file name, so it doesn't count.
  for (const f of files) {
    const rel = relative(root, f);
    if (!/\.mdx?$/.test(f) || !/(?:^|[/\\])(?:blog|posts)[/\\]/.test(rel)) continue;
    const lines = readFileSync(f, 'utf8').split(/\r?\n/);
    const title = frontmatter(lines, 'title');
    const want = title && addressOf(title.value);
    if (!want) continue;
    const name = basename(f, extname(f));
    if (name === 'index' && /^(?:blog|posts)$/.test(basename(dirname(f)))) continue; // the blog's own index
    const slug = frontmatter(lines, 'slug');
    const file = name === 'index' ? basename(dirname(f)) : name;
    const has = slug ? basename(slug.value) : isAstro ? file : file.replace(/^\d{4}-\d{2}-\d{2}-/, '');
    const { line } = slug ?? title;
    if (has.normalize('NFD').replace(/\p{M}/gu, '') !== want && !allowed(lines, line, 'post-address'))
      add('FAIL', 'post-address', rel, line + 1, `${has}, for "${title.value}": ${want}`, 'A post\'s address is its full title. Rename the file, and redirect the old address if it was live.');
  }

  const css = files.filter((f) => f.endsWith('.css')).map((f) => [f, readFileSync(f, 'utf8')]);
  if (isAstro && css.length && !css.some(([, s]) => s.includes(`${pkgName}/tailwind.css`) || s.includes(`${pkgName}/theme.css`)))
    project('FAIL', 'kit-css', '.', `No stylesheet imports ${pkgName}/tailwind.css.`, `One stylesheet starts with @import "${pkgName}/tailwind.css".`);
  for (const [f, s] of css)
    if (/@import\s+["']tailwindcss["']/.test(s))
      project('FAIL', 'double-tailwind', relative(root, f), '@import "tailwindcss" beside the kit.', 'The kit\'s tailwind.css already imports Tailwind; a second import doubles it.');

  // An Astro site serves public/; a plain one may keep its favicon at the root, beside its pages.
  const faviconFile = ['public/favicon.svg', 'favicon.svg'].find((f) => read(f) !== null);
  const favicon = faviconFile ? read(faviconFile) : null;
  if (favicon === null) project('FAIL', 'favicon', isAstro ? 'public' : '.', isAstro ? 'No public/favicon.svg.' : 'No favicon.svg.', 'Draw one as Favicon in DESIGN.md describes.');
  else if (/path\s*\{\s*fill:\s*#000;?\s*\}/i.test(favicon) || /astro/i.test(favicon))
    project('FAIL', 'favicon', faviconFile, 'Still the starter\'s Astro logo.', 'Draw the site\'s own as Favicon in DESIGN.md describes.');
  else if (/\brx=|border-radius|Gradient/.test(favicon))
    project('FAIL', 'favicon', faviconFile, 'Rounded or with a gradient.', 'Square corners, no gradient.');

  const agents = read('AGENTS.md') ?? read('CLAUDE.md');
  const inKitRepo = String(deps[pkgName] ?? '').startsWith('file:'); // the kits' own demos
  if (agents !== null && !inKitRepo && !agents.includes(pkgName) && pkg.name !== pkgName && !agents.includes(kit.title))
    project('WARN', 'agents-md', 'AGENTS.md', 'AGENTS.md does not name the kit.', 'Add the part in USING.md ("A new Astro site", step 10, or "Any stack"), so the next agent reads the rules.');

  const pages = isAstro ? files.filter((f) => /[/\\]pages[/\\].*\.(astro|mdx?)$/.test(f)) : [];
  const hasLayout = (s) => /<(?:BaseLayout|[A-Z]\w*Layout)\b|^layout:\s*\S/m.test(s);
  for (const p of pages) {
    const src = readFileSync(p, 'utf8');
    if (/\bexport\s+(?:const|async function|function)\s+(?:GET|POST)\b/.test(src)) continue;
    const viaImport = [...src.matchAll(/import\s+\w+\s+from\s+['"](\.[^'"]+\.astro)['"]/g)].some((m) => {
      const f = join(p, '..', m[1]);
      return existsSync(f) && hasLayout(readFileSync(f, 'utf8'));
    });
    if (!hasLayout(src) && !viaImport)
      project('WARN', 'no-layout', relative(root, p), 'Not built on a layout.', 'Build pages on BaseLayout, or a site layout around it.');
  }

  const order = { FAIL: 0, WARN: 1 };
  findings.sort((a, b) => order[a.level] - order[b.level] || a.id.localeCompare(b.id) || a.file.localeCompare(b.file) || a.line - b.line);
  return { kit: kitName, files: files.length, findings };
}

// ---------------------------------------------------------------- the command

/** Runs the check from the command line for one kit, prints the report and sets the exit code. */
export function main(kitName, argv = process.argv.slice(2)) {
  const kit = KITS[kitName];
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(`Checks a site built with ${kit.title} against the kit's rules.\n\n  ${kitName}-check [site-dir] [--json]\n\nFAIL breaks a rule; WARN is a strong default or a guess. Exits 1 when anything FAILs.\nTo keep a line on purpose: /* kit-allow: <id> — <reason> */ on it or the line above.`);
    return;
  }
  const root = argv.find((a) => !a.startsWith('-')) ?? '.';
  if (!existsSync(root)) {
    console.error(`No such folder: ${root}`);
    process.exitCode = 2;
    return;
  }
  // A Verdigris or Kernel Mono site has Swiss Minimal installed too, so swiss-minimal-check is
  // there as well. Run in such a site, it checks against the site's own kit, and says so.
  if (kitName === 'swiss-minimal') {
    let deps = {};
    try {
      const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
      deps = { ...pkg.dependencies, ...pkg.devDependencies };
    } catch {}
    const other = ['verdigris', 'kernel-mono'].find((k) => deps[`@agentic-design-kits/${k}`]);
    if (other) {
      if (!argv.includes('--json')) console.log(`This is a ${KITS[other].title} site: checking it against ${KITS[other].title}'s rules (npx ${other}-check).`);
      kitName = other;
    }
  }
  const { files, findings } = check(root, kitName);
  const fails = findings.filter((f) => f.level === 'FAIL').length;
  const warns = findings.length - fails;

  if (argv.includes('--json')) {
    console.log(JSON.stringify({ kit: kitName, files, fails, warns, findings }, null, 2));
  } else {
    let group = '';
    for (const f of findings) {
      if (`${f.level} ${f.id}` !== group) console.log(`\n${f.level} ${f.id}: ${f.says}`);
      group = `${f.level} ${f.id}`;
      console.log(`  ${f.line ? `${f.file}:${f.line}` : f.file}  ${f.note}`);
    }
    console.log(`\n${KITS[kitName].title} check: ${fails} FAIL, ${warns} WARN in ${files} files.`);
    if (fails) console.log('Fix every FAIL and run it again. A line kept on purpose takes /* kit-allow: <id> — <reason> */.');
  }
  process.exitCode = fails ? 1 : 0;
}
