import { error } from '@sveltejs/kit';
import { clients } from '$lib/clients';
import { supportedLangCodes } from '$lib/languages';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	supportedLangCodes.flatMap(lang => clients.map(({ slug }) => ({ lang, client: slug })));

export const load: PageLoad = ({ params }) => {
	const client = clients.find(item => item.slug === params.client);
	if (!client) error(404, 'Unknown client');
	return { client };
};
