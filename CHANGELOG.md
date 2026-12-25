# Changelog

Changes to `@matita/icons`. While the package is on 0.x, a minor version adds glyphs and a patch fixes things.

## 0.9.0 — unreleased

- **Breaking: the `matita` glyph is now `pencil`.** `pencil` takes its drawing (also seen through `edit-2`, `pen` and `PencilIcon`), and `matita` is gone: use `pencil` instead of `name="matita"` or `Matita`. `MatitaIcon` is now the by-name component.
- **Redrawn:** pencil, audio-waveform, barcode, battery, calendar-sync, chart-pie-slice, contrast, dna, face-mask, file-scan, folder-dot, folder-sync, git-compare-arrows, gluten-free, ham, petri-dish, phone-off, pipette, rainbow, sandwich, satellite, tent-tree, text-select, wheat, wheat-off, x-ray.
- **Clearer at 16 px.** 25 of the redrawn glyphs were hard to read at small sizes or looked like another glyph. Two look different on purpose: `battery` is now an empty body (`battery-medium` has the two bars), and `text-select` has a dashed box, so it no longer looks like `scan-text`. Names and meanings are unchanged.
- **Renamed:** `trash-2` → `trash-lines`, `volume-1` → `volume-low`, `volume-2` → `volume-high`, `chart-pie-2` → `chart-pie-slice`, `prescription-2` → `prescription-sheet`, and `shield-exclamation-point` → `shield-alert` (two glyphs with the same picture and meaning, now one). The old names stay as alternate names for the whole 1.x line: imports, `<MatitaIcon name>`, SVG files and sprite ids keep working. Only a direct lookup such as `icons['trash-2']`, or that key in `icons.json`, needs the new name. The hand follows the name, so these drawings wobble slightly differently.
- **Breaking: Node 20 and newer.** Node 18 is end of life; `engines` now says `>=20`.
- **81 more alternate names (213 in all).** Other common spellings of glyphs that already exist: shape last (`arrow-up-circle`, `x-square`, `stop-circle`), older names (`file-edit`, `sidebar-open`, `download-cloud`, `wand-2`), `-corner` and `-2` variants, and `pizza`. 21 of them draw the closest match rather than the same picture and are listed in `APPROXIMATE_ALIASES`.
- **Files for alternate names.** Every alternate name has its own SVG in `icons/`, `pencil/` and `exact/` and its own sprite id, the same drawing as its glyph, so a renamed glyph keeps its old path. If you read a whole folder, skip the names in `aliases` of `icons.json`.
- **`MIRROR` covers the 0.8.0 glyphs.** 21 more direction-aware glyphs (side panels, big arrows, replies, calls and more); `external-link` and `toggle-right` are off the list, because apps differ on them.
- **`iconPaths` is experimental.** It returns raw paths and follows the engine, so it is outside the 1.0 promise; it works as before. Use the components or `toSvg` where you can.
- **CDN file:** `dist/umd/sketch-icons.min.js` is in `exports` now, so its path is part of the public API.
- **Accessibility.** `replaceIcons` keeps `role` and `aria-*` from the element it replaces, so `<i data-sketch-icon="trash" aria-label="Delete">` stays labelled (the label was lost before). An icon with only an attribute such as `aria-describedby` or `aria-busy` stays hidden instead of being announced as an image with no name. The README has an "Accessibility" section, and `docs/api.md` lists the labelling rules.
- **Matita names.** `MatitaIcon` (was `SketchIcon`), `MatitaIconProvider`, `MatitaIconContext`, `createMatitaIcon` and the types `MatitaIconProps`, `MatitaIconComponent`, `MatitaIconData`, `MatitaIconName`, `MatitaIconOptions`, `MatitaGlyphName`, `MatitaAliasName`. The `Sketch*` names still work, are marked deprecated and stay for the whole 1.x line. CSS classes, `data-sketch*` attributes and the `SketchIcons` CDN global are unchanged.
- **Draw-on animation.** A `draw` prop (and `draw` option of `toSvg` and `createElement`, `data-draw` for `replaceIcons`) makes an icon draw itself, one line after another, as the CSS variable `--matita-draw` goes from 0 to 1; needs `pencil.css`. Without `draw` the output is unchanged.
- **`@matita/icons/config-css` entry (experimental).** `configToCss`, `rootAttrs` and `modeScript` turn a Matita config into CSS rules for tokens, modes and durations, root `data-*` attributes and an inline mode script; no imports, no React, same input gives the same output (see `docs/config-css.md`). A token value is dropped with one warning when it closes the rule, has a comment, has unbalanced `(`, `)`, `[`, `]` or quotes, or tries to load a resource (`url(`, `image-set(`, `@import`); the other tokens still emit.
- **`@matita/icons/config` entry (experimental).** `defineMatita`, `resolveConfig`, `validateConfig`, `resolveMode`, `CONFIG_DEFAULTS` and the key lists, plain functions with no imports and no React. A config, or a list of configs from lowest to highest priority, resolves to one complete config; each value is checked on its own, so an invalid value falls back to the layer below. Numbers are clamped (`icons.size` to 1024, `icons.strokeWidth` to 24, durations to 60000 ms), `__proto__`, `constructor` and `prototype` keys in user maps are ignored, `icons.replace` glyphs must have the shape `{ ink: [[path, width?], ...], name?, dot? }`, and every problem is reported once (silent when `NODE_ENV` is `production`). `npm run size-check` guards the entry.
- **`SketchIconProvider` takes a `config` prop.** Only the `icons` part of a Matita config is read (`size`, `strokeWidth`, `color`, `pencil`, `rough`, plus the fields later releases use); priority, lowest first: the provider above, `config`, the props on the provider, the props on an icon. A field the config leaves out keeps the value from the provider above; `pencil: 'auto'` sets nothing here. Without `config` nothing changes.
- **Docs:** `docs/api.md` lists every public item of the package with its stability (freeze, open, experimental), and the README has a "Versioning" section: what counts as a breaking change, the deprecation rule (a renamed name stays as an alternate name for the whole 1.x line) and the supported Node and React versions. `release-check` can compare against the previous release (`--prev`) and fails when a public name is gone.

## 0.8.0 — 2026-12-19

- **New glyphs:** 407 new glyphs (443 → 850), in these groups:
  - **Charts:** chart-area, chart-bar-decreasing, chart-bar-increasing, chart-candlestick, chart-gantt, chart-network, chart-no-axes-combined, chart-no-axes-gantt, chart-scatter, chart-spline, trending-up-down
  - **Cloud and charts:** chart-bar-horizontal, cloud-download, cloud-upload, dot
  - **Commerce:** barcode, bitcoin, dollar-sign, euro, hand, landmark, piggy-bank, pound-sterling, receipt-cent, receipt-euro, shopping-basket, tags, ticket, ticket-check, ticket-percent, ticket-plus, ticket-x, wallet-cards
  - **Communication:** bell-dot, bell-electric, bell-minus, bell-plus, mail-minus, mail-plus, mail-question, mail-search, mail-warning, mail-x, mails, megaphone-off, message-circle-code, message-circle-heart, message-circle-more, message-circle-plus, message-square-code, message-square-heart, message-square-more, message-square-plus, message-square-quote, message-square-reply, message-square-share, message-square-text, message-square-warning, messages-square, phone-call, phone-forwarded, phone-incoming, phone-missed, phone-off, phone-outgoing, reply-all, rss, voicemail
  - **Community requests:** handshake, arrow-down-narrow-wide, arrow-up-wide-narrow, bookmark-plus, briefcase-business, building-2, check-check, star-half, users-round
  - **Dev tools:** binary, bot-message-square, brackets, bug-off, container, database-backup, database-zap, git-branch-minus, git-branch-plus, git-compare, git-compare-arrows, git-fork, git-graph, git-pull-request-arrow, git-pull-request-closed, git-pull-request-draft, microchip, network, server-cog, server-crash, server-off, variable, webhook, workflow
  - **Files and folders:** archive-restore, book-user, clipboard-list, file-audio, file-badge, file-chart-line, file-chart-pie, file-clock, file-cog, file-diff, file-down, file-heart, file-image, file-input, file-json, file-key, file-lock, file-minus, file-output, file-pen, file-question-mark, file-scan, file-spreadsheet, file-stack, file-symlink, file-terminal, file-type, file-up, file-video, files, folder-check, folder-clock, folder-cog, folder-dot, folder-down, folder-git, folder-heart, folder-input, folder-kanban, folder-lock, folder-minus, folder-output, folder-pen, folder-symlink, folder-sync, folder-tree, folder-up, folder-x, folders, package-check, package-minus, package-open, package-plus, package-search, package-x, save-all
  - **Food and drink:** apple, banana, beef, beer, cake, cake-slice, candy, carrot, cherry, citrus, cookie, cooking-pot, croissant, cup-soda, drumstick, fish-off, grape, ham, ice-cream-cone, lollipop, martini, sandwich, soup, wheat-off, wine
  - **Layout and text:** asterisk, heading-1, heading-2, heading-3, layout-list, layout-template, list-minus, list-ordered, list-plus, list-tree, list-x, panel-bottom, panel-left-close, panel-left-open, panel-right, panel-right-close, panel-right-open, panel-top, pilcrow, regex, replace, rows-2, text-cursor, text-quote, text-select, type-outline, unlink
  - **Media and devices:** battery-charging, battery-full, battery-low, battery-medium, cable, camera-off, cast, expand, film, fullscreen, image-off, image-plus, images, mic-off, monitor-off, nfc, printer-check, screen-share, shrink, signal, speaker, tablet, tablet-smartphone, tv, usb, video-off, wifi-off
  - **Mine:** armchair, door, folder-plus-corner, replace-all, roof, server-plus, stairs, stairs-down, stairs-up, wall, window
  - **Navigation:** arrow-big-down, arrow-big-left, arrow-big-right, arrow-big-up, chevrons-down-up, move-3d, move-down, move-left, move-right, move-up, rotate-3d
  - **Other:** blend, box-select, boxes, case-sensitive, castle, church, flask-conical, hard-drive-download, hard-drive-upload, lasso, lasso-select, memory-stick, radar, swatch-book, waves-ladder, whole-word
  - **People:** badge-alert, badge-dollar-sign, badge-info, badge-percent, badge-x, contact, user-cog, user-lock, user-pen, user-search
  - **Playback:** fast-forward, rewind
  - **Requested names:** clapperboard, combine, heading, pen-tool, shapes, split, square-code, stamp
  - **Settings and input:** accessibility, bolt, brush-cleaning, contrast, focus, mouse-off, mouse-pointer-ban, mouse-pointer-click, paint-bucket, paintbrush-vertical, plug-zap, pointer, power-off, scan, scan-barcode, scan-eye, scan-face, scan-heart, scan-qr-code, scan-search, scan-text, search-check, search-code, search-slash, search-x, shield-alert, shield-off, shield-x, square-dashed-mouse-pointer, toggle-left, unplug, wand, wand-sparkles
  - **Status and shapes:** circle-arrow-down, circle-arrow-right, circle-arrow-up, circle-chevron-down, circle-chevron-left, circle-chevron-right, circle-chevron-up, circle-dollar-sign, circle-dot, circle-off, circle-pause, circle-play, circle-slash, octagon-alert, siren, square-minus, square-plus, square-user, square-x, zap-off
  - **Time and calendar:** calendar-arrow-down, calendar-arrow-up, calendar-clock, calendar-days, calendar-fold, calendar-heart, calendar-minus, calendar-off, calendar-range, calendar-search, calendar-sync
  - **Weather and places:** cloud-alert, cloud-check, cloud-cog, cloud-drizzle, cloud-fog, cloud-hail, cloud-moon, cloud-off, cloud-rain-wind, cloud-snow, cloud-sun-rain, droplets, factory, haze, hospital, hotel, house-plus, house-wifi, locate, locate-fixed, locate-off, map-minus, map-pin-off, map-pin-plus, map-pinned, map-plus, moon-star, mountain-snow, navigation-off, rainbow, route, satellite, satellite-dish, school, signpost, sun-dim, sun-medium, sun-moon, sunrise, sunset, tent-tree, thermometer-snowflake, thermometer-sun, tornado, tree-deciduous, tree-palm, trees, warehouse, wind-arrow-down
- **Redrawn:** 28 existing glyphs redrawn: cloud-lightning, cloud-sun, file-archive, file-archive-zip, file-chart-column, file-check, file-code, file-exclamation-point, file-plus, file-search, file-text, file-x, folder-plus, heart, heart-pulse, message-circle, message-circle-question-mark, message-square, quote, server, square-pen, user, user-check, user-circle, user-minus, user-plus, user-x, users.
- **Fixes:** `users-round` is a real glyph now, so the alternate name is gone (it drew `users`); the shadcn `Building2Icon` draws the new `building-2`; the `chart-bar` warning points to `chart-bar-horizontal`.
- **llms files:** the size limits grow with the set (llms.txt 16 KB, llms-full.txt 60 KB).
- **New glyphs:** `bookmark-check`, `calendar-x` and `filter-x` (community requests #57, #58 and #59, drawn in #64). 440 → 443.
- **Docs:** the package stays ESM only (decided for 0.8.0); the README now says `require()` works on Node 20.19+ and 22.12+ and how to use it with Jest.
- **Alternate names:** 25 more old numbered and `-round` spellings that point at an existing glyph (`file-code-2`, `layers-2`, `share-2`, `undo-2`, `music-3`, and more; 102 → 127). `chart-bar-big` and `flask-round` are listed in `APPROXIMATE_ALIASES`. Names that draw something different (`*-dashed`, `circle-small`, `clock-1`, `repeat-1`) are not aliases and come as glyphs.
- **Components entry:** every `XIcon` component is also exported as the bare `X` (`Check`, `ChevronDown`, `X`, ...), so the bundler alias for the new-york and legacy styles finds every name; added `CircleIcon`, `LoaderCircleIcon`, `AudioWaveformIcon`, `ForwardIcon`, `LineChartIcon`, `SidebarIcon` and `SquareTerminalIcon` for the blocks. 166 components became 337.
- **Right-to-left:** a `mirror` prop on the React icons draws the icon flipped horizontally, and `MIRROR` (and the `mirror` field of icons.json and keywords.json) lists the direction-aware glyphs. Default output is unchanged.
- **CI:** the tests now also run against React 19 (the required `test` check is unchanged).
- **Size budget:** `npm run size-check` fails CI if a single icon import grows. Measured today: `esm` entry 326 B minified (budget 400 B), `react` entry 4961 B (budget 6000 B); an alias costs the same as its glyph.

## 0.7.0 — 2026-11-16

57 new glyphs (383 → 440), three glyphs redrawn, 102 alternate names, a shadcn/ui entry and AI-assistant docs.

- **Arrows:** arrow-down-from-line, arrow-up-from-line, circle-arrow-left, corner-up-left, corner-up-right, forward, refresh-ccw, slash
- **Dev tools:** bot, command, git-commit-vertical, square-terminal
- **Everyday:** building-complex, footprints, popcorn, shopping-bag
- **Forms and files:** captions, clipboard-paste, clipboard-paste-down, clipboard-paste-right, file-archive, file-archive-zip, file-chart-column, file-exclamation-point, file-search, folder-search, languages, list-filter, paintbrush, text-wrap
- **Media:** audio-lines, audio-waveform, circle-stop, presentation, radio
- **Mine:** brain-circuit, chart-pie-2, copy-plus
- **Navigation and layout:** app-window, blocks, chevrons-up-down, columns-3, gallery-vertical-end, layout-dashboard, panels-top-left, square-centerline-dashed-horizontal, square-centerline-dashed-vertical
- **Status and feedback:** archive-x, badge-check, circle-dashed, circle-fading-arrow-up, clock-2, mail-check, message-circle-question-mark, octagon-x, shield-exclamation-point, star-off
- **Redrawn:** brain, matita and folder have new drawings.

- **Alternate names:** 102 extra spellings that point at an existing glyph (`house` for `home`, `ellipsis` for `more-horizontal`, `circle-user` for `user-circle`, `x-circle` for `circle-x`, and more). Each is exported as `X` and `XIcon` from the main and React entries as a plain re-export of its glyph, accepted by `<SketchIcon name>` and the `SketchIconName` type, and listed in the new `ALIASES` export and the `aliases` field of `icons.json` and `keywords.json`. `APPROXIMATE_ALIASES` marks the ones where the glyph is the closest match. `names` and `icons` still hold the glyphs only.
- **shadcn/ui entry:** `@matita/icons/shadcn` exports 166 React components named like the icon names the shadcn CLI writes into installed components (`ChevronDownIcon`, `Loader2Icon`, `BadgeCheck`, and more), each drawing a Matita glyph or alternate name. Fallback size 24, stroke 1.6, `currentColor`, `ref` forwarded, `className`, `data-*` and `aria-*` passed through, no CSS import. Tried in a Next.js app on the radix `nova` preset (accordion, sidebar, command, sonner, dropdown-menu, select, checkbox, pagination, calendar, breadcrumb). See "Use Matita in shadcn/ui" in the README.
- **Docs:** a paste-in snippet for AI coding assistants (`CLAUDE.md`, `AGENTS.md`, Cursor rules, Copilot instructions) that says how to find icon names that exist and how to import them. It is in the README under "Use with AI coding assistants" and in `docs/ai-instructions.md`, which has per-tool notes.
- **Docs:** the README starts with the Matita icon and the name matita/icons.
- `replaceIcons` takes an optional `aliases` map so the script-tag build can accept alternate names too.
- **Fix:** the React renderer no longer sets `display:inline-block;flex:none` as an inline style, which overrode Tailwind and shadcn classes such as `hidden`, `inline`, `block` and `shrink`. The same defaults now come from a zero-specificity `:where(svg.sketch-icon)` rule in `pencil.css`, and a `style` prop you pass still wins. `overflow:visible` stays inline. Import `@matita/icons/pencil.css` to get the `inline-block` and no-shrink defaults back; without it, icons use the browser defaults (so in a flex row add `shrink-0`).

- **Fix:** every module in `@matita/icons/react` and `@matita/icons/shadcn` now starts with the `'use client'` directive, added by the build. Before, importing an icon in a Next.js App Router server component failed at build time (`createContext is not a function`); now it renders as a client component. Tried with a production build and server start of a Next.js 16 app, a page without `'use client'` that imports icons from both entries. The main entry and `@matita/icons/engine` have no React and are unchanged.
- **New:** `dist/llms.txt` (a short guide for AI assistants: when to use Matita, install, named imports, the `'use client'` note, props, size and stroke advice, every glyph name) and `dist/llms-full.txt` (the same plus search keywords for every glyph and the alternate-name table, with approximate ones marked), about 39 KB together and 4 KB plus 12 KB gzipped. Import them as `@matita/icons/llms.txt` and `@matita/icons/llms-full.txt`. One generator (`scripts/llms.mjs`) writes them at build time and the tests rebuild them from the sources to check counts, names, approximate marks and size limits. Both warn about same-name look-alikes: `chart-bar` draws vertical bars and `loader` draws an arc.
- **Alternate names:** approximate flags made consistent. `circle-user`, `grid` and `text` are now listed in `APPROXIMATE_ALIASES` (a generic or round-head name the glyph only approximates); `check-circle` and `check-square` are no longer listed, like their `-2` spellings (plain spellings of the same drawing). `src/aliases.js` states the rule and a test keeps those groups together.
- **Keywords:** 21 glyphs gained search words (`rename` on pencil and square-pen, `visibility` on eye and eye-off, `columns` and `vertical` on chart-bar, `spin` on loader, `retry`, `redirect`, `homepage`, `actions`, `locale`, and a few more).

## 0.6.0 — 2026-11-08

81 new glyphs (302 → 383), a new `S` primitive for smooth lines, and four glyphs redrawn.

- **Greek letters:** alpha, alpha-capital, beta, beta-capital, gamma, gamma-capital, delta, delta-capital, epsilon, epsilon-capital, zeta, zeta-capital, eta, eta-capital, theta, theta-capital, iota, iota-capital, kappa, kappa-capital, lambda, lambda-capital, mu, mu-capital, nu, nu-capital, xi, xi-capital, omicron, omicron-capital, pi, pi-capital, rho, rho-capital, sigma, sigma-capital, tau, tau-capital, upsilon, upsilon-capital, phi, phi-capital, chi, chi-capital, psi, psi-capital, omega, omega-capital
- **Allergens:** egg, milk, peanut, wheat
- **Dietary tags:** chefs-pick, gluten-free, pork-free, vegan
- **Menu categories:** bowl, burger, drink, pizza-slice, salad, toast
- **Restaurant service:** parking, wheelchair
- **Everyday:** board-menu, cloche, folded-menu, food-app, food-menu, order-food, prices-menu, tent, utensils
- **Money and treasure:** banknote, coins
- **Nature:** anchor, paw-print, tree
- **People and work:** list-checks, shield
- **Brand:** matita
- **New: `S` primitive.** One smooth line through a list of points (`S x y x y …`), for custom glyphs and built-in ones. It draws as an exact smooth curve at wobble 0 and in the same hand as the other primitives otherwise. Every other glyph draws exactly as in 0.5.2.
- Four glyphs are redrawn (heart, heart-pulse, history and rotate-ccw have new drawings).

## 0.5.2 — 2026-11-03

The package now includes `CHANGELOG.md`, so the website can read the release history from the published version.

## 0.5.1 — 2026-11-01

README only: the cover image shows all 302 glyphs on the npm page.

## 0.5.0 — 2026-11-01

42 new glyphs (260 → 302), a new `B` primitive for curved lines, and ten glyphs redrawn.

- **Faces:** meh, frown, laugh, angry, surprised
- **Math:** infinity, square-root, plus-minus
- **Science:** beaker, magnet, telescope, orbit, planet, molecule, virus, bacteria
- **Medical and biology:** cell, petri-dish, first-aid-kit, prescription, prescription-2
- **Weather, nature and travel:** cloud-sun, cloud-rain, cloud-lightning, snowflake, wind, mountain, flower, waves, fish, sailboat, bed
- **People and work:** id-card, user-x, circle-minus, calendar-plus, bell-ring, megaphone, life-buoy
- **Money and value:** crown, gem, scale
- **New: `B` primitive.** One curved line made of cubic Bezier segments (a start point, then per segment two curve handles and the end point), for custom glyphs and built-in ones. It draws as exact shapes at wobble 0 and in the same hand as the other primitives otherwise. Every other glyph draws exactly as in 0.4.0.
- **Fixed: accessible labels.** An icon with `aria-label`, `aria-labelledby` or its own `role` is no longer `aria-hidden`, and a label also sets `role="img"`; icons with none of these stay hidden from screen readers as before. The React component now renders a `<title>` child when `title` is set, like `toSvg` and `createElement`, so a tooltip shows on hover. Thanks to @tad-bit-better.
- **New: `--matita-grain`.** A CSS variable for the pencil variant's paper grain, from 0 (solid lines) to 1 (the grain as in 0.4.0, and the default when the variable is unset). Set it on an icon or any parent. Thanks to @tad-bit-better.
- Ten glyphs are redrawn (pill now has dots in one half, and key, keyboard, hard-drive, car, lightbulb, at-sign, hammer, brush and bone have new drawings).

## 0.4.0 — 2026-10-23

60 new glyphs (200 → 260) and a wobble setting that goes all the way down to exact shapes.

- **Medical and science:** stethoscope, syringe, pill, test-tube, microscope, thermometer, heart-pulse, medical-cross, bandage, radiation, x-ray, dna, atom, brain, tooth, bone, ambulance, hospital-bed, mars, venus, face-mask, pipette
- **People and files:** user-check, user-minus, user-circle, file-check, file-x, file-code, folder-plus, mail-open, calendar-check
- **Tools, devices and places:** wrench, hammer, plug, keyboard, cpu, hard-drive, bluetooth, store, building, car, plane
- **Everyday:** timer, alarm-clock, calculator, receipt, qr-code, gauge, target, trophy, award, graduation-cap, leaf, umbrella, shuffle, repeat, percent, briefcase, trending-down, book-open
- **New: wobble.** `drawIcon(name, { wobble })` and `<SketchIcon wobble={…} />` take a number from 0 to 1 that scales every habit of the hand: jitter, bow, overshoot and ring overlap. 1 is the default and draws exactly what 0.3.0 drew. 0 draws the glyph as exact shapes (true lines, circles, arcs and square corners). It also works for your own glyphs.
- **New: exact SVG files.** `@matita/icons/exact/<name>.svg` is every glyph at wobble 0.

## 0.3.0 — 2026-10-13

27 new glyphs (173 → 200), a new pencil variant, a redrawn printer, and circles that close in more than one way.

- **New:** clipboard, trash, history, hourglass, grip-vertical, ban, square-check, toggle-right, sparkles, pin, layout-grid, arrow-up-down, arrow-left-right, chevrons-up, chevrons-down, volume, volume-1, music, flame, droplet, table, truck, wallet, thumbs-down, rocket, flask, mouse-pointer
- **Changed: circles and ellipses.** Every ring used to close the same way, running 28° to 58° past its start. Now a ring closes with a long overlap (30° to 58°), a short one (4° to 18°), or, on rings with a radius of 4 or more, stops just short of its start. The 41 glyphs with a circle or ellipse draw differently; their other strokes, and every glyph without a ring, are unchanged.
- **Changed: the pencil variant** (`pencil`). Every stroke is now drawn as two or three loose pencil lines that don't quite agree, like a quick sketch, instead of one line with a faint second pass. The paper grain in `pencil.css` now lives in the icon's own space, so it grows with the icon and fades into the line at small sizes; the old grain's large soft patches made strokes look like watercolour. The `pencil/<name>.svg` files now carry the grain as a built-in filter, so they look right without `pencil.css`.
- **Changed: icon data is smaller.** The pencil lines are drawn from the ink when an icon is rendered, so icon objects no longer have a `pencil` field (`{ name, ink, dot }` only). Each icon adds about 40% less to a bundle, and the whole-set script build drops from 65 KB to 43 KB gzipped. If you read `icon.pencil` yourself, use `iconPaths(icon, { pencil: true })` instead.
- **Changed: printer** is redrawn (a wider body, a short paper tray and a sheet coming out at the bottom); the old one read like a person standing.

## 0.2.1 — 2026-10-04

No changes to the icons or the code.

- `package.json` has a `funding` link, so the project shows up in `npm fund`.
- The README on npm now shows a preview of the whole set and links the site, the changelog and GitHub Sponsors.

## 0.2.0 — 2026-10-03

119 new glyphs (54 → 173).

- **Interface:** more-vertical, maximize, minimize, refresh-cw, rotate-cw, undo, redo, corner-down-left, log-in, log-out, share, link, paperclip, save, printer, square-pen, zoom-in, zoom-out, circle-x, circle-plus, circle-help, bell, loader, eye-off, unlock, settings, sliders, heart, star, bookmark, tag, key, flag, inbox, archive, cloud, globe, phone, users, user-plus, sidebar, columns, square, circle, arrow-down-left, arrow-down-right, arrow-up-left, chevrons-left, chevrons-right
- **Media and devices:** play, pause, skip-forward, skip-back, volume-2, volume-x, mic, headphones, camera, video, monitor, smartphone, laptop, wifi, battery, power, sun, moon, zap, bell-off
- **Text, files and code:** type, bold, italic, underline, align-left, align-center, align-right, quote, hash, at-sign, code, braces, database, server, bug, git-commit, git-merge, git-pull-request, package, file-text, file-plus, folder-open
- **Data and commerce:** chart-bar, chart-line, chart-pie, trending-up, activity, map, navigation, shopping-cart, credit-card, gift, message-circle, smile, thumbs-up, lightbulb, book, coffee
- **Drafting:** eraser, protractor, t-square, pen-nib, brush, palette, scissors, crop, move, dimension, angle, bezier

## 0.1.2 — 2026-10-03

- Fixed: the plain SVG files (`icons/*.svg`, `pencil/*.svg`) and `toSvg()` strings wrote a bare `data-sketch` attribute on the root element, which is invalid XML, so the files didn't open as images. It's now `data-sketch=""`. `sprite.svg`, inline use in HTML and the React components weren't affected.

## 0.1.1 — 2026-10-02

- First release published from GitHub Actions with npm provenance. No code changes.

## 0.1.0 — 2026-10-02

- First release: 54 glyphs, React components, `toSvg` / `createElement` / `replaceIcons`, a UMD build for script tags, plain SVG files, a sprite, the pencil variant and the freehand engine (`@matita/icons/engine`).
