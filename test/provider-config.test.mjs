import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const R = await import('../dist/react/index.js');
const icon = props => h(R.SketchIcon, { name: 'star', ...props });
const html = (ctx, props) => renderToStaticMarkup(h(R.SketchIconProvider, ctx, icon(props)));

test('SketchIconProvider config: the icons part sets the same defaults as the props', () => {
  assert.equal(html({ config: { icons: { size: 32, strokeWidth: 2, pencil: true, rough: 0.5 } } }), html({ size: 32, strokeWidth: 2, pencil: true, rough: 0.5 }));
});

test('SketchIconProvider config: priority is parent, config, provider props, icon props', () => {
  const outer = ({ children }) => h(R.SketchIconProvider, { size: 20, color: 'red' }, children);
  const out = (ctx, props) => renderToStaticMarkup(h(outer, null, h(R.SketchIconProvider, ctx, icon(props))));
  assert.match(out({ config: { icons: { size: 24 } } }), /width="24"/);
  assert.match(out({ config: { icons: { size: 24 } } }), /stroke="red"/);                 // a field the config leaves out keeps the parent's value
  assert.match(out({ config: { icons: { size: 24 } }, size: 28 }), /width="28"/);          // provider props beat config
  assert.match(out({ config: { icons: { size: 24 }, look: { mode: 'pencil' } }, size: 28 }, { size: 40 }), /width="40"/); // icon props beat both
});

test('SketchIconProvider config: no config, and an empty config, change nothing', () => {
  assert.equal(html({}), html({ config: {} }));
  assert.equal(html({ size: 18 }), html({ size: 18, config: undefined }));
});

test('SketchIconProvider config: invalid values fall back and do not throw; "auto" sets nothing', () => {
  const warn = console.warn; console.warn = () => {};
  try { assert.equal(html({ config: { icons: { size: -4, pencil: 'auto' } } }), html({})); } finally { console.warn = warn; }
});
