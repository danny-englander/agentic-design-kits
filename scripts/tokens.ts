// Writes the token block of kit/theme.css from tokens.json, so tokens.json is the one place a
// token's value lives. Change a value there, then run this.
//   npm run tokens           rewrite the block in kit/theme.css
//   npm run tokens:check     only compare; exit 1 if kit/theme.css is out of date (CI runs this)
// It writes everything between the two marker comments below, and nothing else in the file.
// It also checks that fonts.css's --font-sans matches tokens.json: that one token stays in
// fonts.css, so a kit built on this one can swap the typeface with the file that loads it.
// More under "Tokens" in AGENTS.md.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const tokensPath = `${root}tokens.json`;
const cssPath = `${root}kit/theme.css`;
const fontsPath = `${root}kit/fonts.css`;

export const START = '/* ---------- Tokens (generated: edit tokens.json, then `npm run tokens`) ---------- */';
export const END = '/* ---------- End of generated tokens ---------- */';

type Themed = { light: string; dark: string };
type Token = { name: string; value: string | number | Themed; usage?: string };
type Accent = { id: string; default?: boolean; tokens?: Record<string, Themed> };
type Tokens = {
  color: { accents?: Accent[]; tokens: Token[] };
  type: { families: Record<string, string>; tokens: Token[] };
  spacing: { tokens: Token[] };
  radius: { tokens: Token[] };
};

const isThemed = (v: Token['value']): v is Themed => typeof v === 'object' && v !== null;

// "{ink}" is a reference to another token: in CSS, var(--ink), so it follows that token
// through every theme and accent.
const css = (v: string | number) => String(v).replace(/^\{([a-z0-9-]+)\}$/, 'var(--$1)');

// A short note from the token's usage: its first sentence, and while that runs long, cut
// before a parenthesis, then a semicolon, a colon, a comma, keeping at least a few words.
// The full text stays in tokens.json.
function note(usage?: string): string {
  if (!usage) return '';
  let s = usage.split(/(?<=\.)\s/)[0].replace(/\.$/, '');
  for (const mark of [' (', '; ', ': ', ', ']) {
    if (s.length <= 60) break;
    const at = s.indexOf(mark, 12);
    if (at > 0) s = s.slice(0, at);
  }
  return s.replaceAll('*/', '');
}

function line(name: string, value: string | number, usage?: string): string {
  const decl = `  --${name}: ${css(value)};`;
  const n = note(usage);
  return n ? `${decl.padEnd(34)} /* ${n} */` : decl;
}

function block(selector: string, lines: string[], indent = ''): string {
  return [`${indent}${selector} {`, ...lines.map((l) => indent + l), `${indent}}`].join('\n');
}

// The three selectors for a dark set: by system preference unless the page forces light,
// and by data-theme="dark". The same values go in both, as the browser can't share them.
function dark(scope: string, lines: string[]): string {
  return [
    '@media (prefers-color-scheme: dark) {',
    block(`${scope}:not([data-theme="light"])`, lines, '  '),
    '}',
    block(`${scope}[data-theme="dark"]`, lines),
  ].join('\n');
}

export function generate(t: Tokens): string {
  const colors = t.color.tokens;
  const light: string[] = [];
  const darkLines: string[] = [];
  for (const tok of colors) {
    if (!isThemed(tok.value)) throw new Error(`color token ${tok.name} needs a light and a dark value`);
    light.push(line(tok.name, tok.value.light, tok.usage));
    // Only what changes in dark: a token whose dark value is the same text as its light one
    // (a hex, or a reference that resolves per theme) needs no second line.
    if (tok.value.dark !== tok.value.light) darkLines.push(`  --${tok.name}: ${css(tok.value.dark)};`);
  }
  light.push(`  --font-mono: ${t.type.families.mono};`);
  const plain = (group: Token[]) => group.map((tok) => {
    if (isThemed(tok.value)) throw new Error(`${tok.name}: only color tokens change with the theme`);
    return line(tok.name, tok.value, tok.usage);
  });
  const out = [
    START,
    '/* Every value here comes from tokens.json, where each token\'s full usage note is. CI fails',
    '   if this block and tokens.json differ. Hand-written tokens follow the block. */',
    block(':root', [
      ...light,
      '',
      '  /* Type */',
      ...plain(t.type.tokens),
      '',
      '  /* Spacing and layout */',
      ...plain(t.spacing.tokens),
      '',
      '  /* Radius */',
      ...plain(t.radius.tokens),
      '  color-scheme: light;',
    ]),
    dark(':root', [...darkLines, '  color-scheme: dark;']),
  ];

  // Each accent but the default replaces only its own tokens; the default's values are the
  // color tokens above, used when data-accent is missing too.
  for (const accent of t.color.accents ?? []) {
    if (accent.default || !accent.tokens) continue;
    const scope = `:root[data-accent="${accent.id}"]`;
    const entries = Object.entries(accent.tokens);
    out.push(
      '',
      `/* Accent: ${accent.id}. The other tokens stay. */`,
      block(scope, entries.map(([name, v]) => `  --${name}: ${css(v.light)};`)),
      dark(scope, entries.map(([name, v]) => `  --${name}: ${css(v.dark)};`)),
    );
  }
  out.push(END);
  return out.join('\n');
}

export function splice(file: string, generated: string): string {
  const a = file.indexOf(START);
  const b = file.indexOf(END);
  if (a < 0 || b < a) throw new Error(`kit/theme.css needs the two marker comments:\n${START}\n${END}`);
  return file.slice(0, a) + generated + file.slice(b + END.length);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check');
  const tokens: Tokens = JSON.parse(readFileSync(tokensPath, 'utf8'));
  const problems: string[] = [];

  const fonts = readFileSync(fontsPath, 'utf8');
  const sans = fonts.match(/--font-sans:\s*([^;]+);/)?.[1].trim();
  if (sans !== tokens.type.families.sans) {
    problems.push(`kit/fonts.css sets --font-sans to ${sans ?? 'nothing'}, but tokens.json's type.families.sans is ${tokens.type.families.sans}. Change fonts.css to match.`);
  }

  const before = readFileSync(cssPath, 'utf8');
  const after = splice(before, generate(tokens));
  if (after !== before) {
    if (check) problems.push('kit/theme.css\'s token block does not match tokens.json. Run `npm run tokens` and commit the result.');
    else { writeFileSync(cssPath, after); console.log('Wrote the token block in kit/theme.css.'); }
  } else if (!check) console.log('kit/theme.css already matches tokens.json.');

  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  if (check) console.log('kit/theme.css and kit/fonts.css match tokens.json.');
}
