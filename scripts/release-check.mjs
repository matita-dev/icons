#!/usr/bin/env node
/* Pre-tag release check: package version, lockfile, top CHANGELOG heading must agree, and the README set.png ?v= too while the README shows that image.
   With --prev=<dir> (or MATITA_PREV_DIR), the folder of the previous published package (npm pack, unpacked; the one holding package.json),
   it also fails when something public the previous release had is gone: an `exports` entry, an export name of the main, react, shadcn or
   engine entry, a glyph or reserved field in icons.json. Needs both dist/ folders built. Adding things is always fine.
   Usage: node scripts/release-check.mjs [package-dir] [--prev=<previous-package-dir>]   (default: the icons/ folder this script lives in) */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const prevArg = (args.find(a => a.startsWith('--prev=')) || '').slice(7) || process.env.MATITA_PREV_DIR || '';
const root = resolve(args.find(a => !a.startsWith('--')) || join(dirname(fileURLToPath(import.meta.url)), '..'));
const failures = [];
const fail = msg => failures.push(msg);
const read = file => {
  try { return readFileSync(join(root, file), 'utf8'); }
  catch { fail(`${file}: cannot read it`); return null; }
};
const json = file => {
  const text = read(file);
  if (text === null) return null;
  try { return JSON.parse(text); } catch { fail(`${file}: not valid JSON`); return null; }
};

const pkg = json('package.json');
const version = pkg && pkg.version;
if (pkg && !/^\d+\.\d+\.\d+$/.test(version || '')) fail(`package.json: version "${version}" is not x.y.z`);

// Lockfile: top-level "version" and packages[""].version
const lock = json('package-lock.json');
if (lock && version) {
  if (lock.version !== version) fail(`package-lock.json: top-level version is ${lock.version}, package.json says ${version}`);
  const inner = lock.packages && lock.packages[''] && lock.packages[''].version;
  if (inner !== version) fail(`package-lock.json: packages[""].version is ${inner}, package.json says ${version}`);
}

// CHANGELOG: first "## x.y.z" heading must match and carry a real date
const changelog = read('CHANGELOG.md');
if (changelog !== null && version) {
  const heading = changelog.split(/\r?\n/).find(l => /^## /.test(l));
  if (!heading) fail('CHANGELOG.md: no "## x.y.z" heading found');
  else {
    const m = heading.match(/^## (\S+)(?:\s+[—–-]+\s+(.*))?$/);
    const headVersion = m && m[1];
    const date = m && (m[2] || '').trim();
    if (headVersion !== version) fail(`CHANGELOG.md: top heading is "${heading}", expected version ${version}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) fail(`CHANGELOG.md: top heading "${heading}" has no YYYY-MM-DD date (not "unreleased")`);
  }
}

// README: set.png cache-busting query (only checked while the README shows the image)
const readme = read('README.md');
if (readme !== null && version) {
  const found = [...readme.matchAll(/set\.png\?v=([^\s)"'&]+)/g)].map(m => m[1]);
  for (const v of found) if (v !== version) fail(`README.md: set.png?v=${v} differs from package version ${version} (bump it after the site deploy, RELEASING.md step 13)`);
}

// Nothing public removed since the previous release (only when a previous package folder is given)
if (prevArg) {
  const prev = resolve(prevArg);
  if (!existsSync(join(prev, 'package.json'))) fail(`--prev: no package.json in ${prev}`);
  else {
    const prevPkg = JSON.parse(readFileSync(join(prev, 'package.json'), 'utf8'));
    for (const key of Object.keys(prevPkg.exports || {})) if (!(pkg && pkg.exports && key in pkg.exports)) fail(`exports: "${key}" was in ${prevPkg.version} and is gone`);
    const names = async (dir, file) => {
      const full = join(dir, file);
      return existsSync(full) ? Object.keys(await import(pathToFileURL(full).href)) : null;
    };
    for (const file of ['dist/esm/index.js', 'dist/react/index.js', 'dist/react/shadcn.js', 'dist/esm/engine.js']) {
      const before = await names(prev, file), now = await names(root, file);
      if (!before) continue;
      if (!now) { fail(`${file}: exists in ${prevPkg.version}, not built here (run npm run build)`); continue; }
      const gone = before.filter(n => !now.includes(n));
      if (gone.length) fail(`${file}: ${gone.length} export(s) removed since ${prevPkg.version}: ${gone.slice(0, 8).join(', ')}${gone.length > 8 ? ', ...' : ''}`);
    }
    const old = join(prev, 'dist/icons.json'), cur = join(root, 'dist/icons.json');
    if (existsSync(old) && existsSync(cur)) {
      const a = JSON.parse(readFileSync(old, 'utf8')), b = JSON.parse(readFileSync(cur, 'utf8'));
      const gone = Object.keys(a).filter(k => !(k in b) && !(k in (b.aliases || {}))); // a renamed glyph lives on as an alias
      if (gone.length) fail(`dist/icons.json: ${gone.length} key(s) removed since ${prevPkg.version}: ${gone.slice(0, 8).join(', ')}${gone.length > 8 ? ', ...' : ''}`);
      const goneAlias = Object.keys(a.aliases || {}).filter(k => !(k in (b.aliases || {})));
      if (goneAlias.length) fail(`icons.json aliases: ${goneAlias.length} removed since ${prevPkg.version}: ${goneAlias.slice(0, 8).join(', ')}`);
    }
    console.log(`release-check: compared exports with ${prevPkg.version}`);
  }
}

if (failures.length) {
  console.error(`release-check FAILED (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`release-check OK: ${version} (package, lockfile, CHANGELOG, README image if present)`);
