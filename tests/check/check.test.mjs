// Tests for the design check (check/check.mjs). Each test writes a small site to a temporary
// folder, runs the check on it and looks at what it found.
//   npm run test:check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { check } from '../../check/check.mjs';

const GOOD_FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24"/></svg>';

/** Writes `files` (path → text) as a site using `kit`, runs the check, and cleans up. */
function run(files, kit = 'swiss-minimal') {
  const root = mkdtempSync(join(tmpdir(), 'kit-check-'));
  const site = {
    'package.json': JSON.stringify({ dependencies: { astro: '^7.0.0', [`@agentic-design-kits/${kit}`]: '^2026.1203.0' } }),
    '.nvmrc': 'v24\n',
    'astro.config.mjs': "export default { compressHTML: true, markdown: { shikiConfig: { theme: 'css-variables' } } };",
    'AGENTS.md': `Uses @agentic-design-kits/${kit}.`,
    'public/favicon.svg': GOOD_FAVICON,
    'src/styles/global.css': `@import "@agentic-design-kits/${kit}/tailwind.css";\n`,
    ...files,
  };
  try {
    for (const [path, text] of Object.entries(site)) {
      if (text === null) continue;
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return check(root, kit).findings;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const ids = (findings, level) => [...new Set(findings.filter((f) => !level || f.level === level).map((f) => f.id))].sort();
const page = (body) => `---\nimport BaseLayout from '@agentic-design-kits/swiss-minimal/astro/BaseLayout.astro';\n---\n<BaseLayout title="T">\n${body}\n</BaseLayout>\n`;

test('a clean site has nothing to report', () => {
  const findings = run({
    'src/pages/index.astro': page(`
  <h1 class="display">Field notes</h1>
  <p class="lead">A plain line of text.</p>
  <p class="label muted">Archive</p>
  <span class="text-accent-text small">New</span>
  <img src="/a.jpg" alt="A field at dusk" width="800" height="600" />
  <a class="link" href="https://example.org" target="_blank">Elsewhere<span class="sr-only"> (opens in a new tab)</span></a>
  <pre><code>const ok = true;</code></pre>`),
    'src/styles/global.css': `@import "@agentic-design-kits/swiss-minimal/tailwind.css";\n.card { border-radius: 0; box-shadow: none; padding: 1rem 2rem; outline: 3px solid var(--accent); }\n.file-name { font-family: var(--font-mono); }\n`,
  });
  assert.deepEqual(findings, []);
});

test('the "Do not" list fails, in markup and in CSS', () => {
  const findings = run({
    'src/pages/index.astro': page(`
  <div class="rounded-lg shadow-md bg-gradient-to-r p-4 backdrop-blur">
    <h2 class="font-semibold text-gray-900">Title</h2>
    <p class="text-muted">Muted body copy.</p>
    <span class="text-accent small">Small accent</span>
    <span class="text-xs">Tiny</span>
    <img src="/a.jpg">
    <button class="focus:outline-none hover:scale-105">Go</button>
    <i class="fa fa-star"></i>
  </div>`),
    'src/styles/global.css': `@import "@agentic-design-kits/swiss-minimal/tailwind.css";
.a { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2); }
.b { border-radius: 8px; }
.c { background: linear-gradient(#fff, #eee); }
.d { font-family: Georgia, serif; font-weight: 600; font-size: 12px; }
a:focus { outline: none; }
.e img { filter: grayscale(1); }
`,
  });
  assert.deepEqual(ids(findings, 'FAIL'), [
    'accent-small-text', 'focus-hidden', 'glass', 'gradient', 'icon-font', 'image-filter', 'image-motion',
    'img-alt', 'muted-paragraph', 'rounded', 'second-family', 'shadow', 'tailwind-palette', 'tiny-text', 'weight',
  ]);
  const css = findings.filter((f) => f.file.endsWith('global.css')).map((f) => f.id);
  for (const id of ['shadow', 'rounded', 'gradient', 'second-family', 'weight', 'tiny-text', 'focus-hidden', 'image-filter']) assert.ok(css.includes(id), id);
});

test('defaults and guesses warn', () => {
  const findings = run({
    'src/pages/index.astro': page(`
  <h2>WELCOME TO OUR SITE!</h2>
  <span class="font-mono">12 items</span>
  <img src="/a.jpg" alt="">
  <a href="https://example.org" target="_blank">Elsewhere</a>
  <button class="animate-bounce rounded-full">Go 🚀</button>`),
    'src/styles/global.css': `@import "@agentic-design-kits/swiss-minimal/tailwind.css";\n.a { padding: 1rem 2rem 1rem; color: #333; }\n`,
  });
  assert.deepEqual(ids(findings, 'FAIL'), []);
  assert.deepEqual(ids(findings, 'WARN'), [
    'emoji', 'endless-motion', 'exclamation', 'img-size', 'long-caps', 'mono-outside-code', 'new-tab-unannounced', 'raw-color', 'round-mark', 'three-value-box',
  ]);
});

test('kit-allow keeps a line, with a reason', () => {
  const css = (note) => `@import "@agentic-design-kits/swiss-minimal/tailwind.css";\n${note}\n.avatar { border-radius: 8px; }\n`;
  assert.deepEqual(run({ 'src/styles/global.css': css('/* kit-allow: rounded — a person\'s photo, cropped as they asked */') }), []);
  assert.deepEqual(ids(run({ 'src/styles/global.css': css('/* kit-allow: rounded */') })), ['rounded'], 'no reason, no pass');
  assert.deepEqual(ids(run({ 'src/styles/global.css': css('/* kit-allow: shadow — wrong rule */') })), ['rounded'], 'only the rule named');
});

test('comments, scripts, code and the font\'s own glyphs are not read as design', () => {
  const findings = run({
    'src/pages/index.astro': page(`
  <!-- box-shadow: 0 0 4px red; THIS IS A COMMENT! -->
  <script is:inline type="application/ld+json" set:html={'{}'} />
  <p>Next →, then ▶ and ■.</p>
  <pre><code>WHY NOT THIS!</code></pre>
  <script>
    el.className = 'rounded-lg';
  </script>`),
  });
  assert.deepEqual(findings, []);
});

test('the project: favicon, stylesheet, config, layout', () => {
  const findings = run({
    'public/favicon.svg': '<svg><style>path { fill: #000; } @media (prefers-color-scheme: dark) { path { fill: #FFF; } }</style></svg>',
    'src/styles/global.css': '@import "tailwindcss";\n',
    'astro.config.mjs': 'export default {};',
    '.nvmrc': null,
    'src/pages/index.astro': '<h1>Hi</h1>',
    'src/content/post.md': '# A post',
  });
  assert.deepEqual(ids(findings, 'FAIL'), ['code-theme', 'double-tailwind', 'favicon', 'kit-css']);
  assert.deepEqual(ids(findings, 'WARN'), ['compress-html', 'no-layout', 'nvmrc']);
});

test('Verdigris: its weights, its floor, no capitals, one plate', () => {
  const body = `
  <h2 class="font-light uppercase">Title</h2>
  <p class="font-bold text-sm">Bold and small</p>
  <span class="text-copper">Small copper</span>
  <div class="plate">One</div><div class="plate">Two</div>`;
  const findings = run({ 'src/pages/index.astro': page(body) }, 'verdigris');
  assert.deepEqual(ids(findings, 'FAIL'), ['accent-small-text', 'capitals', 'one-plate', 'tiny-text', 'weight']);
  assert.ok(!findings.some((f) => f.note === 'font-light'), 'light is one of Verdigris\'s weights');
  // The same page in Swiss Minimal: capitals are fine there, and light is not.
  const swiss = run({ 'src/pages/index.astro': page(body) });
  assert.ok(!ids(swiss).includes('capitals'));
  assert.ok(swiss.some((f) => f.id === 'weight' && f.note === 'font-light'));
});

test('Kernel Mono: monospace everywhere, 800 for headings, one slab hero', () => {
  const findings = run({
    'src/pages/index.astro': page(`
  <SlabHero title="A" />
  <SlabHero title="B" />
  <h2 class="font-extrabold font-mono">Title</h2>
  <p class="font-bold">Bold</p>`),
  }, 'kernel-mono');
  assert.deepEqual(ids(findings, 'FAIL'), ['one-slab-hero', 'weight']);
  assert.deepEqual(findings.filter((f) => f.id === 'weight').map((f) => f.note), ['font-bold']);
  assert.ok(!ids(findings).includes('mono-outside-code'));
});

test('a plain site, with no Astro and no Tailwind, is not held to the Astro setup', () => {
  // No package.json, no astro.config, pages that are plain HTML with no layout, and the kit's
  // own kit/ folder copied in beside them (it is the kit's, so it is not read).
  const root = mkdtempSync(join(tmpdir(), 'kit-check-'));
  const site = {
    'index.html': `<!doctype html>
<html lang="en">
<head>
  <link rel="stylesheet" href="swiss-minimal/kit/theme.css">
  <link rel="stylesheet" href="styles/site.css">
</head>
<body>
  <h1 class="display">Field notes</h1>
  <p class="lead">A plain line of text.</p>
  <script type="module" src="swiss-minimal/kit/panel.js"></script>
</body>
</html>
`,
    'about.md': '# About\n\nA page in Markdown, for a static site generator.\n',
    'styles/site.css': '.hero { padding: 3rem 0; }\n',
    'favicon.svg': GOOD_FAVICON,
    'swiss-minimal/kit/theme.css': '/* Swiss Minimal theme kit: plain CSS, no framework needed. */\n.toast { box-shadow: 0 2px 8px #000; border-radius: 8px; }\n',
    'swiss-minimal/kit/panel.js': 'el.className = "rounded-lg";\n',
  };
  try {
    for (const [path, text] of Object.entries(site)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    assert.deepEqual(check(root).findings, []);

    // The design rules still hold in plain HTML and CSS.
    writeFileSync(join(root, 'styles/site.css'), '.card { border-radius: 8px; }\n');
    rmSync(join(root, 'favicon.svg'));
    assert.deepEqual(ids(check(root).findings, 'FAIL'), ['favicon', 'rounded']);

    // A package.json makes it an npm site: the kit should be installed, and the Node version kept.
    writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies: { vite: '^7.0.0' } }));
    assert.deepEqual(ids(check(root).findings, 'WARN'), ['no-kit', 'nvmrc']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('astro in package.json, with no config file, is an Astro site', () => {
  const findings = run({
    'astro.config.mjs': null,
    'src/styles/global.css': '.a { padding: 1rem; }\n',
    'src/pages/index.astro': '<h1>Hi</h1>',
  });
  assert.deepEqual(ids(findings, 'FAIL'), ['kit-css']);
  assert.deepEqual(ids(findings, 'WARN'), ['no-layout']);
});

test('a blog post\'s address is its full title', () => {
  const post = (title, more = '') => `---\ntitle: ${title}\n${more}---\n\nText.\n`;
  const at = (files, other) => run({ ...files, ...other }).filter((f) => f.id === 'post-address').map((f) => f.file);

  assert.deepEqual(at({
    'src/content/blog/why-one-typeface-is-enough.md': post('Why one typeface is enough'),
    'src/content/blog/images-are-content-not-filler.mdx': post("'Images are content, not filler'"),
    'src/content/blog/dont-touch-the-cafe-2-0.md': post('"Don’t touch the café: 2.0" # a note'),
    'src/content/blog/its-a-folder/index.md': post("'It''s a folder'"),
    'src/content/blog/x.md': post('Named by its slug', 'slug: named-by-its-slug\n'),
    'src/content/blog/kept.md': post('An address kept on purpose # kit-allow: post-address — linked from print'),
    'src/content/work/short.md': post('Not a blog post'),
    'src/pages/blog/index.md': post('Everything we wrote'),
  }), []);

  const [short] = run({ 'src/content/blog/one-typeface.md': post('Why one typeface is enough') }).filter((f) => f.id === 'post-address');
  assert.equal(short.level, 'FAIL');
  assert.equal(short.line, 2);
  assert.match(short.note, /why-one-typeface-is-enough$/);
  assert.equal(at({ 'src/content/blog/a-long-title.md': post('A long title', 'slug: long\n') }).length, 1);

  // A date in front of the name is part of the address in Astro, and dropped by other generators.
  const dated = { 'src/posts/2026-12-26-a-long-title.md': post('A long title') };
  assert.equal(at(dated).length, 1);
  assert.deepEqual(at(dated, { 'astro.config.mjs': null, 'package.json': '{}' }), []);
});
