import { expect, test } from 'vitest';
import worker, { redirect } from '../../worker';

const site = 'https://www.majincheng.com';
const env = {
  ASSETS: { fetch: async () => new Response('page') },
  RELAYS: { limit: async () => ({ success: false }) }
};
const ctx = { waitUntil: () => {} };

test('legacy links keep their parameters and stay on this site', () => {
  for (const [from, to] of [
    ['/?open=music', '/os?open=music'],
    ['/zh/os?open=notes', '/os?open=notes'],
    ['/profile', '/os?open=about'],
    ['/pond/', '/']
  ]) {
    expect(redirect(new URL(from, site))?.headers.get('location')).toBe(site + to);
  }
  expect(redirect(new URL('/zh//example.org', site))?.headers.get('location')).toBe(site + '//example.org');
  expect(redirect(new URL('https://majincheng.com/os?open=music'))?.headers.get('location')).toBe(site + '/os?open=music');
});

test('only the room document allows WebAssembly', async () => {
  for (const path of ['/', '/room', '/room/', '/os']) {
    const result = await worker.fetch(new Request(site + path), env, ctx);
    expect(result.headers.get('content-security-policy')?.includes('wasm-unsafe-eval')).toBe(path.startsWith('/room'));
  }
});

test('location uses edge metadata only and never enters the cache', async () => {
  const request = new Request(site + '/api/geo', { headers: { 'x-vercel-ip-latitude': '31' } });
  expect((await worker.fetch(request, env, ctx)).status).toBe(204);
  const response = await worker.fetch(Object.assign(request, { cf: { latitude: '40', longitude: '-74', city: 'New York', regionCode: 'NY' } }), env, ctx);
  expect(response.headers.get('cache-control')).toContain('no-store');
  expect(await response.json()).toMatchObject({ latitude: 40, longitude: -74, region: 'NY', city: 'New York' });
});

test('both relays reject requests over quota before network access', async () => {
  for (const path of ['/api/framing', '/api/lyrics']) expect((await worker.fetch(new Request(site + path), env, ctx)).status).toBe(429);
  expect((await worker.fetch(new Request(site + '/api/songs', { method: 'POST' }), env, ctx)).status).toBe(405);
});
