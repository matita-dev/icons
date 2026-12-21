import { createElement as h, createContext, forwardRef, useContext } from 'react';
import { resolveConfig } from '../esm/config.js';
import { a11yAttrs, iconPaths, pascal, roughLevel } from '../esm/render.js';

/** Defaults for every sketch icon below it: size, color, strokeWidth, pencil, rough. */
export const MatitaIconContext = /*#__PURE__*/createContext({});

/* The icon defaults a config sets: only the fields the config itself names, so a nested provider keeps what the one above it set.
   pencil 'auto' means "follow the mode", which icons alone do not know, so it sets nothing. */
function fromConfig(config) {
  const given = config && typeof config === 'object' && config.icons && typeof config.icons === 'object' ? config.icons : {};
  const icons = resolveConfig(config).icons, out = {};
  for (const k of Object.keys(given)) if (k in icons && given[k] !== undefined && !(k === 'pencil' && icons.pencil === 'auto') && !(k === 'mirror' && icons.mirror === 'auto')) out[k] = icons[k];
  return out;
}

/** Defaults for the icons below it. Order of precedence, lowest first: the provider above, `config` (a Matita config, see
    `@matita/icons/config`; only its `icons` part is read), then the props on this provider. Props on an icon win over all of them. */
export function MatitaIconProvider({ children, config, ...value }) {
  const parent = useContext(MatitaIconContext);
  return h(MatitaIconContext.Provider, { value: { ...parent, ...(config ? fromConfig(config) : null), ...value } }, children);
}

export function renderMatitaIcon(icon, props, ref, ctx = {}) {
  const {
    size = ctx.size ?? 16, color = ctx.color ?? 'currentColor', strokeWidth, weight,
    pencil = ctx.pencil ?? false, rough = ctx.rough ?? 0, title, mirror, draw = false, className, style, children, ...rest
  } = props;
  const sw = strokeWidth ?? weight ?? ctx.strokeWidth ?? 1.6;
  const own = a11yAttrs(rest);
  return h('svg', {
    ref, xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', width: size, height: size,
    fill: 'none', stroke: color, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round',
    'data-sketch': '', 'data-sketch-pencil': pencil ? '' : undefined,
    'data-sketch-rough': pencil && roughLevel(rough) ? roughLevel(rough) : undefined,
    'data-sketch-draw': draw ? '' : undefined,
    className: ['sketch-icon', 'sketch-icon-' + icon.name, className].filter(Boolean).join(' '),
    role: title || own.labelled ? 'img' : undefined, 'aria-label': title,
    'aria-hidden': title || own.any ? undefined : 'true',
    ...rest,
    /* no display or flex here: an inline style would beat utility classes (hidden, inline, shrink) */
    style: { overflow: 'visible', ...style }
  },
  title ? h('title', null, title) : null,
  /* mirror: the same paths in a group flipped across the middle of the 24 grid; without it the output is unchanged */
  (paths => mirror ? h('g', { transform: 'translate(24 0) scale(-1 1)' }, paths) : paths)(
    iconPaths(icon, { strokeWidth: sw, pencil, rough, draw }).map((p, i) =>
      h('path', {
        key: i, d: p.d, strokeWidth: p['stroke-width'], strokeOpacity: p['stroke-opacity'],
        pathLength: p.pathLength, style: draw ? Object.fromEntries(p.style.split(';').map(v => v.split(':'))) : undefined
      }))),
  children);
}

/** Wrap icon data (built-in, or your own from drawIcon) as a component. */
export function createMatitaIcon(icon) {
  const C = forwardRef((props, ref) => renderMatitaIcon(icon, props, ref, useContext(MatitaIconContext)));
  C.displayName = pascal(icon.name);
  return C;
}

/* The names from before 1.0, kept for the whole 1.x line. */
/** @deprecated use MatitaIconContext */
export const SketchIconContext = MatitaIconContext;
/** @deprecated use MatitaIconProvider */
export const SketchIconProvider = MatitaIconProvider;
/** @deprecated use createMatitaIcon */
export const createSketchIcon = createMatitaIcon;
