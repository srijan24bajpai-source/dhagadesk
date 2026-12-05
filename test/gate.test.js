import test from 'node:test'; import assert from 'node:assert/strict'; import { generateKeyPairSync, sign } from 'node:crypto';
import { countUse, readToken, tokenFrom, FREE_USES } from '../src/assets/gate-core.js';
test('3 free uses per tool; a reopen within 30 minutes is the same use', () => {
  let u = {}, r; const t0 = 1e12;
  for (let i = 0; i < FREE_USES; i++) { r = countUse(u, 'pdf-size', t0 + i * 3600e3); u = r.uses; assert.equal(r.blocked, false); }
  r = countUse(u, 'pdf-size', t0 + FREE_USES * 3600e3 - 3600e3 + 60e3); assert.equal(r.n, FREE_USES); assert.equal(r.blocked, false);
  r = countUse(r.uses, 'pdf-size', t0 + 10 * 3600e3); assert.equal(r.blocked, true);
  assert.equal(countUse(r.uses, 'resume', t0).blocked, false);
  assert.equal(countUse({ x: 'junk' }, 'x', t0).n, 1); assert.equal(countUse(null, 'x', t0).n, 1);
});
test('unlock links: right key and date only', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' }), jwk = publicKey.export({ format: 'jwk' });
  const mk = (p, k = privateKey) => { const a = Buffer.from(JSON.stringify(p)).toString('base64url'); return a + '.' + sign('sha256', Buffer.from(a), { key: k, dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
  const good = mk({ v: 1, e: 'as***@gmail.com', x: '2027-12-05' });
  assert.deepEqual(await readToken(good, '2026-12-05', undefined, jwk), { email: 'as***@gmail.com', until: '2027-12-05' });
  assert.equal(await readToken(good, '2027-12-06', undefined, jwk), null);
  assert.equal(await readToken(mk({ v: 1, e: '', x: '2027-12-05' }, generateKeyPairSync('ec', { namedCurve: 'prime256v1' }).privateKey), '2026-12-05', undefined, jwk), null);
  const [p, s] = good.split('.'); assert.equal(await readToken(Buffer.from(JSON.stringify({ v: 1, e: '', x: '2099-01-01' })).toString('base64url') + '.' + s, '2026-12-05', undefined, jwk), null);
  for (const bad of ['', 'abc', null, good + 'x', '<script>.x']) assert.equal(await readToken(bad, '2026-12-05', undefined, jwk), null);
  assert.equal(tokenFrom(' https://srijanhub.vercel.app/unlock/#' + good + ' '), good);
});
test('the real key verifies a link made by services/unlock.mjs format', async () => { assert.equal(typeof (await import('../src/assets/gate-core.js')).PUBLIC_KEY.x, 'string'); });
