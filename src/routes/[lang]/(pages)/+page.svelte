<script lang="ts">
	import Stories from "$lib/components/Stories.svelte";
	import { getI18n } from "$lib/i18n.svelte";
	import {
		CirclePlay,
		Shield,
		Share2,
		Globe,
		Box,
		ArrowRight,
	} from "@lucide/svelte";
	import SEO from "$lib/components/SEO.svelte";

	let { data } = $props();
	const i18n = getI18n();

	let showStories = $state(false);

	// Docs come from SvelteKit's load function, which re-runs on URL navigation
	let displayDocs = $derived(data.docs || []);

	function openStories() {
		showStories = true;
	}

	function closeStories() {
		showStories = false;
	}
</script>

<SEO />

{#if showStories}
	<Stories onFinish={closeStories} />
{/if}

<div class="landing-page">
	<header class="hero">
		<div class="hero-content">
			<div class="hero-badge">{i18n.t("hero_badge")}</div>
			<h1>{@html i18n.t("hero_title")}</h1>
			<p class="subtitle">{i18n.t("hero_subtitle")}</p>

			<div class="hero-actions">
				<a
					href="/{data.lang}/docs/general/introduction"
					class="primary-btn"
				>
					{i18n.t("hero_button")}
					<ArrowRight size={18} />
				</a>
				<button class="minimal-btn" onclick={openStories}>
					<CirclePlay size={19} />
					{i18n.t("hero_button_stories") || "Quick Overview"}
				</button>
			</div>
		</div>
	</header>

	<div class="below-hero">
		<section class="features-grid">
			<div class="feature-card">
				<div class="icon-box"><Share2 /></div>
				<h3>{i18n.t("feature_decentralized_title")}</h3>
				<p>{i18n.t("feature_decentralized_desc")}</p>
			</div>
			<div class="feature-card">
				<div class="icon-box"><Shield /></div>
				<h3>{i18n.t("feature_encryption_title")}</h3>
				<p>{i18n.t("feature_encryption_desc")}</p>
			</div>
			<div class="feature-card">
				<div class="icon-box"><Globe /></div>
				<h3>{i18n.t("feature_universal_title")}</h3>
				<p>{i18n.t("feature_universal_desc")}</p>
			</div>
			<div class="feature-card">
				<div class="icon-box"><Box /></div>
				<h3>{i18n.t("feature_webxdc_title")}</h3>
				<p>{i18n.t("feature_webxdc_desc")}</p>
			</div>
		</section>

		<section class="docs-section">
			<div class="section-header">
				<h2>{i18n.t("doc_title")}</h2>
				<p>{i18n.t("why_content")}</p>
			</div>

			<div class="docs-grid">
				{#each displayDocs.slice(0, 6) as doc}
					<a href="/{data.lang}/docs/{doc.slug}" class="doc-card">
						<div class="card-content">
							<h3>{doc.meta?.title || doc.slug}</h3>
							<p>
								{doc.meta?.description || i18n.t("read_more")}
							</p>
						</div>
						<div class="card-footer">
							<span class="read-more">{i18n.t("read_more")}</span>
						</div>
					</a>
				{/each}
			</div>

			<div class="all-docs-btn-container">
				<a
					href="/{data.lang}/docs/general/introduction"
					class="outline-btn"
				>
					{i18n.t("view_all_docs")}
				</a>
			</div>
		</section>
	</div>
</div>

<style>
	.landing-page {
		max-width: 1400px;
		margin: calc(-1 * var(--nav-height)) auto 0;
		padding: 0 2rem 8rem;
		overflow-x: hidden;
		position: relative;
		z-index: 1;
	}

	.hero {
		min-height: 100vh;
		display: grid;
		align-items: center;
		padding: calc(var(--nav-height) + 1rem) 0;
		text-align: center;
	}

	.hero-badge {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		color: var(--text-muted);
		font-size: 0.875rem;
		margin-bottom: 1.25rem;
	}

	.hero-badge::before, .hero-badge::after {
		content: "";
		width: 2rem;
		height: 1px;
		background: currentColor;
		opacity: 0.4;
	}

	h1 {
		font-size: clamp(2rem, 8.5vw, 4.75rem);
		font-weight: 700;
		letter-spacing: -0.045em;
		line-height: 1.08;
		color: var(--text);
	}

	h1:lang(ru) {
		font-size: clamp(1.45rem, 6.7vw, 4.25rem);
	}

	h1:dir(rtl) {
		letter-spacing: normal;
		line-height: 1.4;
	}

	h1 :global(.accent) {
		color: var(--primary);
	}

	.subtitle {
		font-size: clamp(1rem, 2vw, 1.2rem);
		color: var(--text-muted);
		max-width: 34rem;
		margin: 1.5rem auto 2rem;
		line-height: 1.6;
		text-wrap: balance;
	}

	.hero-actions {
		display: flex;
		gap: 0.75rem;
		justify-content: center;
		flex-wrap: wrap;
	}

	.primary-btn, .minimal-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		padding: 0.8rem 1.3rem;
		border-radius: 0.8rem;
		font-weight: 700;
		cursor: pointer;
		text-decoration: none;
	}

	.primary-btn {
		background: var(--primary);
		color: var(--primary-fg);
	}

	.primary-btn:dir(rtl) :global(svg) {
		transform: scaleX(-1);
	}

	.primary-btn:hover {
		background: color-mix(in srgb, var(--primary), var(--text) 12%);
	}

	.minimal-btn {
		color: var(--text);
	}

	.minimal-btn:hover {
		background: var(--primary-glow);
	}

	/* Features Section */
	.features-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 2rem;
		margin-bottom: 10rem;
	}

	.feature-card {
		background: var(--bg-sidebar);
		padding: 3rem 2rem;
		border-radius: 32px;
		border: 1px solid var(--border);
		transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
		position: relative;
		overflow: hidden;
	}

	.feature-card:hover {
		transform: translateY(-10px);
		border-color: var(--primary);
		box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.15);
	}

	.icon-box {
		width: 60px;
		height: 60px;
		background: rgba(59, 130, 246, 0.1);
		color: var(--primary);
		border-radius: 18px;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 2rem;
	}

	.feature-card h3 {
		font-size: 1.5rem;
		font-weight: 700;
		margin-bottom: 1rem;
		color: var(--text);
	}

	.feature-card p {
		color: var(--text-muted);
		line-height: 1.6;
		font-size: 1.1rem;
	}

	/* Docs Section */
	.docs-section {
		padding: 4rem 0;
	}

	.section-header {
		text-align: center;
		margin-bottom: 5rem;
	}

	.section-header h2 {
		font-size: 3rem;
		font-weight: 900;
		margin-bottom: 1.5rem;
	}

	.section-header p {
		font-size: 1.25rem;
		color: var(--text-muted);
		max-width: 800px;
		margin: 0 auto;
	}

	.docs-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
		gap: 2rem;
		margin-bottom: 4rem;
	}

	.doc-card {
		background: var(--bg-sidebar);
		padding: 2.5rem;
		border-radius: 24px;
		border: 1px solid var(--border);
		text-decoration: none;
		transition: all 0.3s ease;
		display: flex;
		flex-direction: column;
	}

	.doc-card:hover {
		border-color: var(--primary);
		transform: scale(1.02);
	}

	.doc-card h3 {
		font-size: 1.5rem;
		font-weight: 700;
		margin-bottom: 1rem;
		color: var(--text);
	}

	.doc-card p {
		color: var(--text-muted);
		margin-bottom: 2rem;
		line-height: 1.6;
	}

	.read-more {
		color: var(--primary);
		font-weight: 700;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.all-docs-btn-container {
		display: flex;
		justify-content: center;
		margin-top: 2rem;
	}

	.outline-btn {
		border: 2px solid var(--border);
		color: var(--text);
		padding: 1rem 2.5rem;
		border-radius: 12px;
		text-decoration: none;
		font-weight: 700;
		transition: all 0.3s ease;
	}

	.outline-btn:hover {
		border-color: var(--primary);
		color: var(--primary);
	}

	@media (max-width: 480px) {
		.hero-actions {
			flex-direction: column;
			max-width: 17rem;
			margin: auto;
		}

		.landing-page {
			padding: 0 1.5rem 4rem;
		}
	}
</style>
