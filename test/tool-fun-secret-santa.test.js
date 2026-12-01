import test from 'node:test'; import assert from 'node:assert/strict';
import { parseNames, parsePairs, draw, note } from '../src/tools/fun-secret-santa/santa.js';
const N = ['Asha', 'Ravi', 'Meena', 'Karan', 'Zoya', 'Dev'];
test('names are cleaned and checked', () => {
  assert.deepEqual(parseNames(' Asha \r\n\nRavi  Kumar\nMeena'), ['Asha', 'Ravi Kumar', 'Meena']);
  for (const bad of ['', 'a\nb', 'a\nb\nA', 'a,b\nc\nd', 'a\nb\n' + 'x'.repeat(41), Array.from({ length: 61 }, (_, i) => 'n' + i).join('\n')]) assert.throws(() => parseNames(bad), RangeError);
});
test('pairs are checked', () => {
  assert.deepEqual(parsePairs('asha, RAVI\n\nMeena,Karan', N), [[0, 1], [2, 3]]);
  for (const bad of ['Asha', 'Asha, Asha', 'Asha, Nobody', 'Asha, Ravi, Dev', ',Ravi']) assert.throws(() => parsePairs(bad, N), RangeError);
});
test('every draw is a valid circle of gifts that respects pairs', () => {
  const pairs = [[0, 1], [2, 3]];
  for (let t = 0; t < 300; t++) {
    const r = draw(N, pairs), got = r.map((x) => x.receiver);
    assert.deepEqual(r.map((x) => x.giver), N); assert.equal(new Set(got).size, N.length);
    r.forEach((x, i) => { assert.notEqual(x.giver, x.receiver); const g = i, rc = N.indexOf(x.receiver); for (const [a, b] of pairs) assert.ok(!((g === a && rc === b) || (g === b && rc === a))); });
  }
});
test('three people always give a ring; impossible rules are refused', () => {
  for (let t = 0; t < 50; t++) { const r = draw(['A', 'B', 'C']); assert.ok(r.every((x) => x.giver !== x.receiver)); assert.equal(new Set(r.map((x) => x.receiver)).size, 3); }
  assert.throws(() => draw(['A', 'B', 'C'], [[0, 1]]), RangeError); assert.throws(() => draw(['A', 'B']), RangeError);
});
test('draw is random and handles 60 people', () => {
  const seen = new Set(); for (let t = 0; t < 60; t++) seen.add(draw(N).map((x) => x.receiver).join()); assert.ok(seen.size > 10);
  const big = Array.from({ length: 60 }, (_, i) => 'P' + i); assert.equal(draw(big, big.slice(1).map((_, i) => [i, i + 1])).length, 60);
});
test('note text', () => {
  assert.equal(note({ giver: 'A', receiver: 'B' }), 'Secret Santa: A, you give a gift to B. Keep it a secret.');
  assert.match(note({ giver: 'A', receiver: 'B', budget: 'Rs 500', date: '24 Dec' }), /Budget: Rs 500\. Gift exchange: 24 Dec\./);
});
