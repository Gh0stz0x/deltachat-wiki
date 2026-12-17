import type { cores } from './clientCores';

export interface Client {
	slug: string;
	name: string;
	publisher: string;
	developers?: { name: string; url: string }[];
	platforms: string[];
	stack: string;
	core: keyof typeof cores;
	integration: string;
	patches?: string;
	source: string;
	features: string[];
	// i18n key suffix (client_<about>) for a short intro paragraph
	about?: string;
	status?: 'preview' | 'prototype' | 'historical' | 'archived';
	// Default branch unchanged for at least 12 months at the December 2026 review.
	lastCommit?: string;
	logo?: string;
	accent?: string;
	terminalBadge?: boolean;
	screenshots: string[];
	screenshotSource?: string;
	requirements?: string;
	packages?: string;
	license?: string;
	website?: string;
	more?: string;
	download?: string;
	stores?: { name: string; badge: string; url: string }[];
	appStore?: string;
}

const profiles = import.meta.glob<Client>('./clients/*.json', { eager: true, import: 'default' });

export const clients = Object.entries(profiles).map(([path, client]) => {
	if (path !== `./clients/${client.slug}.json`) throw new Error(`Client slug does not match ${path}`);
	return client;
});

export function maintainers(client: Client) {
	const owner = new URL(client.source);
	return client.developers ?? [{
		name: client.publisher,
		url: new URL('/' + owner.pathname.split('/')[1], owner).href
	}];
}
