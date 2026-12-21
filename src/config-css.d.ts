import type { MatitaConfig } from './config.js';

type Layers = MatitaConfig | null | undefined | (MatitaConfig | null | undefined)[];
type Warn = { warn?: (messages: string[]) => void };

/** CSS that sets `theme.tokens`, `theme.modes` and `durations`, and beats the palette blocks of ui.css without !important.
    Same input, same output; '' when none of those are set. Bad names and unsafe values are left out and reported to `opts.warn`. */
export declare function configToCss(config?: Layers, opts?: Warn): string;
/** Attributes for <html>: data-mode, data-grid, data-lettering, data-motion, only for fields the config sets. */
export declare function rootAttrs(config?: Layers, opts?: Warn & { prefersDark?: boolean }): Partial<Record<'data-mode' | 'data-grid' | 'data-lettering' | 'data-motion', string>>;
/** Inline script text (no tags) that sets data-mode from prefers-color-scheme before paint. '' unless look.mode is 'system'. */
export declare function modeScript(config?: Layers, opts?: Warn): string;
