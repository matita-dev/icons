import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { defineMatita, resolveConfig, resolveMode, validateConfig, CONFIG_DEFAULTS } from '../src/config.js';
import { DEFAULTS } from '../src/render.js';
import * as built from '../dist/esm/config.js';

const quiet = () => {};
const r = (c, o = {}) => resolveConfig(c, { warn: quiet, ...o });

test('resolveConfig({}) equals the defaults, and the defaults match what the icons do today', () => {
  assert.deepEqual(r({}), CONFIG_DEFAULTS);
  assert.deepEqual(r(), CONFIG_DEFAULTS);
  assert.deepEqual(r(null), CONFIG_DEFAULTS);
  assert.equal(CONFIG_DEFAULTS.icons.size, DEFAULTS.size);
  assert.equal(CONFIG_DEFAULTS.icons.strokeWidth, DEFAULTS.strokeWidth);
  assert.equal(CONFIG_DEFAULTS.icons.color, DEFAULTS.color);
  assert.equal(CONFIG_DEFAULTS.look.mode, 'system');
});

test('resolveConfig returns a fresh object: changing it never changes the defaults', () => {
  const a = r({});
  a.look.mode = 'pencil'; a.theme.tokens['--x'] = '1'; a.labels.close = 'Z';
  assert.equal(CONFIG_DEFAULTS.look.mode, 'system');
  assert.deepEqual(CONFIG_DEFAULTS.theme.tokens, {});
  assert.equal(r({}).labels.close, 'Close');
});

test('defineMatita returns the object it was given', () => {
  const c = { look: { mode: 'ink' } };
  assert.equal(defineMatita(c), c);
});

test('precedence: each later layer wins for mode, lineWeight, icon size and a component default', () => {
  const layers = [
    { look: { mode: 'ink', lineWeight: 1.2 }, icons: { size: 18 }, components: { Button: { variant: 'secondary', size: 'sm' } } },   // config
    { look: { mode: 'pencil', lineWeight: 1.5 }, icons: { size: 20 }, components: { Button: { variant: 'ghost' } } },                // provider props
    { look: { mode: 'blueprint' }, icons: { size: 24 } }                                                                              // nested provider
  ];
  const at = n => r(layers.slice(0, n));
  assert.deepEqual([at(0).look.mode, at(0).look.lineWeight, at(0).icons.size, at(0).components.Button], ['system', 1, 16, undefined]);
  assert.deepEqual([at(1).look.mode, at(1).look.lineWeight, at(1).icons.size, at(1).components.Button.variant], ['ink', 1.2, 18, 'secondary']);
  assert.deepEqual([at(2).look.mode, at(2).look.lineWeight, at(2).icons.size, at(2).components.Button.variant], ['pencil', 1.5, 20, 'ghost']);
  assert.deepEqual([at(3).look.mode, at(3).look.lineWeight, at(3).icons.size], ['blueprint', 1.5, 24]);  // lineWeight left out above: lower layer stays
  assert.equal(at(3).components.Button.size, 'sm');                                                       // merged per key, not replaced
});

test('precedence: undefined and null layers are skipped, and an invalid value falls back to the layer below, not the default', () => {
  const out = r([{ look: { roughness: 0.4 } }, undefined, null, { look: { roughness: 'loose', mode: 'ink' } }]);
  assert.equal(out.look.roughness, 0.4);
  assert.equal(out.look.mode, 'ink');
});

test('token and alias maps merge across layers; glyph data is replaced whole', () => {
  const glyph = n => ({ name: 'x', ink: [['M0 0', n]], dot: '' });
  const out = r([
    { theme: { tokens: { '--a': '1', '--b': '2' }, modes: { ink: { '--c': '3' } } }, icons: { aliases: { cog: 'settings-2' }, replace: { search: glyph(1) } } },
    { theme: { tokens: { '--b': '9' }, modes: { ink: { '--d': '4' }, pencil: { '--e': '5' } } }, icons: { aliases: { gear: 'settings' }, replace: { search: glyph(2) } } }
  ]);
  assert.deepEqual(out.theme.tokens, { '--a': '1', '--b': '9' });
  assert.deepEqual(out.theme.modes, { ink: { '--c': '3', '--d': '4' }, pencil: { '--e': '5' } });
  assert.deepEqual(out.icons.aliases, { cog: 'settings-2', gear: 'settings' });
  assert.deepEqual(out.icons.replace.search.ink, [['M0 0', 2]]);
});

test('out-of-range numbers clamp', () => {
  const out = r({ look: { roughness: 5, lineWeight: 0.1, texture: -2 }, icons: { rough: 9 }, durations: { fast: 50 } });
  assert.deepEqual([out.look.roughness, out.look.lineWeight, out.look.texture, out.icons.rough], [1, 0.5, 0, 1]);
  assert.equal(out.durations.fast, 50);
  assert.equal(r({ look: { lineWeight: 99 } }).look.lineWeight, 3);
});

test('unknown or invalid values fall back to the default and are reported once each', () => {
  const bad = { look: { mode: 'sepia', grid: 'dotted', hand: 'wild', lettering: 'x' }, motion: 'fast', drawOnMount: 'yes', icons: { size: -1, mirror: 'maybe', pencil: 'x', titlePolicy: 'y', fallback: 3 } };
  const got = [];
  const out = resolveConfig([bad, bad], { warn: m => got.push(...m) });
  assert.deepEqual(out, CONFIG_DEFAULTS);
  assert.equal(new Set(got).size, got.length, 'no message twice');
  for (const f of ['look.mode', 'look.grid', 'look.hand', 'look.lettering', 'motion', 'drawOnMount', 'icons.size', 'icons.mirror', 'icons.pencil', 'icons.titlePolicy', 'icons.fallback']) assert.ok(got.some(m => m.startsWith(f + ':')), f);
  assert.equal(validateConfig(bad).length, got.length);
});

test('unknown keys, unknown mode names, unknown labels and parts, and malformed token names are reported and dropped', () => {
  const c = { lok: {}, look: { colour: 1 }, theme: { tokens: { blue: '#00f', '--ok': '#fff', '--n': 4 }, modes: { sepia: {} } }, labels: { closee: 'x', close: 'Chiudi' }, parts: { nope: 'x', close: 'x' }, icons: { aliases: { a: 1 } } };
  const got = validateConfig(c);
  for (const m of ['unknown lok', 'unknown look.colour', 'unknown theme.modes.sepia', 'unknown labels.closee', 'unknown parts.nope']) assert.ok(got.includes(m), m);
  assert.ok(got.some(m => m.includes('"blue" is not a custom property')));
  assert.ok(got.includes('theme.tokens.--n: invalid value'));
  const out = r(c);
  assert.deepEqual(out.theme.tokens, { '--ok': '#fff' });
  assert.equal(out.labels.close, 'Chiudi');
  assert.deepEqual(out.icons.aliases, {});
});

test('a non-object config is reported and ignored', () => {
  assert.deepEqual(validateConfig('ink'), ['config must be an object']);
  assert.deepEqual(r('ink'), CONFIG_DEFAULTS);
});

test('a valid config produces no messages', () => {
  assert.deepEqual(validateConfig({ look: { mode: 'pencil', systemModes: { dark: 'pencil' } }, motion: 'off', theme: { tokens: { '--x': '1' } }, icons: { mirror: true, fallback: 'circle' }, components: { Button: { size: 'sm' } } }), []);
});

test('default warning prints each distinct message once, and nothing in production', () => {
  const calls = []; const orig = console.warn; console.warn = (...a) => calls.push(a.join(' '));
  try {
    resolveConfig({ look: { mode: 'unique-a' } }); resolveConfig({ look: { mode: 'unique-a' } });
    assert.equal(calls.length, 1);
    assert.match(calls[0], /^\[matita\] config: look\.mode/);
    const env = process.env.NODE_ENV; process.env.NODE_ENV = 'production';
    try { resolveConfig({ look: { mode: 'unique-b' } }); } finally { process.env.NODE_ENV = env; }
    assert.equal(calls.length, 1);
  } finally { console.warn = orig; }
});

test("mode 'system' resolves through systemModes; a fixed mode ignores the preference", () => {
  const sys = r({});
  assert.equal(resolveMode(sys), 'ink');
  assert.equal(resolveMode(sys, false), 'ink');
  assert.equal(resolveMode(sys, true), 'blueprint');
  const custom = r({ look: { systemModes: { dark: 'pencil' } } });
  assert.equal(resolveMode(custom, true), 'pencil');
  assert.equal(resolveMode(custom, false), 'ink');
  assert.equal(resolveMode(r({ look: { mode: 'pencil' } }), true), 'pencil');
});

test('config module has no imports (so no React) and stays small', async () => {
  const src = await readFile(new URL('../src/config.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /^\s*import\s|\brequire\(|import\(|from\s+['"]react/m);
  const min = (await import('esbuild')).transformSync(src, { minify: true, format: 'esm' }).code;
  const gz = gzipSync(min).length;
  assert.ok(gz < 3500, `gzip ${gz} B`);
});

test('the built dist/esm/config.js (the @matita/icons/config entry) matches the source API', () => {
  assert.deepEqual(Object.keys(built).sort(), ['CONFIG_DEFAULTS', 'DURATION_KEYS', 'GRIDS', 'HANDS', 'LABEL_KEYS', 'LETTERINGS', 'MODES', 'MODE_CHOICES', 'MOTIONS', 'PART_KEYS', 'TITLE_POLICIES', 'defineMatita', 'resolveConfig', 'resolveMode', 'validateConfig']);
  assert.deepEqual(built.resolveConfig({}, { warn: quiet }), CONFIG_DEFAULTS);
});

test('a value that cannot be turned into a string warns instead of throwing', () => {
  const msgs = validateConfig({ look: { mode: Object.create(null) } });
  assert.equal(msgs.length, 1);
  assert.match(msgs[0], /^look\.mode: "object" is not one of/);
  assert.equal(r({ look: { mode: Object.create(null) } }).look.mode, 'system');
  assert.doesNotThrow(() => r({ motion: Symbol('x'), look: { grid: () => {} } }));
});

test('__proto__, constructor and prototype keys are ignored in every user map, and reported', () => {
  const evil = JSON.parse('{"__proto__":{"ink":[["M0 0",1]]},"constructor":"x","prototype":"y"}');
  const cfg = {
    icons: { aliases: evil, replace: JSON.parse('{"__proto__":{"ink":[["M0 0",1]]},"constructor":{"ink":[]}}') },
    theme: { tokens: evil, modes: { ink: evil } },
    components: JSON.parse('{"__proto__":{"a":1},"constructor":{"a":1},"Button":{"__proto__":1,"size":"sm"}}'),
    labels: evil, parts: evil, durations: JSON.parse('{"__proto__":5,"fast":10}')
  };
  const out = r(cfg);
  assert.equal(Object.getPrototypeOf(out.icons.replace), Object.prototype);
  assert.deepEqual(out.icons.replace, {});
  assert.deepEqual(out.icons.aliases, {});
  assert.equal(Object.getPrototypeOf(out.durations), Object.prototype);
  assert.equal(out.durations.fast, 10);
  assert.deepEqual(out.components, { Button: { size: 'sm' } });
  assert.equal(out.labels.constructor, Object.prototype.constructor);
  assert.equal({}.ink, undefined);
  const msgs = validateConfig(cfg);
  for (const p of ['icons.aliases', 'icons.replace', 'theme.tokens', 'components', 'components.Button', 'labels', 'parts', 'durations']) {
    assert.ok(msgs.some(m => m.startsWith(p + '.') && m.endsWith('unsafe key ignored')), p);
  }
});

test('the unsafe-key warning prints once by default', () => {
  const calls = []; const orig = console.warn; console.warn = (...a) => calls.push(a.join(' '));
  try {
    const c = { icons: { aliases: JSON.parse('{"__proto__":"x"}') } };
    resolveConfig(c); resolveConfig(c);
    assert.equal(calls.filter(m => m.includes('unsafe key')).length, 1);
  } finally { console.warn = orig; }
});

test('icons.size, icons.strokeWidth and durations have an upper bound: clamped with a warning', () => {
  const cfg = { icons: { size: 1e308, strokeWidth: 500 }, durations: { fast: 1e9, base: 100 } };
  const out = r(cfg);
  assert.equal(out.icons.size, 1024);
  assert.equal(out.icons.strokeWidth, 24);
  assert.equal(out.durations.fast, 60000);
  assert.equal(out.durations.base, 100);
  const msgs = validateConfig(cfg);
  assert.equal(msgs.length, 3);
  assert.ok(msgs.every(m => /above the maximum/.test(m)));
  assert.deepEqual(validateConfig({ icons: { size: 1024, strokeWidth: 24 }, durations: { slow: 60000 } }), []);
});

test('icons.replace checks the shape of a glyph, not only that ink is an array', () => {
  const ok = { name: 'x', ink: [['M0 0L1 1', 1.2]], dot: '' };
  assert.deepEqual(validateConfig({ icons: { replace: { a: ok, b: { ink: [] }, c: { ink: [['M0 0']] } } } }), []);
  const bad = {
    notString: { ink: [[1, 1]] },
    notPair: { ink: ['M0 0'] },
    badWidth: { ink: [['M0 0', 'x']] },
    nanWidth: { ink: [['M0 0', NaN]] },
    badDot: { ink: [], dot: 5 },
    badName: { ink: [], name: {} },
    noInk: { name: 'x' },
    inkString: { ink: 'M0 0' }
  };
  const msgs = validateConfig({ icons: { replace: bad } });
  assert.equal(msgs.length, Object.keys(bad).length);
  assert.deepEqual(Object.keys(r({ icons: { replace: { ...bad, a: ok } } }).icons.replace), ['a']);
});
