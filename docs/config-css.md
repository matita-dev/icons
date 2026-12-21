# Config to CSS and root attributes (`@matita/icons/config-css`)

Plain functions for a server, a build step or a static page. No window, no document, no React. Only fields you set produce output.

```js
import { defineMatita } from '@matita/icons/config';
import { configToCss, rootAttrs, modeScript } from '@matita/icons/config-css';

export const config = defineMatita({
  look: { mode: 'system', grid: 'dots' },
  theme: {
    tokens: { '--blue-500': '#2f5fd0' },            // every mode
    modes: { blueprint: { '--blue-500': '#9ec1ff' } } // one mode, wins over tokens
  },
  durations: { base: 160 }
});
```

- `configToCss(config)` returns the rules for `theme.tokens`, `theme.modes` and `durations`. The selectors are doubled (`:root:root`) so they
  beat the palette blocks in `ui.css` without `!important`, whether your style tag comes before or after it. Same input, same output.
- `rootAttrs(config, { prefersDark })` returns `data-mode`, `data-grid`, `data-lettering`, `data-motion` for the fields you set.
- `modeScript(config)` returns inline script text that sets `data-mode` from the colour scheme before first paint (only for `mode: 'system'`).
- A token name that is not `--name`, or a value with `{`, `}`, `;`, `<`, `>`, `\` or a comment, is dropped and reported to `opts.warn`, or a value with unbalanced `(`, `)`, `[`, `]` or quotes. One rejected value is dropped with one warning; the other tokens still emit.
- Token values are colours, lengths, numbers, font stacks and keywords. They must not load external resources: any `url(`, `image-set(`, `@import` or `expression(` is rejected. (Policy choice, made in the #520 fix: this is the strict option. The owner can reverse it to allow `url(` without a scheme by loosening `safeValue` in `src/config-css.js`.)

## Astro

```astro
---
import '@matita/ui/ui.css';
import { config } from '../matita.config.js';
import { configToCss, rootAttrs, modeScript } from '@matita/icons/config-css';
---
<html lang="en" {...rootAttrs(config)}>
  <head>
    <style set:html={configToCss(config)}></style>
    <script is:inline set:html={modeScript(config)}></script>
  </head>
  <body><slot /></body>
</html>
```

## Any server (string template)

```js
const html = `<!doctype html>
<html lang="en" ${Object.entries(rootAttrs(config)).map(([k, v]) => `${k}="${v}"`).join(' ')}>
<head><style>${configToCss(config)}</style><script>${modeScript(config)}</script></head>
<body>...</body></html>`;
```

Values in `rootAttrs` come from fixed lists, so they are safe in attributes. If you know the visitor prefers dark (a cookie, a client hint),
pass `{ prefersDark: true }`.
