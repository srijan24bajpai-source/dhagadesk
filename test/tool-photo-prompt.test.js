import test from 'node:test'; import assert from 'node:assert/strict'; import { STYLES, build } from '../src/tools/photo-prompt/prompt.js';
const b = { style: 'eighties', light: 'golden', frame: 'half', ratio: '4:5', keep: true };
test('prompt', () => {
  assert.match(build(b), /1980s Indian.*Keep my face exactly.*golden hour.*4:5/); assert.ok(!build({ ...b, keep: false }).includes('Keep my face')); assert.match(build({ ...b, outfit: ' a blue  kurta. ' }), /Clothing: a blue kurta\./);
  assert.ok(build({ ...b, extra: 'x'.repeat(999) }).length < 900); for (const s of Object.keys(STYLES)) assert.ok(build({ ...b, style: s })); for (const k of ['style', 'light', 'frame', 'ratio']) for (const v of ['nope', 'constructor', undefined]) assert.throws(() => build({ ...b, [k]: v }), RangeError);
});
