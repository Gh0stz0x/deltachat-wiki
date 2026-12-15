import type { PageLoad } from './$types';
import { fetchDocs } from '$lib/docs';

export const load: PageLoad = async ({ parent, data }) => {
    const { lang } = await parent();
    const docs = await fetchDocs(lang) || [];

    return {
        community: data.community,
        docs,
        lang
    };
};
