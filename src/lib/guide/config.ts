// Guide links: deltachat.wiki/i?x=<base64url JSON>
// The payload is versioned so new options can be added without breaking old links.

export type GuideConfig = {
	v: 1;
	/** Guide language code (en, fa, ru, es, it). */
	l: string;
	/** Invite fragment: everything after "#" in https://i.delta.chat/#… */
	i: string;
	/** Sender name shown in the guide (optional). */
	n?: string;
	/** Custom server address, e.g. "chat.example.org" (optional). */
	s?: string;
	/** 1 when the custom server is a Madmail server. */
	m?: 1;
	/** Extra step ids to append (see steps.ts). Reserved for future extensions. */
	e?: string[];
};

const MAX_LENGTH = 6000;

export function encodeGuide(config: GuideConfig): string {
	const bytes = new TextEncoder().encode(JSON.stringify(config));
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function decodeGuide(value: string | null): GuideConfig | null {
	if (!value || value.length > MAX_LENGTH || !/^[\w-]+$/.test(value)) return null;
	try {
		const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'));
		const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
		const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
		if (data?.v !== 1 || typeof data.i !== 'string' || typeof data.l !== 'string') return null;
		return {
			v: 1,
			l: data.l,
			i: data.i,
			n: typeof data.n === 'string' ? data.n.slice(0, 100) : undefined,
			s: typeof data.s === 'string' ? normalizeServer(data.s) ?? undefined : undefined,
			m: data.m === 1 ? 1 : undefined,
			e: Array.isArray(data.e) ? data.e.filter((id: unknown) => typeof id === 'string') : undefined
		};
	} catch {
		return null;
	}
}

/**
 * Accepts the link copied from Delta Chat ("https://i.delta.chat/#…")
 * or the raw QR text ("OPENPGP4FPR:…#a=…&n=…") and keeps only the important part.
 */
export function parseInvite(input: string): { fragment: string; name: string } | null {
	const text = input.trim();
	let fragment = '';
	if (/^https?:\/\/i\.delta\.chat\/?#/i.test(text)) {
		fragment = text.slice(text.indexOf('#') + 1);
	} else if (/^openpgp4fpr:/i.test(text)) {
		fragment = text.slice('openpgp4fpr:'.length).replace('#', '&');
	} else {
		return null;
	}
	const [fingerprint, ...rest] = fragment.split('&');
	if (!/^[0-9A-Fa-f]{40}$/.test(fingerprint)) return null;
	const params = new URLSearchParams(rest.join('&'));
	return { fragment, name: (params.get('n') ?? '').trim() };
}

export function inviteUrl(fragment: string): string {
	return 'https://i.delta.chat/#' + fragment;
}

/** Turns "https://Chat.Example.org/path" or "chat.example.org" into "chat.example.org". */
export function normalizeServer(input: string): string | null {
	const text = input.trim();
	if (!text) return null;
	try {
		const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
		if (url.username || url.password || !url.hostname.includes('.') && !/^\[.*\]$|^\d+\.\d+\.\d+\.\d+$/.test(url.hostname)) {
			return null;
		}
		return url.host.toLowerCase();
	} catch {
		return null;
	}
}
