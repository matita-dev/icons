# Public API

Everything `@matita/icons` exposes, and how stable each part is. This is the list the 1.0 version policy
(README, "Versioning") applies to. Checked against `package.json` and the built `dist/` of 0.7.0 plus the
unreleased changes on `main` (849 glyphs, 131 alternate names, 337 components-entry components).

Status column:

- **Freeze**: part of the 1.0 promise. Changing it is a breaking change (major version).
- **Experimental**: shipped and usable, but not covered by the promise. May change in any minor version.

Status marks approved on 2026-12-22. Nothing is left open for 1.0.

## 1. Supported versions

| Item | Value | Status |
|---|---|---|
| Module format | ESM only, no CommonJS build (`"type": "module"`); `require()` works on Node 20.19+ and 22.12+ | Freeze |
| Node (engines) | `>=20` for the package; CI runs on Node 22 | Freeze |
| React (peer) | `>=17`, optional peer (the main, engine and SVG entries do not need React); CI runs React 18 and 19 | Freeze the range, may only widen |
| TypeScript | types ship in the package (`typesVersions` for `react`, `shadcn`, `engine`) | Freeze |
| Side effects | `sideEffects: ["*.css"]`; JS modules are tree-shakable | Freeze |
| Client components | every module in the `react` and components entries starts with `'use client'` | Freeze |

## 2. Entry points (package.json `exports`)

| Specifier | File | What it is | Status |
|---|---|---|---|
| `@matita/icons` | `dist/esm/index.js` | glyph data (`XIcon` / `X`), `toSvg` and the other renderer functions, `icons`, `names`, `KEYWORDS`, `ALIASES`, `APPROXIMATE_ALIASES`, `MIRROR`, `DEFAULTS` | Freeze |
| `@matita/icons/react` | `dist/react/index.js` | React components, `MatitaIcon`, `MatitaIconProvider`, `MatitaIconContext`, `createMatitaIcon` | Freeze |
| `@matita/icons/shadcn` | `dist/react/shadcn.js` | 337 components named like the icons a component kit's CLI writes (list in `src/shadcn-names.js`) | Freeze the entry and existing names; names may be added |
| `@matita/icons/engine` | `dist/esm/engine.js` | `DEFS`, `names`, `drawIcon`, `drawSource`, `sketchify`, `exact`, `hash`, `prng` | `drawIcon`, `DEFS`, `names`: Freeze. `drawSource`, `sketchify`, `exact`, `hash`, `prng`: Experimental |
| `@matita/icons/config` | `dist/esm/config.js` | `defineMatita`, `resolveConfig`, `validateConfig`, `resolveMode`, `CONFIG_DEFAULTS`, key lists (`MODES`, `GRIDS`, `LABEL_KEYS`, ...); no imports, no React; types in `config.d.ts` (needs TypeScript 5.0+) | Experimental. To settle before it freezes: `components` as an open map; icon stroke = `icons.strokeWidth` x `look.lineWeight` in ui `Icon` is awaiting owner confirmation |
| `@matita/icons/config-css` | `dist/esm/config-css.js` | `configToCss`, `rootAttrs`, `modeScript`: a config to CSS text, root `data-*` attributes and a mode script; no imports, no React; token values may not load external resources or have unbalanced brackets or quotes; types in `config-css.d.ts` | Experimental |
| `@matita/icons/icons/<name>.svg` | `dist/svg/<name>.svg` | standalone ink SVG, 24 px | Freeze the path pattern |
| `@matita/icons/pencil/<name>.svg` | `dist/svg-pencil/<name>.svg` | pencil variant with built-in grain filter | Freeze the path pattern; the look is Experimental |
| `@matita/icons/exact/<name>.svg` | `dist/svg-exact/<name>.svg` | wobble 0 (exact shapes) | Freeze the path pattern |
| `@matita/icons/sprite.svg` | `dist/sprite.svg` | `<symbol id="<name>">` per glyph and per alternate name | Freeze file and id rule (id = name) |
| `@matita/icons/icons.json` | `dist/icons.json` | glyph data plus reserved fields (section 6) | Freeze the reserved fields; per-glyph path data is not frozen |
| `@matita/icons/keywords.json` | `dist/keywords.json` | search words per glyph plus reserved fields (section 6) | Freeze the shape; words may grow |
| `@matita/icons/llms.txt`, `llms-full.txt` | `dist/llms*.txt` | text guides for AI assistants | Experimental (content), Freeze (file names) |
| `@matita/icons/pencil.css` | `dist/pencil.css` | paper grain for the pencil variant and the zero-specificity layout defaults | Freeze the selectors and the `--matita-grain` property; grain values are Experimental |
| `@matita/icons/package.json` | `package.json` | metadata | Freeze |
| CDN builds | `unpkg` / `jsdelivr`: `dist/umd/sketch-icons.min.js`, global `SketchIcons` (the main entry) | script-tag use | Freeze the global name and the file path (also in `exports`) |

Anything not in `exports` (for example other `@matita/icons/dist/...` paths, `src/...`) is private.

## 3. Names

| Rule | Status |
|---|---|
| A glyph name is lowercase kebab-case, ASCII letters, digits and `-`; it is the key in `icons`, `names`, `icons.json`, `keywords.json`, the file name in the SVG folders and the sprite symbol id | Freeze |
| Each glyph is exported as `PascalCase` and `PascalCaseIcon` from the main, React and (where listed) components entries (`arrow-right` is `ArrowRight` and `ArrowRightIcon`; digits stay, so `heading-1` is `Heading1`) | Freeze |
| An alternate name (`ALIASES`, 131 today) is exported as `X` and `XIcon`, accepted by `<MatitaIcon name>`, `replaceIcons({ aliases })` and the `MatitaIconName` type; it has the same SVG files and sprite id as its glyph, but no `icons[...]` entry of its own (look it up through `ALIASES`) | Freeze |
| `APPROXIMATE_ALIASES` marks aliases whose glyph is the closest match, not the same drawing | Freeze the export; membership may change |
| A glyph name may not equal an alternate name (lint fails the build); `aliases`, `approximateAliases` and `mirror` are reserved and can never be glyph names | Freeze |
| Existing glyph names stay valid forever (a rename keeps the old name as an alias) | Freeze |
| Naming rules for new glyphs: subject first, then modifier; no numbers; direction last (CONTRIBUTING, "Naming") | Freeze for new names |
| Sets of names: adding glyphs and aliases | not breaking |

The naming audit is done: five numbered glyphs were renamed in 0.9.0 (see the CHANGELOG). The other exceptions stay as they are
(numbers with a meaning such as `heading-1` and `clock-2`, `building-2`, faces without `face-`, `chart-bar` drawing columns).

## 4. React props

Same props on every glyph component, on the components-entry components and on `<MatitaIcon name>`. Everything not listed is
passed to the `<svg>` element (`aria-*`, `data-*`, `role`, `onClick`, `ref`, `id`, and so on).

| Prop | Type | Default | Notes | Status |
|---|---|---|---|---|
| `size` | `number \| string` | `16` (components entry: `24`) | `width` and `height` of the svg | Freeze (defaults included) |
| `color` | string | `currentColor` | sets `stroke` | Freeze |
| `strokeWidth` | `number \| string` | `1.6` | on the 24 grid | Freeze |
| `weight` | number | none | alias of `strokeWidth`; `strokeWidth` wins when both are set | Freeze |
| `pencil` | boolean | `false` | two or three loose lines per stroke | Freeze the prop; the drawing is Experimental |
| `rough` | number 0..1 | `0` | pencil texture level, only with `pencil` and `pencil.css` | Experimental |
| `title` | string | none | adds `<title>`, `role="img"`, `aria-label` | Freeze |
| `mirror` | boolean | `false` | flips horizontally for right-to-left layouts; default output unchanged | Freeze |
| `draw` | boolean | `false` | draw-on animation: one path per line with its order, driven by the CSS variable `--matita-draw` (0 to 1, default 1) from `pencil.css`; default output unchanged. The prop and the variable name freeze; the pacing and the `--matita-at` / `--matita-of` variables are internal | Freeze |
| `className`, `style` | as React | none | `className` is appended to `sketch-icon sketch-icon-<name>`; a `style` you pass wins over `overflow:visible`; no inline `display` or `flex` | Freeze |
| `children` | node | none | rendered after the paths | Freeze |
| `ref` | ref to `SVGSVGElement` | none | components use `forwardRef` | Freeze |
| `name` (`MatitaIcon` only) | glyph or alternate name | required | unknown name logs a warning and renders nothing | Freeze |
| `seed` (`MatitaIcon` only) | number | `0` | a different hand; `0` is the shipped drawing | Freeze the prop; the drawing for a given seed may change between releases |
| `wobble` (`MatitaIcon` only) | number 0..1 | `1` | `0` = exact shapes, clamped | Freeze the prop |

Accessibility, the same in every output (React, components entry, `toSvg`, `createElement`, `replaceIcons`). Freeze:

- with no `title`, `aria-label`, `aria-labelledby` or `role` the svg is `aria-hidden="true"`. An empty label counts as none, and
  other `aria-*` attributes (`aria-describedby`, `aria-busy`) do not expose the icon, because they do not name it;
- `title`, `aria-label` or `aria-labelledby` makes it `role="img"` with that name; `title` also renders a `<title>` element;
- `role`, `aria-hidden` and any other attribute you pass yourself are kept as passed;
- `replaceIcons` moves `role` and `aria-*` from the element it replaces to the svg; `data-title` wins over `aria-hidden` there.

Other React exports:

| Export | Status |
|---|---|
| `MatitaIconProvider` (props `size`, `color`, `strokeWidth`, `pencil`, `rough`, `children`; nested providers merge) and `MatitaIconContext` | Freeze both names and the five keys (`size`, `color`, `strokeWidth`, `pencil`, `rough`). New keys may be added to the context value in a minor version, so read the keys you need and do not rely on the full shape |
| `createMatitaIcon(iconData)` | Freeze |
| `SketchIcon`, `SketchIconProvider`, `SketchIconContext`, `createSketchIcon` and the `Sketch*` types: the names from before 1.0, the same objects as the `Matita*` ones (`SketchIcon` is `MatitaIcon`) | Deprecated; kept for the whole 1.x line |
| `MatitaIcon.names`, `MatitaIcon.has(name)` | Freeze |
| Types `MatitaIconProps`, `MatitaIconComponent`, `MatitaIconData`, `MatitaIconName`, `MatitaGlyphName`, `MatitaAliasName` | Freeze (the name unions grow, never shrink) |

Precedence for size, color, strokeWidth, pencil, rough: prop, then provider, then default. Freeze.

## 5. Framework-free API (main entry)

| Export | Signature | Status |
|---|---|---|
| `toSvg(icon, opts)` | returns an `<svg>` string | Freeze |
| `toSvgInner(icon, opts)` | paths only (for sprites and wrappers) | Freeze |
| `createElement(icon, opts, doc?)` | DOM `SVGSVGElement` | Freeze |
| `iconAttrs(icon, opts)` | root svg attributes | Freeze |
| `iconPaths(icon, opts)` | `{ d, 'stroke-width', 'stroke-opacity'? }[]` | Experimental: low level, follows the engine; use the components or `toSvg` |
| `replaceIcons({ icons, aliases?, attr?, root?, ...opts })` | swaps `[data-sketch-icon]` elements for svgs | Freeze |
| `DEFAULTS` | `{ size: 16, color: 'currentColor', strokeWidth: 1.6, pencil: false }` | Freeze |
| `icons`, `names`, `KEYWORDS`, `ALIASES`, `APPROXIMATE_ALIASES`, `MIRROR` | data maps and lists (glyphs only in `icons` and `names`) | Freeze |
| Options object (`MatitaIconOptions`): `size`, `color`, `strokeWidth`, `pencil`, `rough`, `draw`, `title`, `class`, `attrs` | | Freeze (`rough`: Experimental) |

`MatitaIconData` is `{ name, ink: [pathD, widthMultiplier][], dot }`. The shape is Freeze; the numbers inside are not
(a redraw changes them).

## 6. JSON files

| File | Fields | Status |
|---|---|---|
| `icons.json` | one entry per glyph name (`MatitaIconData`), plus reserved `aliases` (map alternate name to glyph), `approximateAliases` (array), `mirror` (array) | Freeze the reserved names and types |
| `keywords.json` | one array of search words per glyph name, plus the same three reserved fields | Freeze |

A glyph can never be called `aliases`, `approximateAliases` or `mirror`.

## 7. CSS classes, attributes and properties

Written on every svg by the React components and by `toSvg` / `createElement`:

| Hook | Meaning | Status |
|---|---|---|
| `class="sketch-icon sketch-icon-<name>"` | `<name>` is the glyph name (alternate names resolve to the glyph) | Freeze |
| `data-sketch` | marks every Matita svg | Freeze |
| `data-sketch-pencil` | present for the pencil variant | Freeze |
| `data-sketch-draw` | only with `draw` | Freeze |
| `--matita-draw` (CSS custom property, 0 to 1, default 1) | how much of a `draw` icon is drawn; set on the icon or an ancestor | Freeze |
| `data-sketch-rough="1"` or `"2"` | texture level, only when `pencil` and `rough` > 0 | Experimental |
| `--matita-grain` (CSS custom property, 0 to 1, default 1) | dials the pencil grain; set on the icon or an ancestor | Freeze |
| `:where(svg.sketch-icon)` rule in `pencil.css`: `display:inline-block; flex:none`, zero specificity | layout defaults, always overridable | Freeze (zero specificity is part of the promise) |
| `data-sketch-icon="<name>"` on any element | input of `replaceIcons`; per-element `data-size`, `data-stroke-width`, `data-color`, `data-draw`, `data-pencil`, `data-rough`, `data-title`, `class` | Freeze (`data-rough`: Experimental) |

Root svg attributes written by the renderer: `xmlns`, `viewBox="0 0 24 24"`, `width`, `height`, `fill="none"`,
`stroke`, `stroke-width`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `overflow="visible"` (inline style in
React). The 24 grid, round caps and joins, `fill: none` and `currentColor` default are Freeze.

## 8. Engine (`@matita/icons/engine`)

| Export | Status |
|---|---|
| `drawIcon(name, { seed?, wobble?, defs? })` returns `MatitaIconData`; custom `defs` draw your own icons in the same hand | Freeze the signature. Determinism: the same name, seed and wobble draw the same within one package version; across versions the drawing is not promised |
| `DEFS` (glyph name to source string) and `names` | Freeze the shape; sources change when a glyph is redrawn |
| Source primitives `L P Z R C E A Q S B O` (grammar in CONTRIBUTING) | Freeze the letters and argument orders; new letters may be added |
| `drawSource`, `sketchify`, `exact`, `hash`, `prng` | Experimental |

## 9. What is not public

The inline `defs.js` sources and their order, the exact path numbers and stroke width multipliers, the random stream,
the grain filter values, `llms*.txt` wording, `dist/` file layout other than the paths in section 2, the site, the
workshop and the Figma, Iconify and CDN copies.

## 10. Decisions

Decided on 2026-12-22: Node 20 and newer; alternate names get SVG files and sprite ids; `weight` stays next to
`strokeWidth`; the same name and seed draw the same within one version only; `rough` and the pencil texture stay
Experimental; the CDN file path is frozen; the `draw` prop and `--matita-draw` are frozen; `iconPaths` is
Experimental; `MatitaIconContext` and its five keys are frozen and may gain keys. The config entries stay Experimental, so
`components` as an open map and the icon stroke rule are settled when they freeze, not for 1.0.
