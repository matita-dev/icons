/* The .d.ts files are part of the public contract: compile test/types/usage.tsx against the built package, installed
   as an app would see it, under each way TypeScript resolves imports. skipLibCheck stays off so a broken .d.ts fails. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { join } from 'node:path';

const run = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');
const MODES = [['node10', 'esnext'], ['node16', 'node16'], ['nodenext', 'nodenext'], ['bundler', 'esnext']];

/* The app sits inside the repo so React's types resolve from node_modules; the package is linked into its own
   node_modules because node10 has no other way to find it. */
async function app(t) {
  const dir = await mkdtemp(join(root, 'test', 'types', '.app-'));
  const link = join(dir, 'node_modules', '@matita', 'icons');
  await mkdir(join(dir, 'node_modules', '@matita'), { recursive: true });
  await symlink(root, link, 'junction');
  t.after(async () => { await rm(link, { force: true, recursive: false }).catch(() => {}); await rm(dir, { recursive: true, force: true }); });
  await copyFile(join(root, 'test', 'types', 'usage.tsx'), join(dir, 'usage.tsx'));
  return dir;
}

async function compile(dir, moduleResolution, module) {
  const config = join(dir, `tsconfig.${moduleResolution}.json`);
  await writeFile(config, JSON.stringify({
    compilerOptions: { strict: true, jsx: 'react-jsx', noEmit: true, skipLibCheck: false, moduleResolution, module, target: 'es2022', lib: ['es2022', 'dom'], types: [] },
    files: ['usage.tsx']
  }));
  await run(process.execPath, [tsc, '-p', config], { cwd: dir }).catch(e => assert.fail(`${moduleResolution}:\n${e.stdout || e.message}`));
}

test('types resolve and check under every module resolution mode', async t => {
  const dir = await app(t);
  // wait for every compiler before failing: Windows cannot delete the folder while one still runs in it
  const failed = (await Promise.allSettled(MODES.map(([r, m]) => compile(dir, r, m)))).find(x => x.status === 'rejected');
  if (failed) throw failed.reason;
});

test('every typed entry in package.json is imported by the types test', async () => {
  const { exports } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const usage = await readFile(join(root, 'test', 'types', 'usage.tsx'), 'utf8');
  for (const [entry, target] of Object.entries(exports))
    if (target.types) assert.ok(usage.includes(`from '@matita/icons${entry.slice(1)}'`), `test/types/usage.tsx does not import ${entry}`);
});
