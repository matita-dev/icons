/* CSS and root attributes from a config: plain strings and objects for a server, a build step or a static page.
   No window, no document, no React. Reads only what the caller set (never the defaults), so an unset field gives no output. */
import { MODES, MODE_CHOICES, GRIDS, LETTERINGS, MOTIONS, DURATION_KEYS, CONFIG_DEFAULTS, resolveMode, validateConfig } from './config.js';

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const TOKEN = /^--[A-Za-z][\w-]*$/;
const SAFE_VALUE = /^[^{}<>;\\]*$/;   /* a token value may not close the rule, start another, or close the style tag */
/* Brackets and quotes must pair up, or one bad value would swallow the rest of the style block. Values may not load anything
   (url(), image-set(), @import) and may not use expression(). */
function balanced(v) {
  const st = [];
  let q = '';
  for (const ch of v) {
    if (q) { if (ch === q) q = ''; continue; }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '(' || ch === '[') st.push(ch === '(' ? ')' : ']');
    else if (ch === ')' || ch === ']') { if (st.pop() !== ch) return false; }
  }
  return !q && !st.length;
}
const safeValue = v => typeof v === 'string' && v.length < 2000 && SAFE_VALUE.test(v) && !/\/\*|\*\/|<\/?style|@import|\burl\s*\(|image-set\s*\(|expression\s*\(/i.test(v) && balanced(v);

/* Collects what the layers set, later wins. Every key is read with hasOwn and a name that is not a plain --token is dropped,
   so `__proto__`, `constructor` and friends never reach the output. Accumulators have no prototype. */
function collect(config, warn) {
  const layers = Array.isArray(config) ? config : [config];
  const w = [];
  const out = { tokens: Object.create(null), modes: { ink: Object.create(null), pencil: Object.create(null), blueprint: Object.create(null) }, durations: Object.create(null), look: Object.create(null) };
  const takeTokens = (src, dst, path) => {
    if (!isObj(src)) { if (src !== undefined) w.push(`${path}: expected an object`); return; }
    for (const k of Object.keys(src)) {
      if (!TOKEN.test(k)) w.push(`${path}: "${k}" is not a custom property name (--name)`);
      else if (!safeValue(src[k])) w.push(`${path}: the value of ${k} is not safe to write into CSS and was left out`);
      else dst[k] = src[k];
    }
  };
  for (const l of layers) {
    if (!isObj(l)) continue;
    if (has(l, 'theme') && isObj(l.theme)) {
      if (has(l.theme, 'tokens')) takeTokens(l.theme.tokens, out.tokens, 'theme.tokens');
      if (has(l.theme, 'modes') && isObj(l.theme.modes)) for (const m of Object.keys(l.theme.modes)) { if (MODES.includes(m)) takeTokens(l.theme.modes[m], out.modes[m], `theme.modes.${m}`); else w.push(`unknown theme.modes.${m}`); }
    }
    if (has(l, 'durations') && isObj(l.durations)) for (const k of DURATION_KEYS) if (has(l.durations, k) && typeof l.durations[k] === 'number' && Number.isFinite(l.durations[k]) && l.durations[k] >= 0) out.durations[k] = l.durations[k];
    if (has(l, 'look') && isObj(l.look)) {
      const lk = l.look;
      if (has(lk, 'mode') && MODE_CHOICES.includes(lk.mode)) out.look.mode = lk.mode;
      if (has(lk, 'grid') && GRIDS.includes(lk.grid)) out.look.grid = lk.grid;
      if (has(lk, 'lettering') && LETTERINGS.includes(lk.lettering)) out.look.lettering = lk.lettering;
      if (has(lk, 'systemModes') && isObj(lk.systemModes)) for (const k of ['light', 'dark']) if (has(lk.systemModes, k) && MODES.includes(lk.systemModes[k])) (out.look.systemModes ||= {})[k] = lk.systemModes[k];
    }
    if (has(l, 'motion') && MOTIONS.includes(l.motion)) out.motion = l.motion;
  }
  const msgs = [...new Set([...w, ...(Array.isArray(config) ? config : [config]).flatMap(x => (x == null ? [] : validateConfig(x)))])];
  if (msgs.length && warn) warn(msgs);
  return out;
}

const sorted = o => Object.keys(o).sort();

/* Root selectors are doubled so they weigh more than the palette blocks in ui.css (:root and [data-mode="x"], one class each),
   wherever the stylesheet is placed. A mode block weighs one more than the all-modes block. No !important.
   Works when data-mode is on <html> or on a wrapper inside it. */
const ALL = ':root:root,:root [data-mode]';
const MODE_SEL = m => (m === 'ink'
  ? ':root:root:not([data-mode]),:root:root[data-mode="ink"],:root:root [data-mode="ink"]'
  : `:root:root[data-mode="${m}"],:root:root [data-mode="${m}"]`);

/** Turns a config (or a list, lowest priority first) into a CSS string that sets theme.tokens, theme.modes and durations.
    Same input, same output: fixed block order, names sorted, no timestamp. An empty string when none of these are set.
    A token name that is not `--name`, or a value that could end the rule (braces, semicolons, angle brackets, comments), is left out
    and reported to `opts.warn`. The rules beat the palette blocks of ui.css without !important, before or after it in the page. */
export function configToCss(config, opts = {}) {
  const c = collect(config, opts.warn);
  const decl = o => sorted(o).map(k => `${k}:${o[k]}`).join(';');
  const blocks = [];
  const all = decl(c.tokens);
  if (all) blocks.push(`${ALL}{${all}}`);
  for (const m of MODES) { const d = decl(c.modes[m]); if (d) blocks.push(`${MODE_SEL(m)}{${d}}`); }
  const dur = DURATION_KEYS.filter(k => has(c.durations, k)).map(k => `--dur-${k}:${c.durations[k]}ms`).join(';');
  if (dur) blocks.push(`:root:root{${dur}}`);
  return blocks.length ? blocks.join('\n') + '\n' : '';
}

/** Attributes for <html> (or the page wrapper): data-mode, data-grid, data-lettering and data-motion, only for fields the config sets,
    keys in a fixed order. For look.mode 'system' the mode is the light one unless `opts.prefersDark` is true; pair it with `modeScript`
    so a dark page does not flash light. data-lettering is "type" for lettering 'plain', the value ui.css uses. */
export function rootAttrs(config, opts = {}) {
  const c = collect(config, opts.warn);
  const l = c.look, a = {};
  if (l.mode !== undefined) a['data-mode'] = resolveMode({ look: { mode: l.mode, systemModes: { ...CONFIG_DEFAULTS.look.systemModes, ...l.systemModes } } }, !!opts.prefersDark);
  if (l.grid !== undefined) a['data-grid'] = l.grid;
  if (l.lettering !== undefined) a['data-lettering'] = l.lettering === 'plain' ? 'type' : 'hand';
  if (c.motion !== undefined) a['data-motion'] = c.motion;
  return a;
}

/** A tiny inline script (text, without <script> tags) that sets data-mode on <html> from prefers-color-scheme before first paint.
    '' unless look.mode is 'system'. The two modes come from a fixed list and are JSON-quoted, so the text is safe to inline. */
export function modeScript(config, opts = {}) {
  const l = collect(config, opts.warn).look;
  if (l.mode !== 'system') return '';
  const s = { ...CONFIG_DEFAULTS.look.systemModes, ...l.systemModes };
  return `document.documentElement.setAttribute("data-mode",matchMedia("(prefers-color-scheme: dark)").matches?${JSON.stringify(s.dark)}:${JSON.stringify(s.light)})`;
}
