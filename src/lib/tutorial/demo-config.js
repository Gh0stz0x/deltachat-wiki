// @ts-nocheck
import { routeUrl } from './routes.js';

const maxFragmentLength = 12000;

function webUrl(value, label) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error(`Enter a valid ${label} starting with https:// or http://.`);
  }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error(`Use an HTTP or HTTPS ${label} without embedded credentials.`);
  }
  return url.href;
}

export function demoConfig(input) {
  if (!input || input.v !== 1 || typeof input.server !== 'string' ||
      typeof input.invite !== 'string' || typeof input.name !== 'string' ||
      input.name.length > 100 || input.server.length > 1500 || input.invite.length > 6000) {
    throw new Error('The demo configuration is incomplete or too long.');
  }
  return {
    v: 1,
    server: webUrl(input.server, 'server URL'),
    invite: input.invite.trim() ? webUrl(input.invite, 'contact invite link') : '',
    name: input.name.trim()
  };
}

export function makeShareUrl(input, origin) {
  const bytes = new TextEncoder().encode(JSON.stringify(demoConfig(input)));
  const fragment = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  if (fragment.length > maxFragmentLength) throw new Error('The demo configuration is too long to share.');
  return new URL(routeUrl('/start') + '#' + fragment, origin).href;
}

export function readShareConfig(hash) {
  const fragment = hash.replace(/^#/, '');
  if (!fragment || fragment.length > maxFragmentLength || !/^[\w+/-]+={0,2}$/.test(fragment)) {
    throw new Error('The demo link is missing its configuration or is incomplete.');
  }
  try {
    const base64 = fragment.replaceAll('-', '+').replaceAll('_', '/');
    const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
    return demoConfig(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    throw new Error('The demo link contains an invalid configuration.');
  }
}
