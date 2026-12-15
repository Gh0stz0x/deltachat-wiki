<script lang="ts">
	import { getI18n } from '$lib/i18n.svelte';

	let { directory = false }: { directory?: boolean } = $props();
	const i18n = getI18n();
</script>

<div class="not-prose skeleton" role="status">
	<span class="sr-only">{i18n.t('checklist_info_loading')}</span>
	<div aria-hidden="true">
		<div class="heading" class:compact={directory}></div>
		{#if directory}
			<div class="filters">
				{#each [122, 102, 88, 75, 96, 65, 92, 130, 110, 93, 73, 73, 94, 148] as width}
					<span style:width={width + 'px'}></span>
				{/each}
			</div>
			<div class="cards">
				{#each Array(18) as _, i}
					<div class="card">
						<span class="logo"></span>
						<span class="stars"></span>
						<span class="name" style:width={50 + (i * 13) % 38 + '%'}></span>
						<span class="platform"></span>
					</div>
				{/each}
			</div>
		{:else}
			{#each [96, 100, 91, 67, 0, 100, 84, 95, 55] as width}
				<span class="line" style:width={width + '%'}></span>
			{/each}
		{/if}
	</div>
</div>

<style>
	.skeleton { padding-block: 0.5rem 2rem; }
	span:not(.sr-only), .heading {
		display: block;
		border-radius: 0.45rem;
		background: color-mix(in srgb, var(--text-muted) 16%, transparent);
	}
	.heading { height: 2.4rem; width: 65%; margin-bottom: 2rem; }
	.heading.compact { width: 7rem; height: 1.8rem; }
	.line { height: 0.9rem; margin-bottom: 1rem; }
	.filters { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 1.4rem; }
	.filters span { height: 2.125rem; flex: none; }
	.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr)); gap: 1rem; }
	.card { position: relative; padding: 1.35rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: 1.15rem; }
	.card .logo { width: 3.25rem; aspect-ratio: 1; border-radius: 0.8rem; }
	.stars { position: absolute; top: 1.35rem; inset-inline-end: 1.35rem; width: 2.5rem; height: 0.85rem; }
	.name { height: 1rem; margin-block: 1.55rem 0.65rem; }
	.platform { height: 0.9rem; width: 2rem; }
	@media (max-width: 760px) {
		.filters { flex-wrap: nowrap; overflow: hidden; }
	}
	@media (max-width: 540px) {
		.cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem; }
		.card { padding: 1rem 0.8rem; }
		.card .logo { width: 2.6rem; }
		.name { margin-top: 1rem; }
		.stars { inset-inline-end: 0.8rem; }
	}
	@media (prefers-reduced-motion: no-preference) {
		.skeleton > div { animation: pulse 1.4s ease-in-out infinite alternate; }
	}
	@keyframes pulse { from { opacity: 0.55; } to { opacity: 1; } }
</style>
