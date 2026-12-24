// Packs each kit into the file that is published to npm: swiss-minimal.tgz
// (@agentic-design-kits/swiss-minimal), verdigris.tgz (@agentic-design-kits/verdigris) and
// kernel-mono.tgz (@agentic-design-kits/kernel-mono). The release script attaches them all to the GitHub Release, and the Publish workflow
// (.github/workflows/publish.yml) packs them again from the tag and publishes them to npm. See
// "Releases" in TOOLING.md.
//   npm run pack -- --tag v2026.11.10            writes every file to ./packed
//   npm run pack -- --tag v2026.11.10 --out dir  writes them somewhere else
//
// Each file holds what the kit's package.json lists under "files", plus its README and the
// license. Each kit's README here is its kit/README.md, written for someone installing the
// package: it is the page npmjs.com shows. The READMEs at the repository's root and in
// verdigris/ and kernel-mono/ are about the repository, and their links only work there. The version is the release's date, and Verdigris's and Kernel Mono's copies depend on the Swiss Minimal
// of the same release, so one install brings Swiss Minimal with it. To try the files in a site before they are
// published, install them together: npm install ./swiss-minimal.tgz ./verdigris.tgz (or ./kernel-mono.tgz)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const swissMinimal = '@agentic-design-kits/swiss-minimal';

/** Each kit's file name, its folder in the repository, and its README in that folder. */
const kits = [
  { file: 'swiss-minimal', dir: '.', readme: 'kit/README.md' },
  { file: 'verdigris', dir: 'verdigris', readme: 'kit/README.md' },
  { file: 'kernel-mono', dir: 'kernel-mono', readme: 'kit/README.md' },
];

/**
 * A release tag as a package version: v2026.11.08 is 2026.1108.0, and v2026.11.08.2 (a second
 * release that day) is 2026.1108.1. Month and day share the middle number, so the last one can
 * count the day's releases: npm takes three numbers, and reads anything after a hyphen as
 * coming before the plain version, not after it.
 */
export function versionFor(tag: string): string {
  const [year, month, day, nth = 1] = tag.replace(/^v/, '').split('.').map(Number);
  if (![year, month, day, nth].every(Number.isInteger) || nth < 1) throw new Error(`Not a release tag: ${tag}`);
  return `${year}.${month * 100 + day}.${nth - 1}`;
}

/**
 * Each package's llms.txt lists its files for agents, by path. A path that is not in the package
 * stops the pack, so the index can't fall behind. A path that starts with ../swiss-minimal/ is
 * Swiss Minimal's package, installed beside the kit's, and is looked up in the repository.
 */
function checkIndex(stage: string, file: string) {
  const index = readFileSync(join(stage, 'llms.txt'), 'utf8');
  const paths = [...index.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((p) => !/^https?:/.test(p));
  const missing = paths.filter((p) => !existsSync(p.startsWith('../swiss-minimal/') ? join(repoRoot, p.slice('../swiss-minimal/'.length)) : join(stage, p)));
  if (missing.length) throw new Error(`${file}: llms.txt lists files that are not in the package: ${missing.join(', ')}`);
}

/** Writes each kit's .tgz for the release `tag` into `out`, and returns their paths. */
export function packKits(tag: string, out: string): string[] {
  const version = versionFor(tag);
  mkdirSync(out, { recursive: true });
  return kits.map(({ file, dir, readme }) => {
    const from = join(repoRoot, dir);
    const stage = mkdtempSync(join(tmpdir(), `pack-${file}-`));
    try {
      const pkg = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8'));
      for (const entry of pkg.files) cpSync(join(from, entry), join(stage, entry), { recursive: true });
      cpSync(join(from, readme), join(stage, 'README.md'));
      // A README copied in with a folder above moves to the top, so there is only one.
      if (readme !== 'README.md') rmSync(join(stage, readme), { force: true });
      cpSync(join(repoRoot, 'LICENSE'), join(stage, 'LICENSE'));
      checkIndex(stage, file);
      // What only makes sense inside the repository stays out of the packed package.json.
      // "private" is there so that `npm publish` in the repository itself is refused.
      delete pkg.private;
      delete pkg.workspaces;
      delete pkg.scripts;
      delete pkg.overrides;
      pkg.version = version;
      // In the repository this is a link to the folder above; a site gets the same release.
      if (pkg.dependencies?.[swissMinimal]) pkg.dependencies[swissMinimal] = version;
      writeFileSync(join(stage, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
      const packed = execFileSync('npm', ['pack', '--silent', '--pack-destination', stage], { cwd: stage, encoding: 'utf8' }).trim();
      const path = join(out, `${file}.tgz`);
      renameSync(join(stage, packed), path);
      return path;
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  });
}

// Run on its own: `npm run pack -- --tag v2026.11.10`.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (name: string) => {
    const i = process.argv.indexOf(name);
    return i === -1 ? undefined : process.argv[i + 1];
  };
  const tag = arg('--tag');
  if (!tag) {
    console.error('Give the release tag the files are for: npm run pack -- --tag v2026.11.10');
    process.exit(1);
  }
  const out = resolve(arg('--out') ?? join(repoRoot, 'packed'));
  for (const file of packKits(tag, out)) console.log(file);
}
