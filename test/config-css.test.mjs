import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { configToCss, rootAttrs, modeScript } from '../src/config-css.js';
import * as built from '../dist/esm/config-css.js';

const quiet = () => {};
const css = (c, o) => configToCss(c, { warn: quiet, ...o });

/* Specificity as [ids, classes/attributes/pseudo-classes, elements]; :where counts 0, :not and :is count their argument. */
function spec(sel) {
  let a = 0, b = 0, c = 0;
  const s = sel.replace(/:where\([^)]*\)/g, '').replace(/:(not|is)\(([^)]*)\)/g, (_, __, arg) => { const [x, y, z] = spec(arg); a += x; b += y; c += z; return ''; });
  a += (s.match(/#[\w-]+/g) || []).length;
  b += (s.match(/\[[^\]]*\]|\.[\w-]+|:(?!:)[\w-]+/g) || []).length;
  c += (s.replace(/\[[^\]]*\]/g, '').match(/(^|[\s>+~,])[a-zA-Z][\w-]*/g) || []).length;
  return [a, b, c];
}
const gt = (x, y) => x[0] !== y[0] ? x[0] > y[0] : x[1] !== y[1] ? x[1] > y[1] : x[2] > y[2];
const rules = text => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sels: m[1].split(',').map(x => x.trim()), body: m[2] }));

test('no output for unset fields', () => {
  assert.equal(css({}), '');
  assert.equal(css(), '');
  assert.equal(css(null), '');
  assert.equal(css({ look: { mode: 'pencil' }, icons: { size: 20 }, labels: { close: 'x' } }), '');
  assert.equal(css({ theme: { tokens: {}, modes: { ink: {} } } }), '');
  assert.deepEqual(rootAttrs({}), {});
  assert.deepEqual(rootAttrs({ icons: { size: 20 } }), {});
  assert.equal(modeScript({ look: { mode: 'pencil' } }), '');
  assert.equal(modeScript({}), '');
});

test('output is stable: sorted names, fixed block order, no timestamp, same for the same input', () => {
  const a = { theme: { tokens: { '--z': '1', '--a': '2' }, modes: { blueprint: { '--q': '3' }, ink: { '--m': '4' } } }, durations: { slow: 500, fast: 100 } };
  const b = { durations: { fast: 100, slow: 500 }, theme: { modes: { ink: { '--m': '4' }, blueprint: { '--q': '3' } }, tokens: { '--a': '2', '--z': '1' } } };
  assert.equal(css(a), css(b));
  assert.equal(css(a), css(a));
  assert.equal(css(a), [
    ':root:root,:root [data-mode]{--a:2;--z:1}',
    ':root:root:not([data-mode]),:root:root[data-mode="ink"],:root:root [data-mode="ink"]{--m:4}',
    ':root:root[data-mode="blueprint"],:root:root [data-mode="blueprint"]{--q:3}',
    ':root:root{--dur-fast:100ms;--dur-slow:500ms}', ''].join('\n'));
  assert.doesNotMatch(css(a), /\d{4}-\d\d-\d\d|!important/);
});

test('a :root override beats the palette blocks in all three modes, with no !important', () => {
  const out = css({ theme: { tokens: { '--blue-500': '#123456' }, modes: { pencil: { '--blue-500': '#654321' } } } });
  const mine = rules(out);
  assert.ok(mine.length === 2);
  const palette = ['colors', 'effects', 'pencil', 'blueprint'].map(n => `../ui/src/tokens/${n}.css`).filter(existsSync)
    .flatMap(f => rules(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
    .filter(r => /--[\w-]+\s*:/.test(r.body)).flatMap(r => r.sels).filter(s => /^(:root|\[data-mode="\w+"\])$/.test(s) || /^\[data-mode="\w+"\]$/.test(s));
  if (existsSync('../ui/src/tokens/colors.css')) assert.ok(palette.length >= 3, 'found the palette selectors');
  const top = palette.map(spec).reduce((m, s) => (gt(s, m) ? s : m), [0, 0, 0]);
  for (const sel of mine[0].sels) assert.ok(gt(spec(sel), top), `${sel} must outweigh a palette block`);
  for (const sel of mine[1].sels) for (const g of mine[0].sels) assert.ok(gt(spec(sel), spec(g)), `${sel} must outweigh the all-modes block`);
  // each of the three modes has a selector that matches html with that mode (or none, for ink) and one for a wrapper inside it
  for (const m of ['ink', 'pencil', 'blueprint']) {
    const o = css({ theme: { modes: { [m]: { '--x': '1' } } } });
    assert.match(o, new RegExp(`:root:root\\[data-mode="${m}"\\]`));
    assert.match(o, new RegExp(`:root:root \\[data-mode="${m}"\\]`));
  }
  assert.match(css({ theme: { modes: { ink: { '--x': '1' } } } }), /:root:root:not\(\[data-mode\]\)/);
});

test('later layers win; invalid or unsafe values are left out and reported', () => {
  assert.match(css([{ theme: { tokens: { '--a': '1' } } }, { theme: { tokens: { '--a': '2' } } }]), /--a:2/);
  const seen = [];
  const out = configToCss({ theme: { tokens: { '--ok': '#fff', '--bad': 'red}body{display:none', '--c': 'x/*y', 'nope': '1' } } }, { warn: m => seen.push(...m) });
  assert.equal(out, ':root:root,:root [data-mode]{--ok:#fff}\n');
  assert.ok(seen.some(m => m.includes('--bad')) && seen.some(m => m.includes('--c')) && seen.some(m => m.includes('nope')));
  assert.equal(css({ theme: { tokens: { '--u': 'url(a.png)' } } }), '');
});

test('injection: no breakout through names or values, and prototype keys never reach the output', () => {
  const evil = JSON.parse('{"theme":{"tokens":{"__proto__":"x","constructor":"y","--a}body{x:y":"1","--b":"</style><script>alert(1)</script>","--c":"1;--d:2","--e":"}","--f":"a/*b","--g":"x\\\\9","--ok":"1px"},"modes":{"__proto__":{"--z":"1"},"pencil":{"--p":"red;}"}}},"durations":{"__proto__":5,"fast":"1;}"}}');
  const seen = [];
  const out = configToCss(evil, { warn: m => seen.push(...m) });
  assert.equal(out, ':root:root,:root [data-mode]{--ok:1px}\n');
  assert.doesNotMatch(out, /style|script|body|alert|__proto__|constructor/);
  assert.ok(seen.length >= 6);
  assert.equal(({}).x, undefined);
  assert.equal(Object.keys(rootAttrs(JSON.parse('{"__proto__":{"look":{"mode":"pencil"}},"look":{"mode":"</script>","grid":"dots;"}}'))).length, 0);
  assert.equal(modeScript({ look: { mode: 'system', systemModes: { light: '");alert(1);("', dark: 'pencil' } } }).includes('alert'), false);
  assert.equal(configToCss('nope', { warn: quiet }), '');
  assert.equal(configToCss([null, 5, [], { theme: 7 }], { warn: quiet }), '');
});

test('rootAttrs: only set fields, fixed key order, system mode follows prefersDark', () => {
  const c = { motion: 'reduced', look: { lettering: 'plain', grid: 'dots', mode: 'system' } };
  assert.deepEqual(Object.keys(rootAttrs(c)), ['data-mode', 'data-grid', 'data-lettering', 'data-motion']);
  assert.deepEqual(rootAttrs(c), { 'data-mode': 'ink', 'data-grid': 'dots', 'data-lettering': 'type', 'data-motion': 'reduced' });
  assert.equal(rootAttrs(c, { prefersDark: true })['data-mode'], 'blueprint');
  assert.equal(rootAttrs({ look: { mode: 'system', systemModes: { dark: 'pencil' } } }, { prefersDark: true })['data-mode'], 'pencil');
  assert.equal(rootAttrs({ look: { mode: 'blueprint', lettering: 'hand' } })['data-lettering'], 'hand');
  assert.deepEqual(rootAttrs([{ look: { mode: 'ink' } }, { look: { mode: 'pencil' } }]), { 'data-mode': 'pencil' });
});

test('modeScript: only for system, built from fixed values', () => {
  const s = modeScript({ look: { mode: 'system', systemModes: { light: 'pencil' } } });
  assert.match(s, /prefers-color-scheme: dark/);
  assert.match(s, /"blueprint":"pencil"\)$/);
  assert.doesNotThrow(() => new Function(s));
});

test('server-safe: no window, document or matchMedia is touched, and the built entry matches', () => {
  const had = ['window', 'document', 'matchMedia'].filter(k => k in globalThis);
  assert.deepEqual(had, [], 'run with no browser globals');
  const c = { look: { mode: 'system', grid: 'lines' }, theme: { tokens: { '--a': '1' } } };
  assert.equal(built.configToCss(c), configToCss(c));
  assert.deepEqual(built.rootAttrs(c), rootAttrs(c));
  assert.equal(built.modeScript(c), modeScript(c));
  const src = readFileSync(new URL('../src/config-css.js', import.meta.url), 'utf8');
  const code = src.slice(src.indexOf('const SAFE_VALUE'), src.indexOf('export function modeScript')).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(code, /\b(window|document|localStorage|navigator|matchMedia)\b/);
});

/* Balanced-brace check over generated CSS: every rule is `sel{decls}` with no stray braces, brackets, parens or quotes. */
function wellFormed(text) {
  let depth = 0, q = '';
  const st = [];
  for (const ch of text) {
    if (q) { if (ch === q) q = ''; continue; }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '(' || ch === '[') st.push(ch);
    else if (ch === ')' || ch === ']') { if (!st.length) return false; st.pop(); }
    else if (ch === '{') { if (depth || st.length) return false; depth++; }
    else if (ch === '}') { if (!depth || st.length) return false; depth--; }
  }
  return !depth && !q && !st.length;
}

test('unbalanced brackets and quotes are dropped, one warning each, the rest still emit', () => {
  const bad = ['(', ')', '[', ']', '"', "'", 'a)', 'rgb(1,2', '"abc', "it's", 'a]', '(]', '\\', 'x\\', 'a /* b', '*/'];
  for (const v of bad) {
    const seen = [];
    const out = configToCss({ theme: { tokens: { '--a': v, '--blue-500': '#123456' } }, durations: { base: 77 } }, { warn: m => seen.push(...m) });
    assert.equal(seen.length, 1, `one warning for ${JSON.stringify(v)}`);
    assert.doesNotMatch(out, /--a:/);
    assert.match(out, /--blue-500:#123456/);
    assert.match(out, /--dur-base:77ms/);
    assert.ok(wellFormed(out), `parseable for ${JSON.stringify(v)}: ${out}`);
  }
});

test('balanced values still pass: font stacks, calc, nested functions', () => {
  const out = css({ theme: { tokens: { '--f': '"Inter", \'Segoe UI\', sans-serif', '--c': 'calc((1px + 2px) * 3)', '--g': 'rgb(1 2 3 / 50%)' } } });
  assert.match(out, /--f:"Inter", 'Segoe UI', sans-serif/);
  assert.match(out, /--c:calc\(\(1px \+ 2px\) \* 3\)/);
  assert.match(out, /--g:rgb\(1 2 3 \/ 50%\)/);
  assert.ok(wellFormed(out));
});

test('values may not load external resources: url(), image-set(), @import, expression()', () => {
  for (const v of ['url(https://x.test/a.png)', 'url(a.png)', 'URL( "a.png" )', 'url (a.png)', 'image-set("a.png" 1x)', '@import "x"', 'expression(alert(1))']) {
    const seen = [];
    const out = configToCss({ theme: { tokens: { '--a': v, '--b': '1px' } } }, { warn: m => seen.push(...m) });
    assert.equal(seen.length, 1, v);
    assert.doesNotMatch(out, /--a:/);
    assert.match(out, /--b:1px/);
  }
});
