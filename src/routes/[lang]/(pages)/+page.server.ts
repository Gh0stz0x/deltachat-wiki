import { clients } from '$lib/clients';
import type { PageServerLoad } from './$types';

const serverGuides = import.meta.glob('/src/docs/en/servers/*/overview.md');

const showcase = ['estuary', 'deltatouch', 'piirit', 'arcanechat', 'delta-chat-desktop',
	'parla', 'deltagram', 'digues', 'deltacat'];

export const load: PageServerLoad = () => ({
	community: {
		logos: showcase.map(slug => {
			const client = clients.find(item => item.slug === slug);
			if (!client?.logo) throw new Error(`Missing showcase logo for ${slug}`);
			return { slug, name: client.name, logo: client.logo };
		}),
		clients: clients.length,
		platforms: new Set(clients.flatMap(client => client.platforms)).size,
		servers: Object.keys(serverGuides).length
	}
});
