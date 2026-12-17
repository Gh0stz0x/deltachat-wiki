<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, ArrowUpRight, Download, Globe, Maximize2, TriangleAlert } from '@lucide/svelte';
	import { activity } from '$lib/clientStars.json';
	import { maintainers } from '$lib/clients';
	import { isInactiveClient } from '$lib/clientRanking';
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
	const olderClient = $derived(!!client.lastCommit || isInactiveClient(client)
		|| client.status === 'archived' || client.status === 'historical');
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
	const isOpenStore = $derived(client.download?.startsWith('https://open-store.io/') ?? false);
	const downloadLabel = $derived(isOpenStore
		? 'OpenStore' : i18n.t(client.appStore ? 'client_all_downloads' : 'client_download'));
	const core = $derived(cores[client.core]);
	const specs = ['publisher', 'core', 'requirements', 'packages', 'stack', 'license'] as const;
	const images = $derived(client.screenshots);
	let slide = $state(0);
	$effect(() => { client.slug; slide = 0; });
	let viewer = $state<ClientImageViewer>();
</script>

<SEO title={client.name} description={client.about ? i18n.t('client_' + client.about) : client.platforms.join(', ')} ogImage={images[0]} />

<article>
	<div class="profile-cover" style:--cover-hue={client.accent ?? "var(--primary)"}>
		<div class="cover-content">
			<a class="back" href="/{i18n.lang}/docs/directory/overview"><ArrowLeft size={17} /> {i18n.t('subnav_directory')}</a>
			<header>
				<ClientLogo {client} />
				<div>
					<h1 dir="auto">{client.name}</h1>
					<div class="platforms">{client.platforms.join(' · ')}</div>
				</div>
				{#if client.website || client.stores || client.download || client.appStore}
					<div class="profile-actions">
						{#if client.stores}
							<div class="downloads stores">
								{#each client.stores as store}
									<a target="_blank" rel="noopener noreferrer" href={store.url}
										aria-label={i18n.t('client_download') + ' · ' + store.name} title={store.name}>
										<span class="store-badge-logo" class:standalone={store.badge === "homebrew"} aria-hidden="true">
											<img src="/clients/stores/{store.badge}.{["appgallery", "homebrew"].includes(store.badge) ? "webp" : "png"}" alt="" />
										</span>
									</a>
								{/each}
							</div>
						{/if}
							{#if client.download || client.appStore}
							<div class="downloads">
								{#if client.appStore}
									<a target="_blank" rel="noopener noreferrer" class="download" href={client.appStore}
										aria-label={client.download ? 'Mac App Store' : 'App Store'} title={client.download ? 'Mac App Store' : 'App Store'}>
										<span class="store-icon" aria-hidden="true"></span>
									</a>
								{/if}
								{#if client.download}
									<a target="_blank" rel="noopener noreferrer" class="download" class:openstore={isOpenStore} href={client.download}
										aria-label={downloadLabel} title={downloadLabel}>
										{#if isOpenStore}
											<img class="openstore-icon" src="/clients/stores/openstore.svg" alt="" />
										{:else}
											<Download size={20} aria-hidden="true" />
										{/if}
									</a>
								{/if}
							</div>
						{/if}
						{#if client.website}
							<a target="_blank" rel="noopener noreferrer" class="profile-website" href={client.website} aria-label={i18n.t('client_website') + ' · ' + new URL(client.website).hostname}>
								<Globe size={16} /> <span>{new URL(client.website).hostname}</span> <ArrowUpRight size={16} />
							</a>
						{/if}
					</div>
				{/if}
			</header>
			{#if olderClient}
				<aside class="compatibility">
					<TriangleAlert size={18} aria-hidden="true" />
					<span><strong>{i18n.t('client_dust_of_history')}</strong> · {i18n.t('client_older_compatibility')}</span>
				</aside>
			{/if}
		</div>
	</div>
	<div class="columns">
		<div>
			<ClientStatus {client} />
			{#if client.about}<p class="about">{i18n.t('client_' + client.about)}</p>{/if}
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
							<dd class="commit-date" class:old={olderClient} dir={i18n.dir}><time datetime={committed}>{new Date(committed).toLocaleDateString(i18n.lang, {
								dateStyle: 'long', timeZone: 'UTC'
							})}</time>
								<span>{commitAge(committed, today, i18n.lang)}</span>
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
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
	.profile-cover {
		padding-block: clamp(1rem, 3vw, 2rem);
		margin-block-end: 1.5rem;
		background:
			radial-gradient(ellipse at 82% 0%, color-mix(in srgb, var(--cover-hue) 23%, transparent), transparent 68%),
			linear-gradient(180deg, var(--bg-surface), transparent);
		border-block-end: 1px solid var(--border);
	}

	.cover-content, .columns {
		width: min(62rem, calc(100% - 2rem));
		margin-inline: auto;
	}

	.profile-cover header { margin-block-end: 0; }

	.compatibility {
		display: flex;
		align-items: flex-start;
		gap: 0.6rem;
		margin-block-start: 1.25rem;
		padding: 0.75rem 1rem;
		border-inline-start: 2px solid currentColor;
		background: color-mix(in srgb, currentColor 8%, transparent);
		color: var(--text-muted);
		line-height: 1.5;
	}

	.compatibility :global(svg) { flex-shrink: 0; margin-block-start: 0.15rem; }


	article { margin: 0 auto 5rem; color: var(--text); }
	header, a { display: flex; align-items: center; gap: 0.5rem; }
	a { width: fit-content; color: var(--primary); font-weight: 600; }
	a:hover { text-decoration: underline; }
	.back, .platforms, dt, figcaption { color: var(--text-muted); }
	.back:dir(rtl) :global(svg) { transform: rotate(180deg); }
	header { gap: 1.25rem; flex-wrap: wrap; margin: 2rem 0; --logo-size: 5rem; }
	h1 { font-size: clamp(1.5rem, 3.5vw, 2.4rem); line-height: 1.2; margin-bottom: 0.4rem; }
	h1, h2 { font-weight: 700; }
	h2 { font-size: 1.35rem; }
	.profile-actions { margin-inline-start: auto; display: flex; align-items: center; flex-wrap: wrap; gap: 0.75rem; min-width: 0; }
	.profile-website { min-height: 2.75rem; max-width: 100%; padding-inline: 0.65rem; border: 1px solid var(--border); border-radius: 0.55rem; }
	.profile-website span { overflow-wrap: anywhere; }
	.profile-website :global(svg) { flex-shrink: 0; }
	.downloads { display: flex; flex-wrap: wrap; gap: 0.75rem; }
	.stores { gap: 0.5rem; flex-wrap: nowrap; }
	.stores a {
		width: 2.75rem;
		aspect-ratio: 1;
		justify-content: center;
		border: 1px solid var(--border);
		border-radius: 0.55rem;
		background: #060606;
	}
	.store-badge-logo { position: relative; display: block; width: 1.65rem; aspect-ratio: 1; overflow: hidden; }
	.store-badge-logo img {
		position: absolute;
		top: 50%;
		left: 50%;
		width: auto;
		max-width: none;
		height: 2.2rem;
		transform: translate(-16%, -50%);
	}
	.store-badge-logo.standalone img { width: 100%; height: 100%; transform: translate(-50%, -50%); }
	.stores a:hover { outline: 2px solid var(--primary); }
	.openstore-icon { width: 1.4rem; height: 1.4rem; border-radius: 0; }
	.store-icon { width: 1.25rem; height: 1.25rem; background: currentColor; mask: url(/clients/technology/appstore.svg) center / contain no-repeat; }
	.download { background: var(--primary); color: var(--primary-fg); width: 2.75rem; aspect-ratio: 1; justify-content: center; border-radius: 0.55rem; }
	.download.openstore { background: #292929; border: 1px solid var(--border); }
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
	.commit-date :is(time, span) { text-decoration: underline; text-decoration-color: var(--text-muted); text-underline-offset: 0.3em; }
	.commit-date.old :is(time, span) { text-decoration-color: #ef4444; }
	.commit-date span { color: var(--text-muted); font-size: 0.875rem; }
	.integration { display: block; color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem; }
	.developers { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; }
	dd { margin-top: 0.25rem; }
	article:dir(rtl) dd, article:dir(rtl) h1 { text-align: right; }
	.host-icon { width: 1.125rem; height: 1.125rem; background: currentColor; }
	.source-label:not(:lang(fa)) { text-box: trim-both cap alphabetic; }
	.repository { padding-bottom: 0.9rem; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; }
	.repository, section > a { margin-top: 1rem; }
	.about { font-size: 1.1rem; line-height: 1.65; color: var(--text-muted); margin-block: .75rem 1.75rem; }
	ul { list-style: disc; padding-inline-start: 1.25rem; }
	li { margin-top: 0.65rem; }
	li::marker { color: var(--primary); }
	@media (max-width: 760px) {
		.columns { grid-template-columns: 1fr; }
		header { --logo-size: 3rem; gap: 0.85rem; }
		.profile-actions { margin-inline-start: 0; width: 100%; }
	}
</style>
