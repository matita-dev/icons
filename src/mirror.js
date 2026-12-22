/* Direction-aware glyphs: the ones whose meaning follows the reading direction, so an app in a right-to-left layout
   (Arabic, Hebrew, Persian) wants them flipped horizontally: arrows and chevrons that point forward or back, undo and
   redo, sign in and out, sidebars and side panels, text alignment, speech bubbles, replies and calls. Symmetric glyphs, media controls (play, skip), clocks,
   refresh and rotate arrows, logos and anything with a drawn letter or number are not listed.
   The build ships this as `MIRROR`, as the `mirror` field of icons.json and keywords.json, and the React `mirror` prop
   draws any icon flipped. `scripts/lint.mjs` checks every entry is a glyph. 
   Left out on purpose because apps differ on them: external-link and the toggles. */
export const MIRROR = [
  'arrow-right', 'arrow-left', 'arrow-up-right', 'arrow-up-left', 'arrow-down-right', 'arrow-down-left',
  'chevron-right', 'chevron-left', 'chevrons-right', 'chevrons-left',
  'corner-down-left', 'corner-up-left', 'corner-up-right', 'circle-arrow-left',
  'undo', 'redo', 'forward', 'send', 'share',
  'log-in', 'log-out', 'sidebar', 'panels-top-left',
  'align-left', 'align-right', 'quote', 'clipboard-paste-right',
  'message-square', 'message-circle',
  'arrow-big-left', 'arrow-big-right', 'move-left', 'move-right', 'circle-arrow-right', 'circle-chevron-left', 'circle-chevron-right',
  'panel-left-close', 'panel-left-open', 'panel-right', 'panel-right-close', 'panel-right-open',
  'reply-all', 'message-square-reply', 'message-square-share', 'message-square-quote', 'text-quote',
  'phone-forwarded', 'phone-incoming', 'phone-outgoing'
];
