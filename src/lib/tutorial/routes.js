// @ts-nocheck
export const BASE_PATH = '/tutorial';
export const isWebxdc = import.meta.env.MODE === 'webxdc';

export function readRoute(url = typeof location !== 'undefined' ? new URL(location.href) : new URL('http://localhost/tutorial')) {
  const rawPath = isWebxdc ? (url.searchParams.get('route') ?? '/university') : url.pathname;
  let path = rawPath.replace(/\/$/, '');
  if (!isWebxdc && (path === BASE_PATH || path.startsWith(BASE_PATH + '/'))) {
    path = path.slice(BASE_PATH.length);
  }
  return path;
}

export function routeUrl(path) {
  if (isWebxdc) return '/index.html?route=' + encodeURIComponent(path);
  const normalized = path.replace(/\/$/, '');
  if (!normalized || normalized === '/') return BASE_PATH;
  return BASE_PATH + (normalized.startsWith('/') ? normalized : '/' + normalized);
}
