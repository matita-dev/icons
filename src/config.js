/* The one config object for @matita/icons and @matita/ui: defaults, defineMatita, resolveConfig.
   Plain data and functions, no React and no DOM, so it runs on the server, in a build step and in a static page.
   A field left out means "today's behaviour"; the one exception is look.mode, which defaults to 'system'. */

export const MODES = ['ink', 'pencil', 'blueprint'];
export const MODE_CHOICES = ['ink', 'pencil', 'blueprint', 'system'];
export const GRIDS = ['none', 'lines', 'dots'];
export const HANDS = ['sketchy', 'clean', 'auto'];
export const LETTERINGS = ['hand', 'plain'];
export const MOTIONS = ['full', 'reduced', 'off'];
export const TITLE_POLICIES = ['decorative', 'require'];
export const LABEL_KEYS = ['close', 'dismiss', 'remove', 'breadcrumb', 'trendUp', 'trendDown', 'trendFlat', 'info', 'success', 'warning', 'error'];
export const PART_KEYS = ['close', 'check', 'chevronDown', 'chevronLeft', 'chevronRight', 'info', 'success', 'warning', 'error', 'empty'];
export const DURATION_KEYS = ['fast', 'base', 'slow', 'draw'];

/** Every field with its default. An empty config resolves to exactly this. */
export const CONFIG_DEFAULTS = {
  look: { mode: 'system', systemModes: { light: 'ink', dark: 'blueprint' }, grid: 'none', hand: 'auto', roughness: 1, lineWeight: 1, texture: 1, lettering: 'hand' },
  motion: 'full',
  drawOnMount: false,
  durations: { fast: 120, base: 200, slow: 420, draw: 900 },
  theme: { tokens: {}, modes: {} },
  icons: { size: 16, strokeWidth: 1.6, color: 'currentColor', pencil: 'auto', rough: 0, seed: 0, mirror: 'auto', aliases: {}, replace: {}, fallback: false, titlePolicy: 'decorative' },
  components: {},
  labels: { close: 'Close', dismiss: 'Dismiss', remove: 'Remove', breadcrumb: 'Breadcrumb', trendUp: 'Up', trendDown: 'Down', trendFlat: 'No change', info: 'Information', success: 'Success', warning: 'Warning', error: 'Error' },
  parts: { close: 'x', check: 'check', chevronDown: 'chevron-down', chevronLeft: 'chevron-left', chevronRight: 'chevron-right', info: 'info', success: 'circle-check', warning: 'triangle-alert', error: 'circle-alert', empty: 'inbox' }
};

const KEYS = {
  top: ['look', 'motion', 'drawOnMount', 'durations', 'theme', 'icons', 'components', 'labels', 'parts'],
  look: ['mode', 'systemModes', 'grid', 'hand', 'roughness', 'lineWeight', 'texture', 'lettering'],
  theme: ['tokens', 'modes'],
  icons: ['size', 'strokeWidth', 'color', 'pencil', 'rough', 'seed', 'mirror', 'aliases', 'replace', 'fallback', 'titlePolicy']
};

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isLeaf = v => isObj(v) && Array.isArray(v.ink);   /* a glyph's data is one value, never merged */
const BAD = ['__proto__', 'constructor', 'prototype'];   /* keys never copied out of a user map */
const glyph = v => isLeaf(v) && v.ink.every(p => Array.isArray(p) && typeof p[0] === 'string' && (p[1] === undefined || Number.isFinite(p[1]))) && [v.name, v.dot].every(x => x === undefined || typeof x === 'string');
const TOKEN = /^--[A-Za-z][\w-]*$/;

/** Returns the config unchanged; it exists so an editor types the object you write. */
export const defineMatita = config => config;

/* Checks one layer: clamps numbers into range, drops values that are not allowed (the layer below, or the default, then applies)
   and reports each problem once in `w`. Returns a plain object holding only the fields that were valid. */
function sanitize(c, w) {
  const out = {};
  if (!isObj(c)) { if (c != null) w.push('config must be an object'); return out; }
  const known = (o, list, path) => { for (const k of Object.keys(o)) if (!list.includes(k)) w.push(`unknown ${path ? path + '.' : ''}${k}`); };
  const oneOf = (v, list, path) => (list.includes(v) ? v : (w.push(`${path}: "${typeof v === 'string' ? v.slice(0, 40) : typeof v}" is not one of ${list.join(', ')}`), undefined));
  const num = (v, lo, hi, path) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : (w.push(`${path}: expected a finite number`), undefined));
  const cap = (v, hi, path) => (v > hi ? (w.push(`${path}: ${v} is above the maximum ${hi}, using ${hi}`), hi) : v);
  const bool = (v, path) => (typeof v === 'boolean' ? v : (w.push(`${path}: expected true or false`), undefined));
  const map = (v, path, ok, keys) => {
    if (!isObj(v)) { w.push(`${path}: expected an object`); return undefined; }
    const m = {};
    for (const [k, x] of Object.entries(v)) {
      if (BAD.includes(k)) w.push(`${path}.${k}: unsafe key ignored`);
      else if (keys && !keys.includes(k)) w.push(`unknown ${path}.${k}`);
      else if (x === undefined) continue;
      else if (!ok(x, k)) w.push(`${path}.${k}: invalid value`);
      else m[k] = x;
    }
    return m;
  };
  const put = (o, k, v) => { if (v !== undefined) o[k] = v; };
  const str = x => typeof x === 'string';
  known(c, KEYS.top, '');

  if (c.look !== undefined) {
    const l = c.look, o = {};
    if (!isObj(l)) w.push('look: expected an object');
    else {
      known(l, KEYS.look, 'look');
      if (l.mode !== undefined) put(o, 'mode', oneOf(l.mode, MODE_CHOICES, 'look.mode'));
      if (l.systemModes !== undefined) {
        const s = map(l.systemModes, 'look.systemModes', x => MODES.includes(x), ['light', 'dark']);
        if (s && Object.keys(s).length) o.systemModes = s;
      }
      if (l.grid !== undefined) put(o, 'grid', oneOf(l.grid, GRIDS, 'look.grid'));
      if (l.hand !== undefined) put(o, 'hand', oneOf(l.hand, HANDS, 'look.hand'));
      if (l.roughness !== undefined) put(o, 'roughness', num(l.roughness, 0, 1, 'look.roughness'));
      if (l.lineWeight !== undefined) put(o, 'lineWeight', num(l.lineWeight, 0.5, 3, 'look.lineWeight'));
      if (l.texture !== undefined) put(o, 'texture', num(l.texture, 0, 1, 'look.texture'));
      if (l.lettering !== undefined) put(o, 'lettering', oneOf(l.lettering, LETTERINGS, 'look.lettering'));
    }
    out.look = o;
  }
  if (c.motion !== undefined) put(out, 'motion', oneOf(c.motion, MOTIONS, 'motion'));
  if (c.drawOnMount !== undefined) put(out, 'drawOnMount', bool(c.drawOnMount, 'drawOnMount'));
  if (c.durations !== undefined) {
    out.durations = map(c.durations, 'durations', x => typeof x === 'number' && Number.isFinite(x) && x >= 0, DURATION_KEYS);
    for (const k in out.durations) out.durations[k] = cap(out.durations[k], 60000, 'durations.' + k);
  }

  if (c.theme !== undefined) {
    const t = c.theme, o = {};
    if (!isObj(t)) w.push('theme: expected an object');
    else {
      known(t, KEYS.theme, 'theme');
      const tokens = (v, path) => {
        const m = map(v, path, str) || {};
        for (const k of Object.keys(m)) if (!TOKEN.test(k)) { w.push(`${path}: "${k}" is not a custom property name (--name)`); delete m[k]; }
        return m;
      };
      if (t.tokens !== undefined) o.tokens = tokens(t.tokens, 'theme.tokens');
      if (t.modes !== undefined) {
        if (!isObj(t.modes)) w.push('theme.modes: expected an object');
        else {
          o.modes = {};
          for (const [m, v] of Object.entries(t.modes)) {
            if (!MODES.includes(m)) w.push(`unknown theme.modes.${m}`);
            else o.modes[m] = tokens(v, `theme.modes.${m}`);
          }
        }
      }
    }
    out.theme = o;
  }

  if (c.icons !== undefined) {
    const i = c.icons, o = {};
    if (!isObj(i)) w.push('icons: expected an object');
    else {
      known(i, KEYS.icons, 'icons');
      if (i.size !== undefined) put(o, 'size', typeof i.size === 'number' && Number.isFinite(i.size) && i.size > 0 ? cap(i.size, 1024, 'icons.size') : (w.push('icons.size: expected a number above 0'), undefined));
      if (i.strokeWidth !== undefined) put(o, 'strokeWidth', typeof i.strokeWidth === 'number' && Number.isFinite(i.strokeWidth) && i.strokeWidth > 0 ? cap(i.strokeWidth, 24, 'icons.strokeWidth') : (w.push('icons.strokeWidth: expected a number above 0'), undefined));
      if (i.color !== undefined) put(o, 'color', str(i.color) ? i.color : (w.push('icons.color: expected a string'), undefined));
      if (i.pencil !== undefined) put(o, 'pencil', i.pencil === 'auto' || typeof i.pencil === 'boolean' ? i.pencil : (w.push('icons.pencil: expected true, false or "auto"'), undefined));
      if (i.rough !== undefined) put(o, 'rough', num(i.rough, 0, 1, 'icons.rough'));
      if (i.seed !== undefined) put(o, 'seed', typeof i.seed === 'number' && Number.isFinite(i.seed) ? i.seed : (w.push('icons.seed: expected a finite number'), undefined));
      if (i.mirror !== undefined) put(o, 'mirror', i.mirror === 'auto' || typeof i.mirror === 'boolean' ? i.mirror : (w.push('icons.mirror: expected true, false or "auto"'), undefined));
      if (i.aliases !== undefined) o.aliases = map(i.aliases, 'icons.aliases', str);
      if (i.replace !== undefined) o.replace = map(i.replace, 'icons.replace', glyph);
      if (i.fallback !== undefined) put(o, 'fallback', i.fallback === false || str(i.fallback) ? i.fallback : (w.push('icons.fallback: expected a glyph name or false'), undefined));
      if (i.titlePolicy !== undefined) put(o, 'titlePolicy', oneOf(i.titlePolicy, TITLE_POLICIES, 'icons.titlePolicy'));
    }
    out.icons = o;
  }

  if (c.components !== undefined) {
    const prim = x => ['string', 'number', 'boolean'].includes(typeof x);
    const comp = map(c.components, 'components', isObj);
    if (comp) {
      out.components = {};
      for (const [name, props] of Object.entries(comp)) out.components[name] = map(props, `components.${name}`, prim);
    }
  }
  if (c.labels !== undefined) out.labels = map(c.labels, 'labels', str, LABEL_KEYS);
  if (c.parts !== undefined) out.parts = map(c.parts, 'parts', str, PART_KEYS);
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return out;
}

/* Later wins. Plain objects merge key by key; anything else (and a glyph's data) is replaced whole. */
function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v === undefined) continue;
    out[k] = isObj(v) && !isLeaf(v) && isObj(out[k]) && !isLeaf(out[k]) ? merge(out[k], v) : isObj(v) && !isLeaf(v) ? merge({}, v) : v;
  }
  return out;
}

const seen = new Set();
const production = () => typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'production';

/** Lists what is wrong with a config, one message per problem. An empty list means it is fine. Does not warn. */
export function validateConfig(config) {
  const w = [];
  sanitize(config, w);
  return [...new Set(w)];
}

/** Turns a config, or a list of configs from lowest to highest priority, into one complete config.
    Order of precedence: built-in defaults, then each config in the list, later ones winning. Each value is checked on its own, so an
    invalid value in a higher config falls back to the one below it. Problems go to `opts.warn(messages)` once per call; the default
    prints each distinct message once with console.warn, and prints nothing when NODE_ENV is "production". */
export function resolveConfig(config, opts = {}) {
  const layers = Array.isArray(config) ? config : [config];
  const w = [];
  let out = CONFIG_DEFAULTS;
  for (const l of layers) if (l != null) out = merge(out, sanitize(l, w));
  const messages = [...new Set(w)];
  if (messages.length) {
    if (opts.warn) opts.warn(messages);
    else if (!production()) for (const m of messages) if (!seen.has(m)) { seen.add(m); console.warn('[matita] config: ' + m); }
  }
  return merge({}, out);
}

/** The mode to draw with: look.mode, or for 'system' the light or dark mode of look.systemModes. `prefersDark` is the result of
    matchMedia('(prefers-color-scheme: dark)'); on the server, where it is unknown, leave it out and the light mode is used. */
export function resolveMode(resolved, prefersDark = false) {
  const { mode, systemModes } = resolved.look;
  return mode === 'system' ? (prefersDark ? systemModes.dark : systemModes.light) : mode;
}
