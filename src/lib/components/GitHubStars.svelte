<script lang="ts">
	import { Star } from '@lucide/svelte';
	import snapshot from '$lib/clientStars.json';
	import { getI18n } from '$lib/i18n.svelte';

	let { source }: { source: string } = $props();
	const i18n = getI18n();
	const stars: Record<string, number> = snapshot.stars;
	const repo = $derived(source.replace('https://github.com/', '').split('/').slice(0, 2).join('/'));
	const count = $derived(stars[repo]);
	const display = $derived(count >= 1000
		? Math.round(count / 100) / 10 + 'k'
		: count?.toLocaleString(i18n.lang));
	const fetched = $derived(new Date(snapshot.date).toLocaleDateString(i18n.lang, {
		dateStyle: 'long', timeZone: 'UTC'
	}));
	const label = $derived(i18n.t('client_stars_fetched') + ' · ' + fetched);
</script>

{#if count !== undefined}
	<span class="stars" title={label}>
		<Star size={15} fill="currentColor" aria-hidden="true" />
		<span class="sr-only">{i18n.t('client_stars')} · {repo} · {label} </span>
		<span class="count" dir="ltr">{display}</span>
	</span>
{/if}

<style>
	.stars { pointer-events: auto; cursor: help; display: inline-flex; gap: 0.32rem; align-items: center; color: var(--text); font-size: 0.875rem; font-weight: 600; font-variant-numeric: tabular-nums; }
	.stars :global(svg) { color: #efb537; }
	.count { text-box: trim-both cap alphabetic; }
</style>
