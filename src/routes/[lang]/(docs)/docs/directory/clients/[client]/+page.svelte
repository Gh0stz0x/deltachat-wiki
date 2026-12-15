<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, ArrowUpRight, Download, Globe, Maximize2 } from '@lucide/svelte';
	import { activity } from '$lib/clientStars.json';
	import { maintainers } from '$lib/clients';
	import { cores } from '$lib/clientCores';
	import TechnologyList from '$lib/components/TechnologyList.svelte';
	import GitHubStars from '$lib/components/GitHubStars.svelte';
	import ClientStatus from '$lib/components/ClientStatus.svelte';
	import ScreenshotCarousel from '$lib/components/ScreenshotCarousel.svelte';
	import ClientImageViewer from '$lib/components/ClientImageViewer.svelte';
	import ClientLogo from '$lib/components/ClientLogo.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { getI18n } from '$lib/i18n.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const client = $derived(data.client);
	const commits: Record<string, { committed?: string }> = activity;
	const committed = $derived(commits[client.slug]?.committed);
	let today = $state(new Date().toISOString().slice(0, 10));
	onMount(() => {
		const refresh = () => { today = new Date().toISOString().slice(0, 10); };
		refresh();
		const timer = setInterval(refresh, 60_000);
		return () => clearInterval(timer);
	});

	function commitAge(timestamp: string, day: string, locale: string) {
		const start = new Date(timestamp);
		const end = new Date(day);
		const days = (end.getTime() - Date.parse(start.toISOString().slice(0, 10))) / 86_400_000;
		const months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12
			+ end.getUTCMonth() - start.getUTCMonth()
			- Number(end.getUTCDate() < start.getUTCDate());
		const format = new Intl.RelativeTimeFormat(locale, { numeric: days === 0 ? 'auto' : 'always' });
		if (months >= 12) return format.format(-Math.floor(months / 12), 'year');
		if (months > 0) return format.format(-months, 'month');
		return format.format(-days, 'day');
	}

	const hosts: Record<string, string> = {
		'github.com': 'GitHub',
		'gitlab.com': 'GitLab',
		'codeberg.org': 'Codeberg',
		'git.sr.ht': 'SourceHut'
	};
	const host = $derived(hosts[new URL(client.source).hostname]);
	const i18n = getI18n();
	const core = $derived(cores[client.core]);
	const specs = ['publisher', 'core', 'requirements', 'packages', 'stack', 'license'] as const;
	const images = $derived(client.screenshots);
	let slide = $state(0);
	$effect(() => { client.slug; slide = 0; });
	let viewer = $state<ClientImageViewer>();
</script>

<SEO title={client.name} description={client.platforms.join(', ')} ogImage={images[0]} />

<article>
	<a class="back" href="/{i18n.lang}/docs/directory/overview"><ArrowLeft size={17} /> {i18n.t('subnav_directory')}</a>
	<header>
		<ClientLogo {client} />
		<div>
			<h1 dir="auto">{client.name}</h1>
			<div class="platforms">{client.platforms.join(' · ')}</div>
		</div>
		{#if client.stores}
			<div class="downloads stores">
				{#each client.stores as store}
					<a target="_blank" rel="noopener noreferrer" href={store.url}>
						<img src="/clients/stores/{store.badge}.png" alt={i18n.t('client_download') + ' · ' + store.name} />
					</a>
				{/each}
			</div>
		{:else if client.download || client.appStore}
			<div class="downloads">
				{#if client.appStore}
					<a target="_blank" rel="noopener noreferrer" class="download" href={client.appStore}>
						<span class="store-icon" aria-hidden="true"></span>
						<span class="source-label">{client.download ? 'Mac App Store' : 'App Store'}</span>
						<ArrowUpRight size={18} />
					</a>
				{/if}
				{#if client.download}
					<a target="_blank" rel="noopener noreferrer" class="download" href={client.download}>
						{#if client.download.startsWith('https://open-store.io/')}
							<img class="openstore-icon" src="/clients/stores/openstore.svg" alt="" />
							<span class="source-label">OpenStore</span>
						{:else}
							<Download size={20} aria-hidden="true" />
							<span class="source-label">{i18n.t(client.appStore ? 'client_all_downloads' : 'client_download')}</span>
						{/if}
						<ArrowUpRight size={18} />
					</a>
				{/if}
			</div>
		{/if}
	</header>
	<div class="columns">
		<div>
			<ClientStatus {client} />
			{#if images.length}
			<figure>
				<ScreenshotCarousel count={images.length} bind:index={slide} showCounter={false}>
				<button class="preview" aria-label={i18n.t('gallery_zoom')} onclick={() => viewer?.open()}>
					{#key slide}<img src={images[slide]} alt={client.name} draggable="false" />{/key}
					<span><Maximize2 size={18} /></span>
				</button>
				</ScreenshotCarousel>
			<figcaption><span>{i18n.t('gallery_credit')} <a target="_blank" rel="noopener noreferrer" href={slide === 0 && client.screenshotSource ? client.screenshotSource : client.source}>{slide === 0 && client.screenshotSource?.includes('chatmail.at') ? 'Chatmail' : client.publisher}</a></span>
				{#if images.length > 1}<span dir="ltr" aria-live="polite">{slide + 1} / {images.length}</span>{/if}
			</figcaption>
			</figure>
			{/if}
			<h2>{i18n.t('client_features')}</h2>
			<ul>
				{#each client.features as feature}
					<li>{i18n.t('client_' + feature)}</li>
				{/each}
			</ul>
		</div>
		<section>
			<h2>{i18n.t('client_specs')}</h2>
			<div class="repository">
				<a target="_blank" rel="noopener noreferrer" href={client.source}>
					{#if host}
						<span class="host-icon" role="img" aria-label={host}
							style:mask={`url(/clients/technology/${host.toLowerCase()}.svg) center / contain no-repeat`}></span>
					{/if}
					<span class="source-label">{i18n.t('client_source')}</span>
					<ArrowUpRight size={16} />
				</a>
				<GitHubStars source={client.source} />
			</div>
			<dl>
				{#each specs.filter(key => client[key]) as key}
					<div>
						<dt>{i18n.t('client_' + key)}</dt>
						<dd dir="ltr">
							{#if key === 'publisher'}
								<div class="developers">
									{#each maintainers(client) as developer}
										<a href={developer.url} target="_blank" rel="noopener noreferrer">
											{developer.name} <ArrowUpRight size={15} />
										</a>
									{/each}
								</div>
							{:else if key === 'core'}
								<a target="_blank" rel="noopener noreferrer" href={core.url}>{core.name} <ArrowUpRight size={15} /></a>
								{#if 'fork' in core}
									<a target="_blank" rel="noopener noreferrer" class="origin" dir={i18n.dir} href={cores.chatmail.url}>{i18n.t('client_fork')} Chatmail Core</a>
								{:else if client.patches}
									<a target="_blank" rel="noopener noreferrer" class="origin" dir={i18n.dir} href={client.patches}>{i18n.t('client_patched')} <ArrowUpRight size={14} /></a>
								{/if}
								<span class="integration">{client.integration}</span>
							{:else if key === 'stack'}
								<TechnologyList stack={client.stack} />
							{:else}
								{client[key]}
							{/if}
						</dd>
					</div>
					{#if key === 'core' && committed}
						<div>
							<dt>{i18n.t('client_last_commit')}</dt>
							<dd class="commit-date" dir={i18n.dir}><time datetime={committed}>{new Date(committed).toLocaleDateString(i18n.lang, {
								dateStyle: 'long', timeZone: 'UTC'
							})}</time>
								<span>{commitAge(committed, today, i18n.lang)}</span>
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
			{#if client.website}
				<a target="_blank" rel="noopener noreferrer" href={client.website} aria-label={i18n.t('client_website') + ' · ' + new URL(client.website).hostname}>
					<Globe size={16} /> {new URL(client.website).hostname} <ArrowUpRight size={16} />
				</a>
			{/if}
			{#if client.more}
				<a target="_blank" rel="noopener noreferrer" href={client.more}>{i18n.t('client_more')} <ArrowUpRight size={16} /></a>
			{/if}
		</section>
	</div>
</article>

{#if images.length}
	<ClientImageViewer bind:this={viewer} {client} bind:index={slide} />
{/if}

<style>

	article { max-width: 62rem; margin: 1rem auto 5rem; color: var(--text); }
	header, a { display: flex; align-items: center; gap: 0.5rem; }
	a { width: fit-content; color: var(--primary); font-weight: 600; }
	a:hover { text-decoration: underline; }
	.back, .platforms, dt, figcaption { color: var(--text-muted); }
	.back:dir(rtl) :global(svg) { transform: rotate(180deg); }
	header { gap: 1.25rem; flex-wrap: wrap; margin: 2rem 0; --logo-size: 5rem; }
	h1 { font-size: clamp(1.5rem, 3.5vw, 2.4rem); line-height: 1.2; margin-bottom: 0.4rem; }
	h1, h2 { font-weight: 700; }
	h2 { font-size: 1.35rem; }
	.downloads { margin-inline-start: auto; display: flex; flex-wrap: wrap; gap: 0.75rem; }
	.stores { gap: 0.5rem; justify-content: center; }
	.stores a { width: 9.5rem; max-width: 100%; border-radius: 0.5rem; }
	.stores img { height: auto; border-radius: 0; }
	.stores a:hover { outline: 2px solid var(--primary); }
	.openstore-icon { width: 1.4rem; height: 1.4rem; border-radius: 0; }
	.store-icon { width: 1.25rem; height: 1.25rem; background: currentColor; mask: url(/clients/technology/appstore.svg) center / contain no-repeat; }
	.download { background: var(--primary); color: var(--primary-fg); padding: 0.8rem 1.2rem; border-radius: 0.8rem; }
	.columns { display: grid; grid-template-columns: 1.3fr 1fr; gap: 2rem; align-items: start; }
	section, figure { border-radius: 1.2rem; padding: 1.5rem; border: 1px solid var(--border); background: var(--bg-surface); color: var(--text); }
	figure { margin-bottom: 1.75rem; padding: 1rem; }
	figcaption, dt { font-size: 0.875rem; }
	figcaption { display: flex; justify-content: space-between; gap: 0.5rem; font-variant-numeric: tabular-nums; }
	figcaption a { display: inline; }
	.preview { aspect-ratio: 1.5; position: relative; cursor: zoom-in; width: 100%; }
	.preview span { position: absolute; bottom: 0.6rem; inset-inline-end: 0.6rem; background: #101725db; color: white; padding: 0.5rem; border-radius: 0.5rem; }
	img { height: 100%; width: 100%; border-radius: 0.65rem; object-fit: contain; }
	dl > div { padding: 0.9rem 0; border-bottom: 1px solid var(--border); }
	.origin { font-size: 0.875rem; margin-top: 0.25rem; }
	.commit-date { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.25rem 0.6rem; }
	.commit-date span { color: var(--text-muted); font-size: 0.875rem; }
	.integration { display: block; color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem; }
	.developers { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; }
	dd { margin-top: 0.25rem; }
	article:dir(rtl) dd, article:dir(rtl) h1 { text-align: right; }
	.host-icon { width: 1.125rem; height: 1.125rem; background: currentColor; }
	.source-label:not(:lang(fa)) { text-box: trim-both cap alphabetic; }
	.repository { padding-bottom: 0.9rem; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; }
	.repository, section > a { margin-top: 1rem; }
	ul { list-style: disc; padding-inline-start: 1.25rem; }
	li { margin-top: 0.65rem; }
	li::marker { color: var(--primary); }
	@media (max-width: 760px) {
		.columns { grid-template-columns: 1fr; }
		header { --logo-size: 3rem; gap: 0.85rem; }
		.downloads { width: 100%; }
		.stores a { width: min(9.5rem, calc(50% - 0.25rem)); }
		.download { width: 100%; justify-content: center; }
	}
</style>
