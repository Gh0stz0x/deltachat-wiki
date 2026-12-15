<script lang="ts">
	import { onMount, tick } from "svelte";
	import FeatureDemo from "$lib/components/FeatureDemo.svelte";
	import FeatureArt from "$lib/components/FeatureArt.svelte";
	import Stories from "$lib/components/Stories.svelte";
	import { getI18n } from "$lib/i18n.svelte";
	import {
		CirclePlay, X, Clock, Smartphone, LockKeyhole, Mail, MessageCircle, ChartColumn,
		ChevronDown, ChevronLeft, ChevronRight,
		ArrowRight,
	} from "@lucide/svelte";
	import SEO from "$lib/components/SEO.svelte";

	let { data } = $props();
	const i18n = getI18n();
	const metrics = ["clients", "platforms", "servers"] as const;

	const innerNodes = [[185, 242], [258, 521], [110, 413]];
	const outerNodes = [[-125, 208], [-305, 455], [-568, 433]];
	const nodesPerSide = innerNodes.length + outerNodes.length;
	let madmailNodes = $state([0, nodesPerSide + 2]);

	onMount(() => {
		// The outer nodes appear progressively on wide screens. Keep the two
		// central pairs Chatmail-heavy even when the outer edges are cropped.
		const pick = (indices: number[]) => indices[Math.floor(Math.random() * indices.length)];
		const side = pick([0, nodesPerSide]);
		const opposite = nodesPerSide - side;
		madmailNodes = [side + pick([0, 2]), opposite + pick([0, 1, 2])];
		if (Math.random() < 0.5) {
			madmailNodes.push(opposite + innerNodes.length + pick([0, 1]));
		}
	});

	const topics = [
		["network", "decentralized", "general/introduction"],
		["privacy", "encryption", "general/privacy"],
		["reach", "universal", "general/features"],
		["apps", "webxdc", "webxdc/overview"]
	] as const;
	const outcomes = [[Clock, Smartphone], [LockKeyhole, MessageCircle], [Mail, MessageCircle], [ChartColumn, ChartColumn]] as const;
	const steps = [0, 1, 2] as const;
	let slide = $state(0);
	let selected = $state<number | null>(null);
	let features: HTMLElement;
	let reader = $state<HTMLElement>();

	function stepTopic(delta: number) {
		if (selected === null) return;
		const total = topics.length * steps.length;
		const position = (selected * steps.length + slide + delta + total) % total;
		selectTopic(Math.floor(position / steps.length), position % steps.length);
	}

	function selectTopic(index: number | null, step = 0) {
		const previous = selected;
		if (previous === index && slide === step) return;
		async function update() {
			selected = index;
			slide = step;
			await tick();
			if (index === null) {
				const card = features.querySelectorAll<HTMLElement>(".feature-card")[previous ?? 0];
				card.focus({ preventScroll: true });
				card.scrollIntoView({ block: "center", behavior: "instant" });
			} else {
				if (!document.activeElement?.matches(".slide-nav, .steps button")) reader?.focus({ preventScroll: true });
				reader?.scrollTo(0, 0);
				if (previous === null) features.scrollIntoView({ block: "center", behavior: "instant" });
			}
		}

		if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			document.startViewTransition(update);
		} else {
			void update();
		}
	}

	let progress = $state(1);

	function countOnView(node: HTMLElement) {
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (motion.matches || !("IntersectionObserver" in window)) return;

		progress = 0;
		let frame = 0;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.intersectionRatio < 0.35) return;
			observer.disconnect();
			const start = performance.now();
			function update(now: number) {
				const t = Math.min(1, Math.max(0, (now - start) / 2400));
				progress = 1 - (1 - t) ** 2;
				if (t < 1) frame = requestAnimationFrame(update);
			}
			frame = requestAnimationFrame(update);
		}, { threshold: 0.35 });

		function finish() {
			observer.disconnect();
			cancelAnimationFrame(frame);
			progress = 1;
		}
		observer.observe(node);
		motion.addEventListener("change", finish);
		return {
			destroy() {
				motion.removeEventListener("change", finish);
				finish();
			}
		};
	}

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

<svelte:window onkeydown={(event) => {
	if (selected === null || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
	if (event.key === "Escape") selectTopic(null);
	if (features.contains(document.activeElement) && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
		event.preventDefault();
		const forward = features.matches(":dir(rtl)") ? "ArrowLeft" : "ArrowRight";
		stepTopic(event.key === forward ? 1 : -1);
	}
}} />
<SEO />

{#if showStories}
	<Stories onFinish={closeStories} />
{/if}

<div class="landing-page">
	<header class="hero">
		{#each ['left', 'right'] as side, sideIndex}
			{#snippet serverNode(x: number, y: number, index: number)}
				<g transform={`translate(${x} ${y}) rotate(${side === 'right' ? 180 : 0})`}>
					<circle class="relay-disc" r="23" stroke="currentColor" stroke-opacity=".65" />
					{#if madmailNodes.includes(sideIndex * nodesPerSide + index)}
						<image href="/servers/madmail.png" x="-17" y="-17" width="34" height="34" opacity=".8" />
					{:else}
						<image class="chatmail-mark" href="/servers/chatmail.svg" x="-13" y="-13" width="26" height="26" opacity=".75" />
					{/if}
				</g>
			{/snippet}
			<div class="network {side}" aria-hidden="true">
				<svg class="extension" viewBox="-720 0 720 640" fill="none" stroke="currentColor">
					<!-- Dots are people. Only relays can forward traffic between them. -->
					<g opacity=".36">
						<path d="M-578 207L-568 433L-305 455L-125 208L-277 143L-305 455L-128 560 M-568 433L-414 286L-305 455L-20 460 M-125 208L-10 325L0 332 M-20 460L0 439 M-125 208L0 222 M-305 455L-151 353L-125 208 M-65 145L-125 208" />
						<path stroke-dasharray="4 7" d="M-578 207L-305 455 M-414 286L-125 208 M-128 560L-568 433 M-10 325L-305 455 M-20 460L-125 208" />
					</g>
					<g class="signals" stroke-linecap="round" stroke-width="4">
						<path pathLength="100" d="M-578 207L-568 433L-305 455L-125 208L-277 143" />
						<path pathLength="100" d="M-128 560L-305 455L-20 460" />
						<path pathLength="100" d="M-414 286L-125 208L-10 325" />
					</g>
					{#each [[-578,207],[-414,286],[-277,143],[-128,560],[-20,460],[-10,325],[-151,353],[-65,145]] as [x,y]}
						<circle cx={x} cy={y} r="4" fill="currentColor" />
					{/each}
					{#each outerNodes as [x, y], i}
						{@render serverNode(x, y, innerNodes.length + i)}
					{/each}
				</svg>
				<svg viewBox="0 0 360 640">
					<g fill="none" stroke="currentColor" opacity=".36">
						<path d="M0 222L185 242L110 413L258 521L345 400 M66 158Q130 167 185 242L236 123 M185 242Q260 340 345 400 M0 332L110 413 M0 439L185 242 M110 413L74 286L185 242 M110 413L192 365" />
						<path stroke-dasharray="4 7" d="M66 158L110 413L345 400 M185 242L258 521 M192 365L185 242" />
					</g>
					<g class="signals" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4">
						<path pathLength="100" d="M66 158Q130 167 185 242Q260 340 345 400" />
						<path pathLength="100" d="M0 332L110 413L258 521L345 400" />
						<path pathLength="100" d="M236 123L185 242L110 413L66 158" />
					</g>
					{#each [[66,158],[345,400],[236,123],[74,286],[192,365]] as [x,y]}
						<circle cx={x} cy={y} r="4" fill="currentColor" />
					{/each}
					{#each innerNodes as [x, y], i}
						{@render serverNode(x, y, i)}
					{/each}
				</svg>
			</div>
		{/each}
		<div class="hero-content">
			<div class="hero-badge">{i18n.t("hero_badge")}</div>
			<h1>{@html i18n.t("hero_title")}</h1>
			<p class="subtitle">{i18n.t("hero_subtitle")}</p>

			<div class="hero-actions">
				<a
					href="/{data.lang}/docs/general/introduction"
					class="primary-btn"
				>
					<span>{i18n.t("hero_button")}</span>
					<ArrowRight size={18} />
				</a>
				<button class="minimal-btn" onclick={openStories}>
					<CirclePlay size={19} />
					<span>{i18n.t("hero_button_stories") || "Quick Overview"}</span>
				</button>
			</div>
		</div>
		<a class="scroll-cue" href="#explore" aria-label={i18n.t("hero_scroll")}>
			<ChevronDown size={30} aria-hidden="true" />
		</a>
	</header>

	<div class="below-hero" id="explore">
		<section class="features-grid" bind:this={features} class:expanded={selected !== null}>
			<div class="topics">
				{#each topics as [kind, key], index}
					<button type="button" class="feature-card" style:view-transition-name={`topic-${kind}`}
						aria-pressed={selected === index}
						onclick={() => selectTopic(index)}>
						<FeatureArt {kind} />
						<span class="topic-title">{i18n.t(`feature_${key}_title`)}</span>
						{#if selected === null}<span class="topic-desc">{i18n.t(`feature_${key}_desc`)}</span>{/if}
					</button>
				{/each}
			</div>
			{#if selected !== null}
				{@const [kind, key, slug] = topics[selected]}
				<div class="reader-shell" data-kind={kind}>
					<button class="close-reader" aria-label={i18n.t("gallery_close")} onclick={() => selectTopic(null)}><X size={20} /></button>
					<button class="slide-nav previous" aria-label={i18n.t("pagination_previous")} onclick={() => stepTopic(-1)}>
						<ChevronLeft size={26} />
					</button>
					<button class="slide-nav next" aria-label={i18n.t("pagination_next")} onclick={() => stepTopic(1)}>
						<ChevronRight size={26} />
					</button>
					<article bind:this={reader} tabindex="-1" aria-labelledby="slide-title" style:view-transition-name={`slide-${kind}-${slide}`}>
						{#if slide === 0}
							<div class="slide-art"><FeatureArt {kind} /></div>
						{:else if slide === 2}
							{@const [From, To] = outcomes[selected]}
							<div class="outcome" aria-hidden="true"><From /><ArrowRight /><To /></div>
						{/if}
						<h2 id="slide-title" aria-live="polite">{i18n.t(`slide_${key}_${slide}_title`)}</h2>
						<p>{i18n.t(`slide_${key}_${slide}_body`)}</p>
						{#if slide === 1}
							{#key kind}<FeatureDemo {kind} />{/key}
						{:else if slide === 2}
							<a href="/{data.lang}/docs/{slug}">{i18n.t("read_more")}</a>
						{/if}
					</article>
					<div class="steps">
						{#each steps as step}
							<button type="button" aria-current={slide === step ? "step" : undefined}
								aria-label={i18n.t(`slide_${key}_${step}_title`)}
								onclick={() => selectTopic(selected, step)}></button>
						{/each}
						<bdi dir="ltr">{(slide + 1).toLocaleString(data.lang)} / {steps.length.toLocaleString(data.lang)}</bdi>
					</div>
				</div>
			{/if}
		</section>

		<section class="community" aria-labelledby="community-title">
			<div class="client-arc" dir="ltr">
				{#each data.community.logos as client, index}
					<a href="/{data.lang}/docs/directory/clients/{client.slug}" title={client.name}
						style:--drop={Math.pow(index - 4, 2) / 16}>
						<img class:rounded={client.slug === 'arcanechat'} src={client.logo} alt={client.name} loading="lazy" />
					</a>
				{/each}
			</div>
			<div>
				<h2 id="community-title">{i18n.t("community_title")}</h2>
				<p>{i18n.t("community_intro")}</p>
			</div>
			<div class="counts" use:countOnView>
				{#each metrics as key}
					<a href="/{data.lang}/docs/{key === 'servers' ? 'servers' : 'directory'}/overview">
						<strong aria-hidden="true">{Math.round(data.community[key] * progress).toLocaleString(data.lang)}</strong>
						<span class="sr-only">{data.community[key].toLocaleString(data.lang)}</span>
						<span>{i18n.t("community_" + key)}</span>
					</a>
				{/each}
			</div>
			<div class="server-options">
				<div class="server-links">
					<a href="/{data.lang}/docs/servers/chatmail/overview">
						<img src="/servers/chatmail.svg" alt="" loading="lazy" />Chatmail Relay
					</a>
					<a href="/{data.lang}/docs/servers/madmail/overview">
						<img src="/servers/madmail.png" alt="" loading="lazy" />Madmail
					</a>
				</div>
				<a class="experimental-link" href="/{data.lang}/docs/servers/overview#cmrelay">{i18n.t("community_experimental")}</a>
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
						<ArrowRight size={20} aria-hidden="true" />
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

<section class="wiki-about">
	<div class="invite">
		<h2>{i18n.t("wiki_about")}</h2>
		<p>{i18n.t("wiki_description")}</p>
		<a href="/{data.lang}/docs/general/contributing">
			{i18n.t("wiki_guide")}
			<ArrowRight size={19} aria-hidden="true" />
		</a>
	</div>
	<svg class="wiki-art" viewBox="0 0 360 260" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
		<g stroke="#70f1b3" stroke-width="2">
			<ellipse cx="176" cy="135" rx="172" ry="74" transform="rotate(-22 176 135)" stroke-dasharray="4 8" opacity=".55" />
			<path d="M47 64h18m-9-9v18m234 121h24m-12-12v24M274 25h12m-6-6v12" />
			<rect x="106" y="46" width="145" height="184" rx="14" fill="#14604e" transform="rotate(10 178 138)" />
			<g transform="rotate(-8 167 130)">
				<rect x="94" y="30" width="145" height="184" rx="14" fill="#d9ffec" />
				<path d="M119 62h49" stroke="#008457" stroke-width="10" />
				<path d="M119 93h94m-94 21h94m-94 21h63m-63 21h43" stroke="#86cdb1" stroke-width="6" />
				<path d="M118 186q14-25 16-8t21 2" stroke="#008457" stroke-width="3" />
			</g>
			<g transform="rotate(38 232 124)" stroke="#07382f" stroke-width="3">
				<path d="M216 53q0-9 9-9h14q9 0 9 9v126l-16 29-16-29z" fill="#54eda0" />
				<path d="M216 65h32m-32 113h32m-16-112v112" />
				<path d="M226 197h12l-6 11z" fill="#07382f" />
			</g>
		</g>
	</svg>
</section>

<style>
	.landing-page {
		max-width: 1400px;
		margin: calc(-1 * var(--nav-height)) auto 0;
		padding-inline: 2rem;
		overflow-x: hidden;
		position: relative;
		z-index: 1;
	}

	.network {
		position: absolute;
		width: 32%;
		color: var(--primary);
		opacity: 0.48;
		pointer-events: none;
		mask-image: radial-gradient(ellipse at 30% 50%, black 28%, transparent 76%);
	}
	.network > svg { display: block; width: 100%; }
	.network > .extension { display: none; }
	.relay-disc { fill: #c6f4df; }
	:global([data-theme="dark"]) .relay-disc { fill: #bbe8d8; }
	.chatmail-mark { filter: brightness(0); }
	@media (min-width: 1401px) {
		.landing-page {
			max-width: none;
			padding-inline: calc((100% - 1400px) / 2 + 2rem);
		}
		.network {
			width: 96%;
			display: flex;
			direction: ltr;
			mask-image: radial-gradient(ellipse 75% 62% at 51% 50%, black 38%, transparent 68%);
		}
		.network > .extension { display: block; width: 66.6667%; flex: none; }
		.network > svg:last-child { width: 33.3333%; }
		.hero .left { left: calc(-64% - 3rem); }
		.hero .right { right: calc(-64% - 3rem); }
	}
	.left { left: -3rem; }
	.right { right: -3rem; transform: rotate(180deg); }
	.signals { display: none; }
	@media (prefers-reduced-motion: no-preference) {
		.network { animation: drift 12s ease-in-out infinite alternate; }
		.right { animation-duration: 15s; animation-delay: -9s; }
		.signals { display: block; }
		.signals path {
			stroke-dasharray: 1 101;
			animation: travel 7s linear infinite;
			filter: drop-shadow(0 0 4px currentColor);
		}
		.signals path:nth-child(2) { animation-duration: 9s; animation-delay: -4s; }
		.signals path:nth-child(3) { animation-duration: 11s; animation-delay: -2s; }
		.right .signals path { animation-direction: reverse; animation-delay: -5s; }
	}
	@keyframes drift {
		from { translate: -0.5rem -0.8rem; }
		to { translate: 0.6rem 0.9rem; }
	}
	@keyframes travel {
		from { stroke-dashoffset: 1; opacity: 0; }
		12%, 85% { opacity: 1; }
		to { stroke-dashoffset: -100; opacity: 0; }
	}
	.hero-content { position: relative; }
	@media (max-width: 850px) {
		.network { width: 14rem; opacity: 0.28; }
		.left { top: -4rem; left: -6rem; }
		.right { bottom: -4rem; right: -6rem; }
	}
	.scroll-cue {
		position: absolute;
		bottom: max(1rem, env(safe-area-inset-bottom));
		justify-self: center;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		color: var(--text-muted);
	}
	.scroll-cue:hover, .scroll-cue:focus-visible { color: var(--primary); background: var(--primary-glow); }
	@media (prefers-reduced-motion: no-preference) {
		.scroll-cue :global(svg) { animation: nudge 2.4s ease-in-out infinite; }
	}
	@keyframes nudge { 50% { transform: translateY(5px); } }
	.community {
		min-height: 100vh;
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: clamp(2rem, 5vh, 4rem);
		padding-block: max(var(--nav-height), 4rem);
		background: radial-gradient(ellipse 52% 46% at 50% 40%, var(--primary-glow), transparent);
	}
	.client-arc {
		width: min(100%, 64rem);
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: clamp(1rem, 4vw, 3rem);
	}
	.client-arc a {
		width: clamp(3rem, 6vw, 4.75rem);
		aspect-ratio: 1;
		translate: 0 calc(var(--drop) * min(8vw, 6rem));
		filter: drop-shadow(0 8px 14px rgb(0 0 0 / 15%));
	}
	.client-arc img { width: 100%; height: 100%; object-fit: contain; }
	.client-arc img.rounded { border-radius: 22%; }
	.client-arc a:nth-child(5) { width: clamp(5rem, 11vw, 8.5rem); }
	.community h2 { font-size: clamp(2.4rem, 5.5vw, 5rem); font-weight: 850; line-height: 1.12; letter-spacing: -0.05em; text-wrap: balance; }
	.community h2:lang(fa) { letter-spacing: normal; line-height: 1.5; }
	.community p { color: var(--text-muted); font-size: clamp(1rem, 1.5vw, 1.2rem); max-width: 56ch; line-height: 1.6; margin: 1rem auto 0; text-wrap: balance; }
	.counts { display: grid; width: min(100%, 48rem); grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.counts a { font-weight: 600; padding-inline: 0.4rem; color: var(--text); overflow-wrap: anywhere; }
	.counts a + a { border-inline-start: 1px solid var(--border); }
	.counts strong { font-variant-numeric: tabular-nums; display: block; font-size: clamp(2.5rem, 5vw, 4.75rem); font-weight: 850; letter-spacing: -0.05em; line-height: 1.15; color: var(--primary); margin-bottom: 0.5rem; }
	.counts a:hover span { text-decoration: underline; }
	.experimental-link { justify-self: center; color: var(--text-muted); font-size: .9rem; padding: .35rem .75rem; }
	.experimental-link:is(:hover, :focus-visible) { color: var(--primary); text-decoration: underline; }
	.server-options { display: grid; gap: .75rem; }
	.server-links, .server-links a { display: flex; align-items: center; justify-content: center; gap: 0.65rem; }
	.server-links { gap: clamp(1rem, 4vw, 3rem); flex-wrap: wrap; }
	.server-links a { color: var(--text); font-weight: 600; min-height: 44px; }
	.server-links a:hover { color: var(--primary); }
	.server-links img { width: 2rem; height: 2rem; border-radius: 0.5rem; }
	.server-links img[src$="/chatmail.svg"] { background: white; padding: 0.2rem; }
	@media (prefers-reduced-motion: no-preference) {
		.community img { transition: transform 200ms ease; }
		.community a:is(:hover, :focus-visible) img { transform: translateY(-4px) scale(1.08); }
	}
	@media (max-width: 720px) {
		.client-arc a:nth-child(-n+2), .client-arc a:nth-last-child(-n+2) { display: none; }
		.client-arc a { width: min(13vw, 4rem); translate: 0 calc(var(--drop) * 5rem); }
		.client-arc a:nth-child(5) { width: min(22vw, 6.5rem); }
		.counts { font-size: 0.82rem; grid-template-columns: 1fr 1fr 1.35fr; }
		.server-links { font-size: 0.875rem; }
	}

	.hero {
		position: relative;
		min-height: 100vh;
		min-height: 100dvh;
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
		min-height: 3.25rem;
		padding: 0.8rem 1.3rem;
		border-radius: 0.8rem;
		font-weight: 700;
		cursor: pointer;
		text-decoration: none;
	}

	.hero-actions span:not(:lang(fa)) {
		text-box: trim-both cap alphabetic;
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
	.topics { display: contents; }
	.features-grid.expanded {
		grid-template-columns: minmax(12rem, 19%) minmax(0, 1fr);
		grid-template-rows: min(48rem, calc(100dvh - 2 * var(--nav-height) - 3rem));
		gap: clamp(1rem, 2vw, 2.5rem);
	}
	.expanded .topics { display: grid; grid-template-rows: repeat(4, minmax(0, 1fr)); gap: .75rem; }
	.expanded .feature-card {
		grid-row: auto;
		grid-template-rows: minmax(0, 1fr) auto;
		padding: .5rem;
		text-align: center;
		border-radius: 1rem;
	}
	.expanded .feature-card > :global(div) { height: 100%; min-height: 0; }
	.expanded .feature-card .topic-title { font-size: .95rem; padding: .25rem; }
	.expanded .feature-card[aria-pressed="true"] { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
	.reader-shell {
		--ink: var(--primary);
		position: relative;
		min-height: 0;
		border: 1px solid color-mix(in srgb, var(--ink) 20%, var(--border));
		border-radius: 1.25rem;
		background: radial-gradient(ellipse at 50% 20%, color-mix(in srgb, var(--ink) 11%, transparent), transparent 70%), var(--bg-surface);
		view-transition-name: pitch-panel;
	}
	.reader-shell article {
		height: calc(100% - 3rem);
		overflow: auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: safe center;
		text-align: center;
		padding: 2rem;
		outline: none;
		gap: clamp(.6rem, 2vh, 1.5rem);
	}
	.slide-art { width: 100%; }
	.slide-art > :global(div) { height: clamp(6rem, 24vh, 15rem); }
	.outcome, .steps { display: flex; align-items: center; justify-content: center; }
	.outcome { color: var(--ink); gap: 1.5rem; padding-block: 1rem; }
	.outcome :global(svg) { width: clamp(3rem, 8vw, 6rem); height: auto; stroke-width: 1.3; }
	.outcome :global(svg:nth-child(2)) { width: 2rem; }
	.outcome:dir(rtl) :global(svg:nth-child(2)) { transform: scaleX(-1); }
	.steps {
		position: absolute;
		inset: auto 1rem .5rem;
		color: var(--text-muted);
		font-size: .85rem;
		font-variant-numeric: tabular-nums;
	}
	.steps bdi { margin-inline-start: auto; margin-inline-end: .25rem; }
	.steps button { padding: .8rem .2rem; border: 0; background: transparent; cursor: pointer; }
	.steps button::after { content: ""; display: block; width: 2rem; height: .3rem; background: var(--text-muted); opacity: .35; border-radius: 1rem; }
	.steps button:hover::after, .steps button[aria-current]::after { background: var(--ink); opacity: 1; }
	.reader-shell h2 { font-size: clamp(1.7rem, min(4vw, 6vh), 3.75rem); line-height: 1.12; font-weight: 750; letter-spacing: -.035em; text-wrap: balance; }
	.reader-shell p { max-width: 48ch; font-size: clamp(1rem, 1.6vw, 1.4rem); line-height: 1.55; text-wrap: balance; color: var(--text-muted); }
	.reader-shell a { color: var(--primary); font-weight: 650; padding: .5rem; }
	.reader-shell a:hover { text-decoration: underline; }
	.slide-nav {
		z-index: 1;
		position: absolute;
		top: 50%;
		translate: 0 -50%;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--bg);
		color: var(--text);
		cursor: pointer;
		transition: color 160ms, border-color 160ms;
	}
	.previous { inset-inline-start: 1rem; }
	.next { inset-inline-end: 1rem; }
	.slide-nav:dir(rtl) :global(svg) { transform: scaleX(-1); }
	.slide-nav:is(:hover, :focus-visible) { color: var(--ink); border-color: var(--ink); }
	@media (min-width: 761px) and (min-height: 541px) {
		.reader-shell article { padding-inline: 4.25rem; }
	}
	.close-reader { position: absolute; inset-block-start: .75rem; inset-inline-end: 1rem; z-index: 1; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 50%; width: 2.25rem; height: 2.25rem; display: grid; place-items: center; cursor: pointer; }
	.close-reader:hover { color: var(--primary); }
	@media (prefers-reduced-motion: no-preference) {
		:global(::view-transition-group(topic-network)),
		:global(::view-transition-group(topic-privacy)),
		:global(::view-transition-group(topic-reach)),
		:global(::view-transition-group(topic-apps)) {
			animation-duration: 560ms;
			animation-timing-function: cubic-bezier(.22, .8, .2, 1);
			z-index: 2;
		}
		:global(::view-transition-old(pitch-panel)) { animation: none; opacity: 0; }
		:global(::view-transition-new(pitch-panel)) { animation: none; mix-blend-mode: normal; }
		:global(::view-transition-new(pitch-panel):only-child) { animation: open-panel 420ms 140ms both; }
		:global(::view-transition-old(pitch-panel):only-child) { opacity: 1; animation: open-panel 280ms reverse both; }
		.reader-shell article { view-transition-class: pitch-slide; }
		:global(::view-transition-new(*.pitch-slide)) { animation: open-panel 360ms 100ms both; }
		@keyframes open-panel {
			from { opacity: 0; transform: translateY(14px) scale(.96); }
			to { opacity: 1; transform: none; }
		}
	}
	@media (max-width: 760px), (max-height: 540px) {
		.features-grid.expanded { grid-template-columns: 1fr; grid-template-rows: auto max(16rem, calc(100dvh - 2 * var(--nav-height) - 11rem)); }
		.reader-shell article { padding: 3.5rem 1rem .5rem; gap: .5rem; }
		.slide-nav { top: 2rem; }
		.previous { inset-inline-start: .75rem; }
		.next { inset-inline-start: 4rem; inset-inline-end: auto; }
		.expanded .topics { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto auto; gap: .4rem; }
		.expanded .feature-card { display: grid; place-items: center; grid-template-rows: auto; padding: .35rem; border-radius: .75rem; }
		.expanded .feature-card > :global(div) { display: none; }
		.expanded .feature-card .topic-title { font-size: .82rem; }
	}

	.features-grid {
		min-height: 100vh;
		min-height: 100dvh;
		padding-block: calc(var(--nav-height) + 1.5rem);
		display: grid;
		align-content: center;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		column-gap: 1.15rem;
		row-gap: 0.8rem;
	}

	@media (max-width: 1100px) { .features-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	@media (max-width: 640px) { .features-grid { grid-template-columns: 1fr; } }

	.feature-card {
		--ink: var(--primary);
		font: inherit;
		text-align: start;
		cursor: pointer;
		padding-inline: 0;
		display: grid;
		grid-row: span 3;
		grid-template-rows: subgrid;
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--ink) 16%, var(--border));
		border-radius: 1.4rem;
		background: linear-gradient(180deg, color-mix(in srgb, var(--ink) 6%, transparent), transparent 60%), var(--bg-surface);
		padding-block: 0.6rem 1.8rem;
		transition: border-color 220ms ease;
	}

	.reader-shell[data-kind="privacy"], .feature-card:nth-child(2) { --ink: color-mix(in srgb, #818cf8 85%, var(--text)); }
	.reader-shell[data-kind="reach"], .feature-card:nth-child(3) { --ink: color-mix(in srgb, #26b7ce 80%, var(--text)); }
	.reader-shell[data-kind="apps"], .feature-card:nth-child(4) { --ink: color-mix(in srgb, #a382ef 85%, var(--text)); }
	.feature-card:focus-visible { outline: 2px solid var(--ink); outline-offset: 4px; }
	@media (prefers-reduced-motion: no-preference) {
		.feature-card { transition: transform 250ms ease, border-color 220ms ease; }
		.feature-card:is(:hover, :focus-visible) { transform: translateY(-5px); }
		.feature-card:active { transform: scale(0.985); }
	}
	.feature-card:is(:hover, :focus-visible) { border-color: color-mix(in srgb, var(--ink) 55%, var(--border)); }
	.feature-card .topic-title, .feature-card .topic-desc { margin: 0; padding-inline: clamp(1.2rem, 2vw, 1.75rem); }
	.feature-card .topic-title { font-size: 1.27rem; font-weight: 700; line-height: 1.3; color: var(--text); }
	.feature-card .topic-desc { color: var(--text-muted); line-height: 1.6; font-size: 1rem; text-wrap: pretty; }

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

	.wiki-about {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-block: clamp(3rem, 6vw, 6rem);
		padding-inline: max(5%, (100% - 72rem) / 2);
		gap: 2rem;
		color: white;
		background: radial-gradient(ellipse at 80% 100%, #106d54, transparent 65%), linear-gradient(115deg, #081f29, #064537);
	}
	.wiki-about::before {
		content: "";
		position: absolute;
		inset: 0;
		z-index: -1;
		background: radial-gradient(#8affcb55 1px, transparent 1.5px) center / 18px 18px;
		mask-image: linear-gradient(90deg, transparent 36%, black);
	}
	.wiki-about:dir(rtl)::before, .wiki-about:dir(rtl) a :global(svg) { transform: scaleX(-1); }
	.invite { max-width: 36rem; }
	.wiki-about h2 { font-size: clamp(2rem, 4vw, 3.5rem); font-weight: 750; line-height: 1.15; letter-spacing: -.035em; }
	.wiki-about p { margin: 1rem 0 1.75rem; color: #d3eee7; line-height: 1.65; font-size: 1.125rem; text-wrap: pretty; }
	.wiki-about a { display: inline-flex; align-items: center; gap: .75rem; padding: 1rem 1.3rem; border-radius: .8rem; color: #06271f; background: #64f3ac; font-weight: 700; line-height: 1.35; }
	.wiki-about a:is(:hover, :focus-visible) { background: #a4ffcf; }
	.wiki-about a:focus-visible { outline: 2px solid white; outline-offset: 4px; }
	.wiki-art { width: 36%; flex: none; }
	@media (max-width: 760px) {
		.wiki-about { flex-direction: column-reverse; gap: 1rem; text-align: center; padding: 2.5rem 1.25rem; }
		.wiki-art { width: 10rem; }
		.wiki-about p { font-size: 1rem; }
		.wiki-about::before { mask-image: linear-gradient(black, transparent 50%); }
	}

	.docs-grid { max-width: 52rem; margin-inline: auto; border-top: 1px solid var(--border); }
	.doc-card { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: 1.3rem 0; border-bottom: 1px solid var(--border); color: var(--text-muted); }
	.doc-card h3 { font-weight: 650; color: var(--text); font-size: 1.15rem; }
	.doc-card p { margin-top: 0.3rem; line-height: 1.55; }
	.doc-card :global(svg) { flex-shrink: 0; }
	.doc-card:dir(rtl) :global(svg) { transform: scaleX(-1); }
	.doc-card:is(:hover, :focus-visible) h3, .doc-card:is(:hover, :focus-visible) :global(svg) { color: var(--primary); }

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
			padding-inline: 1.5rem;
		}
	}
</style>
