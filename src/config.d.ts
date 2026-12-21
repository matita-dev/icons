/** Icon data as the icon components and `drawIcon` use it (same shape as `SketchIconData` in the main entry). */
export interface ConfigIconData { name: string; ink: [string, number][]; dot: string }

export type MatitaMode = 'ink' | 'pencil' | 'blueprint';

/** Defaults a component can take from the config, one entry per component name. Props on the element still win.
    A later release narrows this to the real component names and props. */
export interface MatitaComponentDefaults {
  [component: string]: Record<string, string | number | boolean | undefined> | undefined;
}

export interface MatitaConfig {
  /** How everything is drawn. */
  look?: {
    /** 'system' (the default) follows prefers-color-scheme through `systemModes`. Saving the user's choice is the app's job. */
    mode?: MatitaMode | 'system';
    /** Which mode 'system' means in a light and in a dark colour scheme. Default { light: 'ink', dark: 'blueprint' }. */
    systemModes?: { light?: MatitaMode; dark?: MatitaMode };
    /** Construction grid behind the page. Default 'none'. */
    grid?: 'none' | 'lines' | 'dots';
    /** 'auto' (the default) follows the mode: sketchy in pencil, clean in ink and blueprint. */
    hand?: 'sketchy' | 'clean' | 'auto';
    /** How loose the hand is, 0 to 1 (clamped). Default 1. */
    roughness?: number;
    /** How heavy the lines are, 0.5 to 3 (clamped). Default 1. */
    lineWeight?: number;
    /** Paper grain, 0 to 1 (clamped). Default 1. */
    texture?: number;
    /** Default 'hand'. */
    lettering?: 'hand' | 'plain';
  };
  /** 'full' (default) still yields to the OS reduced-motion setting; 'reduced' and 'off' force it. */
  motion?: 'full' | 'reduced' | 'off';
  /** Draw linework in when it mounts. Default false. */
  drawOnMount?: boolean;
  /** Animation lengths in ms. Defaults fast 120, base 200, slow 420, draw 900. */
  durations?: Partial<Record<'fast' | 'base' | 'slow' | 'draw', number>>;
  theme?: {
    /** Custom properties set on every mode, e.g. { '--blue-500': '#1d4ed8' }. Names must start with `--`. */
    tokens?: Record<string, string>;
    /** Custom properties for one mode only; wins over `tokens` in that mode. */
    modes?: Partial<Record<MatitaMode, Record<string, string>>>;
  };
  icons?: {
    /** px. Default 16. */
    size?: number;
    /** Stroke width on the 24 grid. Default 1.6. */
    strokeWidth?: number;
    /** Default 'currentColor'. */
    color?: string;
    /** 'auto' (the default) is on in pencil mode. */
    pencil?: boolean | 'auto';
    /** Pencil texture, 0 to 1 (clamped). Default 0. */
    rough?: number;
    /** Salt for the deterministic drawing. Default 0. */
    seed?: number;
    /** 'auto' (the default) mirrors the MIRROR glyphs when the page is right-to-left. */
    mirror?: boolean | 'auto';
    /** A name that resolves to another glyph: { cog: 'settings-2' }. */
    aliases?: Record<string, string>;
    /** A name that draws your own glyph: { search: MyGlyph }. */
    replace?: Record<string, ConfigIconData>;
    /** Glyph for a name that is not found. false (the default) draws nothing. */
    fallback?: string | false;
    /** 'require' warns in development when a non-decorative icon has no title. Default 'decorative'. */
    titlePolicy?: 'decorative' | 'require';
  };
  /** Defaults per component. */
  components?: MatitaComponentDefaults;
  /** Built-in English words, in one place. */
  labels?: Partial<Record<LabelKey, string>>;
  /** The glyph each component uses for its own parts. */
  parts?: Partial<Record<PartKey, string>>;
}

export type LabelKey = 'close' | 'dismiss' | 'remove' | 'breadcrumb' | 'trendUp' | 'trendDown' | 'trendFlat' | 'info' | 'success' | 'warning' | 'error';
export type PartKey = 'close' | 'check' | 'chevronDown' | 'chevronLeft' | 'chevronRight' | 'info' | 'success' | 'warning' | 'error' | 'empty';

/** A config with every field filled in, as `resolveConfig` returns it. */
export interface ResolvedMatitaConfig {
  look: Required<NonNullable<MatitaConfig['look']>> & { systemModes: Record<'light' | 'dark', MatitaMode> };
  motion: 'full' | 'reduced' | 'off';
  drawOnMount: boolean;
  durations: Record<'fast' | 'base' | 'slow' | 'draw', number>;
  theme: { tokens: Record<string, string>; modes: Partial<Record<MatitaMode, Record<string, string>>> };
  icons: Required<NonNullable<MatitaConfig['icons']>>;
  components: MatitaComponentDefaults;
  labels: Record<LabelKey, string>;
  parts: Record<PartKey, string>;
}

/** Every field with its default. `resolveConfig({})` equals this. */
export declare const CONFIG_DEFAULTS: Readonly<ResolvedMatitaConfig>;
export declare const MODES: MatitaMode[];
export declare const MODE_CHOICES: (MatitaMode | 'system')[];
export declare const GRIDS: ('none' | 'lines' | 'dots')[];
export declare const HANDS: ('sketchy' | 'clean' | 'auto')[];
export declare const LETTERINGS: ('hand' | 'plain')[];
export declare const MOTIONS: ('full' | 'reduced' | 'off')[];
export declare const TITLE_POLICIES: ('decorative' | 'require')[];
export declare const LABEL_KEYS: LabelKey[];
export declare const PART_KEYS: PartKey[];
export declare const DURATION_KEYS: ('fast' | 'base' | 'slow' | 'draw')[];

/** Returns the config unchanged; it exists so an editor types the object you write. */
export declare function defineMatita<const C extends MatitaConfig>(config: C): C;
/** Lists what is wrong with a config, one message per problem. An empty list means it is fine. */
export declare function validateConfig(config: unknown): string[];
/** One config, or a list from lowest to highest priority, merged over the defaults. Invalid values fall back to the layer below;
    problems go to `opts.warn` or, by default, to console.warn once each (nothing when NODE_ENV is "production"). */
export declare function resolveConfig(config?: MatitaConfig | null | (MatitaConfig | null | undefined)[], opts?: { warn?: (messages: string[]) => void }): ResolvedMatitaConfig;
/** The mode to draw with. For look.mode 'system' pass whether the page prefers dark; on the server leave it out (light). */
export declare function resolveMode(resolved: Pick<ResolvedMatitaConfig, 'look'>, prefersDark?: boolean): MatitaMode;
