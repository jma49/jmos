import { resolve4, resolve6 } from 'node:dns/promises';
import { checkFraming, type Ask } from '../api/framing';
import { GET as geo } from '../api/geo';
import { GET as keepalive } from '../api/keepalive';
import { GET as lyrics } from '../api/lyrics';
import { GET as songs } from '../api/songs';
import { DOMAIN, SITE_URL } from '../src/config/site';
import config from '../vercel.json';

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RELAYS: { limit(options: { key: string }): Promise<{ success: boolean }> };
};
type Context = { waitUntil(promise: Promise<unknown>): void };
type EdgeRequest = Request & { cf?: Record<string, unknown> };

export function redirect(url: URL) {
  const path = url.pathname;
  if (url.hostname === DOMAIN) return Response.redirect(SITE_URL + path + url.search, 308);
  const rule = config.redirects.find((r) => r.source === path && (!r.has || url.searchParams.has('open')));
  const destination = rule?.destination ?? (path.startsWith('/zh/') ? path.slice(3) : null);
  if (!destination) return null;
  // Assign pathname so a doubled slash can never change the destination host.
  const target = new URL(url);
  const [pathname, query] = destination.split('?');
  target.pathname = pathname;
  for (const [key, value] of new URLSearchParams(query)) target.searchParams.set(key, value);
  return Response.redirect(target.href, rule?.permanent === false ? 307 : 308);
}

function locationResponse(request: EdgeRequest) {
  const headers = new Headers();
  const fields = { city: 'city', 'country-region': 'regionCode', country: 'country', latitude: 'latitude', longitude: 'longitude', timezone: 'timezone' };
  for (const [key, field] of Object.entries(fields)) {
    const value = request.cf?.[field];
    if (typeof value === 'string') headers.set('x-vercel-ip-' + key, encodeURIComponent(value));
  }
  return geo(new Request(request.url, { headers }));
}

// Workers fetch uses Cloudflare's public network. Validate both address
// families before every hop and never forward a visitor's headers.
async function addresses(host: string) {
  const results = await Promise.allSettled([resolve4(host), resolve6(host)]);
  return results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
}
const ask: Ask = async ({ url }) => {
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(5000),
    headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0 (compatible; majincheng.com frame check)' }
  });
  await response.body?.cancel();
  return { status: response.status, headers: response.headers };
};

async function api(request: EdgeRequest, env: Env, ctx: Context, path: string) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET' } });
  if (path === '/api/geo') return locationResponse(request);
  if (path === '/api/keepalive') return keepalive();
  if (path === '/api/lyrics' || path === '/api/framing') {
    const limit = await env.RELAYS.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
    if (!limit.success) return new Response('Too many requests', { status: 429 });
  } else if (path !== '/api/songs') return new Response(null, { status: 404 });
  const cache = (caches as CacheStorage & { default: Cache }).default;
  const key = path === '/api/songs' ? new URL(path, request.url).href : request.url;
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await (path === '/api/songs' ? songs() : path === '/api/lyrics' ? lyrics(request) : checkFraming(request, addresses, ask));
  if (response.headers.get('cache-control')?.includes('s-maxage')) ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

export default {
  async fetch(request: EdgeRequest, env: Env, ctx: Context) {
    const url = new URL(request.url);
    const moved = redirect(url);
    if (moved) return moved;
    const response = url.pathname.startsWith('/api/') ? await api(request, env, ctx, url.pathname) : await env.ASSETS.fetch(request);
    const result = new Response(response.body, response);
    for (const header of config.headers[0].headers) result.headers.set(header.key, header.value);
    if (/^\/room(?:\/|\/index\.html)?$/.test(url.pathname)) {
      for (const header of config.headers[1].headers) result.headers.set(header.key, header.value);
    }
    return result;
  },
  async scheduled() {
    if (!(await keepalive()).ok) throw new Error('Supabase keepalive failed');
  }
};
