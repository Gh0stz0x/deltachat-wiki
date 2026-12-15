<script lang="ts">
	import { Globe, ImageOff, LayoutGrid, Monitor, SlidersHorizontal, Terminal, X } from '@lucide/svelte';
	import { onDestroy, tick } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { clients, maintainers, type Client } from '$lib/clients';
	import { isInactiveClient, lastClientUpdate, rankClients } from '$lib/clientRanking';
	import GitHubStars from '$lib/components/GitHubStars.svelte';
	import ScreenshotCarousel from './ScreenshotCarousel.svelte';
	import ClientLogo from './ClientLogo.svelte';
	import snapshot from '$lib/clientStars.json';
	import { getI18n } from '$lib/i18n.svelte';

	let { title }: { title: string } = $props();
	const i18n = getI18n();
	type ActivityFilter = 'all' | 'recent' | 'old';
	type SortOrder = 'recommended' | 'stars' | 'updated';
	const starsByClient: Record<string, { pushed: string; stars?: number }> = snapshot.activity;
	let sortOrder = $state<SortOrder>('recommended');
	let draftSort = $state<SortOrder>('recommended');
	const updatePeriods = [0, 6, 12, 24] as const;
	let updatePeriod = $state(0);
	let draftUpdatePeriod = $state(0);
	const updateCutoff = $derived.by(() => {
		const cutoff = new Date(snapshot.date);
		const day = cutoff.getUTCDate();
		cutoff.setUTCDate(1);
		cutoff.setUTCMonth(cutoff.getUTCMonth() - updatePeriod);
		const monthEnd = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0));
		cutoff.setUTCDate(Math.min(day, monthEnd.getUTCDate()));
		return cutoff.getTime();
	});
	let activityFilter = $state<ActivityFilter>('all');
	let draftActivity = $state<ActivityFilter>('all');
	let filterDialog: HTMLDialogElement;

	function oldClient(client: Client) {
		return !!client.lastCommit || isInactiveClient(client) || client.status === 'archived' || client.status === 'historical';
	}

	function openFilters() {
		dismiss();
		draftActivity = activityFilter;
		draftSort = sortOrder;
		draftUpdatePeriod = updatePeriod;
		filterDialog.showModal();
	}

	function applyFilters(event: SubmitEvent) {
		event.preventDefault();
		dismiss();
		activityFilter = draftActivity;
		sortOrder = draftSort;
		updatePeriod = draftUpdatePeriod;
		filterDialog.close();
	}
	const ranked = rankClients(clients);
	const platformOrder = ['Windows', 'macOS', 'Linux', 'Android', 'iOS', 'iPadOS', 'Ubuntu Touch',
		'Sailfish OS', 'Terminal', 'Haiku', 'Web', 'Desktop', 'Windows Mobile'];
	const available = new Set(clients.flatMap(client => client.platforms));
	const platforms = ['', ...new Set([...platformOrder, ...available].filter(platform => available.has(platform)))];
	const logos: Record<string, string> = {
		Windows: 'windows', 'Windows Mobile': 'windows', macOS: 'apple', iOS: 'apple',
		iPadOS: 'apple', Linux: 'linux', Android: 'android', 'Ubuntu Touch': 'ubuntu',
		'Sailfish OS': 'sailfishos'
	};
	const symbols = { Web: Globe, Desktop: Monitor, Terminal, '': LayoutGrid };
	let filter = $state('');
	const visibleClients = $derived(ranked.filter(client =>
		(!filter || client.platforms.includes(filter)) &&
		(activityFilter === 'all' || oldClient(client) === (activityFilter === 'old')) &&
		(!updatePeriod || Date.parse(lastClientUpdate(client) ?? '') >= updateCutoff)
	).sort((a, b) => {
		if (sortOrder === 'stars') return (starsByClient[b.slug]?.stars ?? -1) - (starsByClient[a.slug]?.stars ?? -1);
		if (sortOrder === 'updated') return (Date.parse(lastClientUpdate(b) ?? '') || 0) - (Date.parse(lastClientUpdate(a) ?? '') || 0);
		return 0;
	}));
	let highlight = $state<HTMLSpanElement>();

	async function selectPlatform(platform: string) {
		if (filter === platform) return;
		dismiss();
		const previous = highlight?.getBoundingClientRect();
		filter = platform;
		await tick();
		if (!highlight || !previous || prefersReducedMotion.current) return;
		const next = highlight.getBoundingClientRect();
		highlight.animate([
			{ transform: `translate(${previous.left - next.left}px, ${previous.top - next.top}px) scaleX(${previous.width / next.width})` },
			{ transform: 'none' }
		], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
	}

	let preview = $state<{ client: Client; images: string[]; width: number; height: number; x: number; y: number }>();
	let slide = $state(0);
	let leaving: { x: number; y: number; edge: number } | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function dismiss() {
		clearTimeout(timer);
		preview = undefined;
		leaving = undefined;
	}

	function keepOpen() {
		clearTimeout(timer);
		leaving = undefined;
	}

	function leaveCard(event: PointerEvent) {
		clearTimeout(timer);
		if (!preview) return;
		const edge = preview.x > event.clientX ? preview.x : preview.x + preview.width;
		leaving = { x: event.clientX, y: event.clientY, edge };
		timer = setTimeout(dismiss, 650);
	}

	// Protect the triangular path to the panel, even across a neighboring card.
	function approaching(event: PointerEvent) {
		if (!preview || !leaving) return false;
		const { x, y, edge } = leaving;
		const progress = (event.clientX - x) / (edge - x);
		return progress >= 0 && progress <= 1 &&
			event.clientY >= y + (preview.y - y) * progress - 10 &&
			event.clientY <= y + (preview.y + preview.height - y) * progress + 10;
	}

	function schedule(event: PointerEvent, client: Client) {
		if (approaching(event)) return;
		if (preview?.client === client) return keepOpen();
		dismiss();
		if (event.pointerType !== 'mouse') return;
		const card = event.currentTarget as HTMLElement;
		timer = setTimeout(() => {
			if (!card.isConnected) return;
			const rect = card.getBoundingClientRect();
			const gap = 8;
			const right = document.documentElement.clientWidth - rect.right;
			const left = rect.left;
			const width = Math.min(360, Math.max(left, right) - 2 * gap);
			if (width <= 0) return;
			const x = right >= width + 2 * gap ? rect.right + gap : rect.left - gap - width;

			// Keep the panel clear of the sticky navigation, including in Zen mode.
			const top = document.querySelector('.docs-subnav')?.getBoundingClientRect().bottom ?? 0;
			const bottom = window.innerHeight;
			const below = bottom - rect.top;
			const above = rect.bottom - top;
			const desiredHeight = width * 0.74 + 96;
			const alignTop = rect.top >= top && (below >= desiredHeight || rect.bottom > bottom || below >= above);
			const height = Math.min(desiredHeight, alignTop ? below : above, bottom - top);
			if (height <= 0) return;
			const y = Math.max(top, alignTop ? rect.top : rect.bottom - height);
			slide = 0;
			preview = { client, images: client.screenshots, width, height, x, y };
		}, 500);
	}

	onDestroy(dismiss);
</script>

{#snippet platformIcon(platform: string, size: number)}
	{#if platform === 'Haiku'}
		<img class="platform-icon" src="/clients/technology/haiku.ico" alt="" />
	{:else if logos[platform]}
		<span class="platform-icon" aria-hidden="true"
			style:mask={`url(/clients/technology/${logos[platform]}.svg) center / contain no-repeat`}></span>
	{:else}
		{@const Icon = symbols[platform as keyof typeof symbols] ?? Monitor}
		<Icon size={size} aria-hidden="true" />
	{/if}
{/snippet}

<svelte:window onscroll={dismiss} onresize={dismiss} onblur={dismiss}
	onkeydown={(event) => { if (event.key === 'Escape') dismiss(); }} />

{#if preview}
	{@const lastUpdate = lastClientUpdate(preview.client)}
	<div class="not-prose card-preview" class:quiet={!!preview.client.lastCommit || isInactiveClient(preview.client)} role="group"
		onpointerenter={keepOpen} onpointerleave={() => { timer = setTimeout(dismiss, 220); }}
		onfocusin={keepOpen} style:width={preview.width + 'px'} style:height={preview.height + 'px'}
		style:left={preview.x + 'px'} style:top={preview.y + 'px'}>
		<div class="preview-media">
			{#if preview.images.length}
				<ScreenshotCarousel count={preview.images.length} bind:index={slide}>
					{#key slide}
						<img src={preview.images[slide]} alt={preview.client.name} draggable="false"
							onerror={() => { if (preview) preview.images = []; }} />
					{/key}
				</ScreenshotCarousel>
			{:else}
				<ImageOff size={26} />
				<span>{i18n.t('gallery_no_screenshot')}</span>
			{/if}
		</div>
		<div class="preview-info">
			<div class="preview-title">
				<a href={preview.client.website ?? preview.client.source} target="_blank" rel="noopener noreferrer">
					<strong dir="auto">{preview.client.name}</strong>
				</a>
				<GitHubStars source={preview.client.source} />
			</div>
			<span><bdi>{preview.client.platforms.join(' · ')}</bdi></span>
			<span>
				{i18n.t('client_publisher')} ·
				{#each maintainers(preview.client) as person, i}
					{#if i} · {/if}
					<a href={person.url} target="_blank" rel="noopener noreferrer"><bdi>{person.name}</bdi></a>
				{/each}
			</span>
			{#if preview.client.lastCommit || isInactiveClient(preview.client)}
				<small class="inactivity-note">
					{i18n.t('client_inactivity_note')}
					{#if lastUpdate && Number.isFinite(Date.parse(lastUpdate))}
						· <time datetime={lastUpdate}>{new Date(lastUpdate).toLocaleDateString(i18n.lang, {
							dateStyle: 'medium', timeZone: 'UTC'
						})}</time>
					{/if}
				</small>
			{/if}
		</div>
	</div>
{/if}

<div class="not-prose gallery">
	<div class="gallery-heading">
		<h1>{title}</h1>
		<button class="filter-toggle" aria-haspopup="dialog" onclick={openFilters}>
			<SlidersHorizontal size={17} /> {i18n.t('gallery_filters')}
			{#if activityFilter !== 'all' || sortOrder !== 'recommended' || updatePeriod}<span class="filter-count">{Number(activityFilter !== 'all') + Number(sortOrder !== 'recommended') + Number(!!updatePeriod)}</span>{/if}
		</button>
	</div>
	<dialog bind:this={filterDialog} aria-labelledby="gallery-filter-title">
		<form onsubmit={applyFilters}>
			<div class="dialog-heading">
				<h2 id="gallery-filter-title">{i18n.t('gallery_filters')}</h2>
				<button type="button" class="dialog-close" aria-label={i18n.t('gallery_close')} onclick={() => filterDialog.close()}>
					<X size={20} />
				</button>
			</div>
			<div class="dialog-body">

				<label for="gallery-filter-activity">{i18n.t('gallery_activity')}</label>
				<select id="gallery-filter-activity" bind:value={draftActivity}>
						<option value="all">{i18n.t('gallery_activity_all')}</option>
						<option value="recent">{i18n.t('gallery_activity_recent')}</option>
						<option value="old">{i18n.t('gallery_activity_old')}</option>
					</select>
				<label for="gallery-filter-sort">{i18n.t('gallery_sort')}</label>
				<select id="gallery-filter-sort" bind:value={draftSort}>
					<option value="recommended">{i18n.t('gallery_sort_recommended')}</option>
					<option value="stars">{i18n.t('gallery_sort_stars')}</option>
					<option value="updated">{i18n.t('gallery_sort_updated')}</option>
				</select>
				<fieldset class="update-period">
					<legend>{i18n.t('gallery_sort_updated')}</legend>
					<div class="period-options">
						{#each updatePeriods as months}
							<button type="button" aria-pressed={draftUpdatePeriod === months} onclick={() => draftUpdatePeriod = months}>
								{months ? i18n.t('gallery_updated_within_' + months) : i18n.t('gallery_updated_any')}
							</button>
						{/each}
					</div>
				</fieldset>
			</div>
			<div class="dialog-actions">
				<button type="button" onclick={() => { draftActivity = 'all'; draftSort = 'recommended'; draftUpdatePeriod = 0; }}>{i18n.t('gallery_reset')}</button>
				<button type="submit">{i18n.t('gallery_apply')}</button>
			</div>
		</form>
	</dialog>
	{#if visibleClients.length === 0}<p class="filter-empty" role="status">{i18n.t('gallery_no_matches')}</p>{/if}
	<div class="filters">
		{#each platforms as platform}
			<button aria-pressed={filter === platform} onclick={() => selectPlatform(platform)}>
				{#if filter === platform}<span class="highlight" bind:this={highlight}></span>{/if}
				{@render platformIcon(platform, 16)}
				<span class="filter-label">{platform || i18n.t('gallery_all')}</span>
			</button>
		{/each}
	</div>
	<div class="cards">
		{#each visibleClients as client (client.slug)}
			<div class="entry" class:quiet={!!client.lastCommit || isInactiveClient(client)}
				animate:flip={{ duration: prefersReducedMotion.current ? 0 : 280 }}
				in:fade={{ duration: prefersReducedMotion.current ? 0 : 220 }}>
				<a class="card"
					onpointerenter={(event) => schedule(event, client)}
					onpointerleave={leaveCard} onpointerdown={dismiss}
					onpointermove={(event) => { if (leaving && !approaching(event)) schedule(event, client); }}
					style:--tint={client.accent ?? 'var(--primary)'} href="/{i18n.lang}/docs/directory/clients/{client.slug}">
					<span class="watermark" aria-hidden="true"><ClientLogo {client} watermark /></span>
					<ClientLogo {client} />
					<span class="identity">
						<strong dir="auto">{client.name}</strong>
						<span class="platforms">
							{#each client.platforms as platform}
								<span role="img" aria-label={platform} title={platform}>{@render platformIcon(platform, 15)}</span>
							{/each}
						</span>
						{#if client.lastCommit || isInactiveClient(client)}
							<small class="inactivity-note">{i18n.t('client_inactivity_note')}</small>
						{/if}
					</span>
				</a>
				<div class="rating">
					{#if client.website}
						<a class="website" target="_blank" rel="noopener noreferrer" href={client.website} title={client.website}
							aria-label={client.name + ' · ' + i18n.t('client_website')}>
							<Globe size={16} />
						</a>
					{/if}
					<GitHubStars source={client.source} />
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.gallery-heading, .dialog-heading, .dialog-actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.gallery-heading { border-block-end: 1px solid var(--border); margin-block-end: 1.25rem; padding-block-end: 0.55rem; }
	.gallery-heading h1 { margin: 0; border: 0; padding: 0; font-size: 1.75rem; font-weight: 750; }
	.filter-toggle, .dialog-actions button, .dialog-close {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		border: 1px solid var(--border);
		border-radius: 0.55rem;
		padding: 0.5rem 0.75rem;
		background: var(--bg-surface);
		color: var(--text);
		cursor: pointer;
	}
	.filter-toggle:hover, .dialog-actions button:hover, .dialog-close:hover { border-color: var(--primary); }
	.filter-count { color: var(--primary); }
	dialog {
		position: fixed;
		inset: 0;
		margin: auto;
		width: min(28rem, calc(100% - 2rem));
		padding: 0;
		overflow: hidden;
		max-height: calc(100dvh - 2rem);
		border: 1px solid var(--border);
		border-radius: 0.9rem;
		background: var(--bg-elevated);
		color: var(--text);
	}
	dialog::backdrop { background: rgb(0 0 0 / 55%); }
	dialog form { display: flex; flex-direction: column; max-height: calc(100dvh - 2rem); }
	.dialog-heading, .dialog-body, .dialog-actions { padding: 1rem 1.25rem; }
	.dialog-heading { border-block-end: 1px solid var(--border); }
	.dialog-body { display: grid; gap: 0.65rem; overflow-y: auto; overscroll-behavior: contain; }
	.dialog-body select { margin-block-end: 0.5rem; }
	.dialog-actions { border-block-start: 1px solid var(--border); }
	.update-period { border: 0; padding: 0; margin: 0; min-width: 0; }
	.update-period legend { padding: 0; margin-block-end: 0.55rem; }
	.period-options { display: flex; flex-wrap: wrap; gap: 0.45rem; }
	.period-options button { border: 1px solid var(--border); border-radius: 2rem; padding: 0.35rem 0.7rem; cursor: pointer; }
	.period-options button[aria-pressed="true"] { border-color: var(--primary); background: var(--primary-glow); color: var(--primary); }
	dialog .dialog-heading h2 { margin: 0; padding: 0; border: 0; font-size: 1.25rem; font-weight: 700; }
	.dialog-close { width: 2rem; height: 2rem; padding: 0; justify-content: center; border-radius: 50%; }
	dialog select { border: 1px solid var(--border); border-radius: 0.5rem; background: var(--bg-surface); color: var(--text); padding: 0.55rem; }
	.dialog-actions button[type="submit"] { background: var(--primary); color: var(--primary-fg); }
	.filter-empty { color: var(--text-muted); }

	.card-preview {
		position: fixed;
		z-index: 100;
		pointer-events: auto;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		overflow: hidden;
		color: var(--text-muted);
		font-size: 0.875rem;
		padding: 0.4rem;
		background: var(--bg-elevated);
		border: 1px solid var(--border);
		border-radius: 0.9rem;
		box-shadow: 0 12px 36px rgb(0 0 0 / 28%);
	}
	.preview-media {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		text-align: center;
		overflow: hidden;
	}
	.preview-info {
		display: grid;
		gap: 0.25rem;
		border-top: 1px solid var(--border);
		padding: 0.75rem 0.65rem 0.5rem;
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
	.preview-info a { color: inherit; text-decoration: underline; text-decoration-color: var(--border); text-underline-offset: 0.2em; }
	.preview-info a:is(:hover, :focus-visible) { color: var(--primary); text-decoration-color: currentColor; }
	.preview-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.35rem;
		font-size: 1.075rem;
		color: var(--text);
	}
	.card-preview img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		border-radius: 0.55rem;
		margin: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.card-preview { animation: reveal 150ms ease-out; }
	}
	@keyframes reveal {
		from { opacity: 0; transform: scale(0.96); }
	}
	.gallery { color: var(--text); line-height: 1.4; }
	button { cursor: pointer; }
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
	.platform-icon { width: 1em; height: 1em; margin: 0; }
	span.platform-icon { background: currentColor; }
	.filters {
		position: sticky;
		top: calc(var(--header-height) + var(--subnav-height));
		z-index: 20;
		background: var(--bg);
		padding-block: 0.6rem;
		margin-block: -0.6rem 0.8rem;
	}
	.filter-label { line-height: 1; }
	.filter-label:not(:lang(fa)) { text-box: trim-both cap alphabetic; }
	@media (max-width: 760px) {
		.filters { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; }
	}
	.highlight {
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--primary);
		border-radius: inherit;
		pointer-events: none;
		transform-origin: left center;
	}
	.filters button {
		position: relative;
		font-weight: 600;
		min-height: 2.125rem;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		white-space: nowrap;
		padding: 0.45rem 0.65rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		border-radius: 0.6rem;
	}
	.filters button[aria-pressed="false"]:hover { background: var(--primary-glow); color: var(--text); }
	.filters button[aria-pressed="true"] { color: var(--primary-fg); }
	@media (prefers-reduced-motion: no-preference) {
		.filters button { transition: color 180ms ease, background-color 180ms ease; }
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr));
		gap: 1rem;
	}
	.entry { position: relative; }
	.inactivity-note { color: var(--text-muted); line-height: 1.4; }
	.entry.quiet, .card-preview.quiet { filter: grayscale(1); }
	.rating { display: flex; align-items: center; gap: 0.55rem; pointer-events: none; }
	.rating .website {
		display: grid;
		place-items: center;
		pointer-events: auto;
		color: var(--text-muted);
		padding: 0.35rem;
		margin: -0.35rem;
		border-radius: 50%;
	}
	.rating .website:hover, .rating .website:focus-visible { color: var(--primary); background: var(--bg); }
	.gallery .card {
		height: 100%;
		--logo-size: 3.25rem;
		--side: right;
		position: relative;
		isolation: isolate;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 1.35rem;
		color: var(--text);
		background: radial-gradient(ellipse at top var(--side), color-mix(in srgb, var(--tint) 14%, transparent), transparent 78%), var(--bg-surface);
		border: 1px solid color-mix(in srgb, var(--text-muted) 20%, transparent);
		border-radius: 1.15rem;
		text-decoration: none;
	}
	.card:dir(rtl) { --side: left; }
	.identity { display: grid; gap: 0.3rem; margin-top: 1.35rem; }
	.identity strong { font-size: 1.1rem; line-height: 1.28; letter-spacing: -0.02em; }
	.platforms { display: flex; align-items: center; gap: 0.55rem; color: var(--text-muted); font-size: 15px; }
	.platforms > span { display: inline-flex; }
	.filters .platform-icon { font-size: 1rem; }
	.card:dir(rtl) .identity { text-align: right; }

	.rating {
		position: absolute;
		top: 1.1rem;
		inset-inline-end: 1.1rem;
		color: var(--text-muted);
	}
	.watermark {
		position: absolute;
		z-index: -1;
		pointer-events: none;
		--logo-size: 10.5rem;
		inset-inline-end: -2.25rem;
		top: -2rem;
		opacity: 0.105;
		transform: rotate(-15deg);
		mask-image: linear-gradient(to bottom, black 28%, transparent 90%);
	}
	.gallery .card:is(:hover, :focus-visible) {
		border-color: color-mix(in srgb, var(--tint) 65%, var(--border));
		box-shadow: 0 8px 22px rgb(0 0 0 / 8%);
	}
	.card:is(:hover, :focus-visible) .watermark { opacity: 0.17; }
	@media (prefers-reduced-motion: no-preference) {
		.watermark { transition: transform 320ms ease, opacity 240ms ease; }
		.card:is(:hover, :focus-visible) .watermark { transform: rotate(-7deg) scale(1.06); }
		.gallery .card { transition: border-color 200ms, box-shadow 200ms; }
	}
	@media (max-width: 540px) {
		.cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem; }
		.gallery .card { padding: 1rem 0.8rem; --logo-size: 2.6rem; }
		.watermark { --logo-size: 7rem; }
		.identity { margin-top: 1rem; }
		.identity strong { font-size: 0.95rem; }
		.rating { flex-direction: column-reverse; align-items: flex-end; }
		.rating { top: 0.8rem; inset-inline-end: 0.8rem; }
	}
</style>
