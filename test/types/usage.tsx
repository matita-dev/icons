/* Compiled, never run: how an app uses the published types. A line under @ts-expect-error must stay an error. */
import * as React from 'react';
import { toSvg, iconPaths, createElement, replaceIcons, icons, names, ALIASES, APPROXIMATE_ALIASES, MIRROR, KEYWORDS, DEFAULTS, Search, SearchIcon } from '@matita/icons';
import type { SketchIconData, SketchIconName, SketchGlyphName } from '@matita/icons';
import { SketchIcon, SketchIconProvider, createSketchIcon, ArrowRight, ArrowRightIcon, House } from '@matita/icons/react';
import type { SketchIconProps, SketchIconComponent } from '@matita/icons/react';
import { ArrowRight as ShadcnArrowRight, CheckIcon } from '@matita/icons/shadcn';
import { drawIcon, drawSource, exact, hash, prng, DEFS } from '@matita/icons/engine';

const glyph: SketchGlyphName = 'arrow-right';
const alias: SketchIconName = 'house';
const data: SketchIconData = drawIcon(glyph, { seed: 2, wobble: 0.5, defs: DEFS });
const svg: string = toSvg(data, { size: 24, pencil: true, rough: 0.5, title: 'Next', attrs: { 'data-x': 1 } });
const paths: { d: string }[] = iconPaths(Search, { strokeWidth: 2 });
export const element = (): SVGSVGElement => createElement(SearchIcon);
export const swap = () => replaceIcons({ icons, aliases: ALIASES });
export const lists = [names, MIRROR, APPROXIMATE_ALIASES, KEYWORDS.search, DEFAULTS.size, icons[glyph], ALIASES['house']];
export const engine = [exact(DEFS.search), drawSource(DEFS.search, 'search'), prng(hash('a'))()];

const Custom: SketchIconComponent = createSketchIcon(data);
const props: SketchIconProps = { size: 20, color: 'red', strokeWidth: 2, weight: 2, pencil: true, rough: 1, title: 'Go', mirror: true, className: 'x', onClick: () => {} };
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

// @ts-expect-error not an icon name
export const badName: SketchIconName = 'no-such-icon';
// @ts-expect-error not an icon name
export const badProp = <SketchIcon name="no-such-icon" />;
// @ts-expect-error mirror is a boolean
export const badMirror = <ArrowRight mirror="yes" />;
// @ts-expect-error wobble belongs to SketchIcon, not to the named components
export const badWobble = <ArrowRight wobble={1} />;
