/* Compiled, never run: how an app uses the published types. A line under @ts-expect-error must stay an error. */
import * as React from 'react';
import { toSvg, iconPaths, createElement, replaceIcons, icons, names, ALIASES, APPROXIMATE_ALIASES, MIRROR, KEYWORDS, DEFAULTS, Search, SearchIcon } from '@matita/icons';
import type { SketchIconData, SketchIconName, SketchGlyphName } from '@matita/icons';
import { SketchIcon, SketchIconProvider, createSketchIcon, ArrowRight, ArrowRightIcon, House } from '@matita/icons/react';
import type { SketchIconProps, SketchIconComponent } from '@matita/icons/react';
import { ArrowRight as ShadcnArrowRight, CheckIcon } from '@matita/icons/shadcn';
import { drawIcon, drawSource, exact, hash, prng, DEFS } from '@matita/icons/engine';
import { defineMatita, resolveConfig, validateConfig, resolveMode, CONFIG_DEFAULTS } from '@matita/icons/config';
import type { MatitaConfig, ResolvedMatitaConfig, MatitaMode } from '@matita/icons/config';
import { configToCss, rootAttrs, modeScript } from '@matita/icons/config-css';

const glyph: SketchGlyphName = 'arrow-right';
const alias: SketchIconName = 'house';
const data: SketchIconData = drawIcon(glyph, { seed: 2, wobble: 0.5, defs: DEFS });
const svg: string = toSvg(data, { size: 24, pencil: true, rough: 0.5, draw: true, title: 'Next', attrs: { 'data-x': 1 } });
const paths: { d: string }[] = iconPaths(Search, { strokeWidth: 2 });
export const order: (string | number | undefined)[] = iconPaths(Search, { draw: true }).flatMap(p => [p.pathLength, p.style]);
export const element = (): SVGSVGElement => createElement(SearchIcon);
export const swap = () => replaceIcons({ icons, aliases: ALIASES });
export const lists = [names, MIRROR, APPROXIMATE_ALIASES, KEYWORDS.search, DEFAULTS.size, icons[glyph], ALIASES['house']];
export const engine = [exact(DEFS.search), drawSource(DEFS.search, 'search'), prng(hash('a'))()];

const config: MatitaConfig = defineMatita({ look: { mode: 'system' }, icons: { size: 20, mirror: 'auto' } });
const resolved: ResolvedMatitaConfig = resolveConfig([config, null], { warn: () => {} });
const mode: MatitaMode = resolveMode(resolved, true);
export const configured = [mode, validateConfig(config), CONFIG_DEFAULTS.icons.size, configToCss(config), rootAttrs(config)['data-mode'], modeScript(config)];
export const provided = <SketchIconProvider config={config}><ArrowRight /></SketchIconProvider>;

const Custom: SketchIconComponent = createSketchIcon(data);
const props: SketchIconProps = { size: 20, color: 'red', strokeWidth: 2, weight: 2, pencil: true, rough: 1, title: 'Go', mirror: true, draw: true, className: 'x', onClick: () => {} };
export const ui = (ref: React.RefObject<SVGSVGElement>) => (
  <SketchIconProvider size={20} pencil>
    <ArrowRight {...props} ref={ref} />
    <ArrowRightIcon mirror />
    <House aria-label="Home" />
    <Custom />
    <SketchIcon name={alias} seed={3} wobble={0} mirror />
    <ShadcnArrowRight mirror />
    <CheckIcon size="1em" />
  </SketchIconProvider>
);
export const found: boolean = SketchIcon.has('search') && svg.length > paths.length;

// @ts-expect-error not a mode
export const badMode: MatitaConfig = { look: { mode: 'sepia' } };
// @ts-expect-error not an icon name
export const badName: SketchIconName = 'no-such-icon';
// @ts-expect-error not an icon name
export const badProp = <SketchIcon name="no-such-icon" />;
// @ts-expect-error mirror is a boolean
export const badMirror = <ArrowRight mirror="yes" />;
// @ts-expect-error draw is a boolean
export const badDraw = <ArrowRight draw={0.5} />;
// @ts-expect-error wobble belongs to SketchIcon, not to the named components
export const badWobble = <ArrowRight wobble={1} />;
