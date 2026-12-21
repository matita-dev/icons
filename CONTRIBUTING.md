# Contributing

Thanks for helping. Icon requests, new glyphs, bug fixes and docs fixes are all welcome.

## Request an icon

Open an [icon request](https://github.com/matita-dev/icons/issues/new?template=icon-request.yml).
Say what it's for, so the name and the drawing fit how it will be used.

## Add an icon

Glyphs are drafting primitives on a 24 grid in `src/defs.js`, separated by `;`:

| Code | Primitive | Arguments |
|---|---|---|
| `L` | line | `x1 y1 x2 y2` |
| `P` | open polyline | `x y x y …` |
| `Z` | closed polyline | `x y x y …` |
| `R` | rect | `x y w h` |
| `C` | circle | `cx cy r` |
| `E` | ellipse | `cx cy rx ry` |
| `A` | arc | `cx cy r a0 a1` (degrees, 0 = +x, 90 = down) |
| `Q` | quadratic curve | `x1 y1 cx cy x2 y2` |
| `S` | one smooth line through points | `x y  x y  …` at least two points; repeat the first point at the end for a closed loop |
| `B` | one curved line (pen-tool path) | `x y  c1x c1y c2x c2y x y  …` a start point, then per segment two curve handles and the end point |
| `O` | dot | `cx cy` |

Guidelines:

- Use a short, descriptive kebab-case name that says what the icon shows (`arrow-right`, not `next`).
- Keep to 2–5 primitives and stay inside the 1–23 grid. No fills.
- Don't try to remove the wobble. Overshooting lines, crossed corners and overlapping circles are the style.
- Check it next to its neighbours at 16px and 24px (open the generated `dist/svg/<name>.svg` files).

Then run:

```sh
npm ci
npm run build          # lints the sources and builds dist/
npm test
```

`npm run build` fails if a glyph uses an unknown primitive, has the wrong number of arguments,
leaves the grid, or draws nothing.

## Breaking changes

Read "Versioning" in the README and [docs/api.md](docs/api.md) before you change anything public. In short:

- Removing or renaming a public name, changing a prop's meaning or default, dropping a supported Node or React version, moving a file path or changing a JSON field is **breaking**. It waits for a major version.
- Redrawing a glyph, adding glyphs, alternate names, props, options or entries is **not breaking**.
- To rename a glyph, give it the new name and move the old name into `ALIASES` in `src/aliases.js` (it must keep working for the whole 1.x line). Update the tests and the CHANGELOG in the same PR.
- `npm run release-check` fails if a name exported by the previous release is gone (see RELEASING.md).

## Pull requests

- One icon or one fix per PR where possible.
- Include a screenshot of the new glyph from `dist/svg/`.
- Don't commit `dist/`; it's generated.
- CI must pass (`test` job).

## Releases

Maintainers release by bumping the version and pushing a `v*` tag. GitHub Actions publishes to npm with provenance.

By contributing you agree that your work is released under the MIT license.
