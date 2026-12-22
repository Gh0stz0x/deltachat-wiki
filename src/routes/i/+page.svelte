<script lang="ts">
	import { page } from "$app/state";
	import { decodeGuide, inviteUrl, parseInvite } from "$lib/guide/config";
	import { guideLanguages, rich, stepsFor, translator } from "$lib/guide/steps";
	import { animateSlide } from "$lib/tutorial/motion.js";
	import { tick } from "svelte";
	import "$lib/tutorial/presentation.css";

	const config = decodeGuide(page.url.searchParams.get("x"));
	const lang = guideLanguages.find((l) => l.code === config?.l) ?? guideLanguages[0];
	const t = translator(lang.code);
	const steps = config ? stepsFor(config) : [];
	const senderName = config ? config.n || parseInvite(inviteUrl(config.i))?.name || "" : "";
	const name = senderName || t("someone");
	const host = config?.s ?? "";
	const heading = senderName ? t("title_named", { name: senderName }) : t("title");
	// Slide 0 is the cover, then one slide per step.
	const total = steps.length + 1;

	let index = $state(0);
	let copied = $state(false);
	let slide: HTMLElement | undefined = $state();
	let headingEl: HTMLElement | undefined = $state();
	const step = $derived(index > 0 ? steps[index - 1] : null);
	const isRtl = lang.dir === "rtl";

	const title = (id: string) => t(id + "_title", { name, host });
	const body = (id: string) => t(id + "_body", { name, host });

	let busy = false;
	async function go(next: number) {
		if (busy || next < 0 || next >= total || next === index) return;
		busy = true;
		const direction = Math.sign(next - index) * (isRtl ? -1 : 1);
		const animate = matchMedia("(prefers-reduced-motion: no-preference)").matches && slide;
		// The exit animation keeps the slide hidden (fill: forwards); cancel it once the
		// next slide is rendered, otherwise a reused <section> stays invisible.
		const exit = animate ? animateSlide(slide, direction, false) : undefined;
		await exit?.finished.catch(() => {});
		index = next;
		copied = false;
		await tick();
		exit?.cancel();
		if (animate && slide) animateSlide(slide, direction, true);
		headingEl?.focus({ preventScroll: true });
		busy = false;
	}

	function onKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const forward = isRtl ? "ArrowLeft" : "ArrowRight";
		const backward = isRtl ? "ArrowRight" : "ArrowLeft";
		if (event.key === forward || event.key === "PageDown") go(index + 1);
		if (event.key === backward || event.key === "PageUp") go(index - 1);
	}

	let swipeStart: [number, number] | undefined;
	function touchStart(event: TouchEvent) {
		swipeStart = [event.touches[0].clientX, event.touches[0].clientY];
	}
	function touchEnd(event: TouchEvent) {
		if (!swipeStart) return;
		const touch = event.changedTouches[0];
		const dx = touch.clientX - swipeStart[0];
		const dy = touch.clientY - swipeStart[1];
		swipeStart = undefined;
		if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 !== isRtl ? 1 : -1));
	}

	async function copyInvite() {
		try {
			await navigator.clipboard.writeText(inviteUrl(config!.i));
			copied = true;
		} catch {
			copied = false;
		}
	}
</script>

<svelte:head><title>{config ? heading : "Delta Chat"}</title></svelte:head>
<svelte:window onkeydown={onKey} />

<div class="deck guide-deck" dir={lang.dir} lang={lang.code}>
	<main class="stage" ontouchstart={touchStart} ontouchend={touchEnd}>
		{#if !config}
			<section class="slide cover">
				<div class="slide-copy">
					<h1>Delta Chat</h1>
					<p class="demo-error" role="alert">{t("broken")}</p>
				</div>
			</section>
		{:else if !step}
			<section class="slide cover guide-cover" bind:this={slide} aria-labelledby="guide-title">
				<div class="slide-copy">
					<img class="guide-logo" src="/screens/delta-chat.svg" alt="" width="72" height="72" />
					<h1 id="guide-title" tabindex="-1" bind:this={headingEl}>{heading}</h1>
					<p>{t("intro", { total: steps.length })}</p>
				</div>
			</section>
		{:else}
			<section class="slide with-phone" bind:this={slide} aria-labelledby="guide-step-title">
				<div class="slide-copy">
					<p class="chapter">{t("step", { n: index, total: steps.length })}</p>
					<h2 id="guide-step-title" tabindex="-1" bind:this={headingEl}>{title(step.id)}</h2>
					<p>{@html rich(body(step.id))}</p>

					{#if step.actions === "stores"}
						<p class="stores guide-stores">
							<a href="https://play.google.com/store/apps/details?id=chat.delta">Google Play</a>
							<a href="https://f-droid.org/app/com.b44t.messenger">F-Droid</a>
							<a href="https://apps.apple.com/app/delta-chat/id1333069216">App Store</a>
						</p>
					{:else if step.actions === "server" && host}
						<p class="stores guide-stores"><a href={"https://" + host} target="_blank" rel="noopener noreferrer">{t("open_server", { host })}</a></p>
					{:else if step.actions === "invite"}
						<p class="stores guide-stores"><a href={inviteUrl(config.i)}>{t("open_invite")}</a></p>
					{:else if step.actions === "copy"}
						<p class="stores guide-stores"><button type="button" onclick={copyInvite}>{copied ? t("copied") : t("copy_invite")}</button></p>
					{/if}
				</div>
				<figure class:store-preview={step.light} class:has-focus={!!step.tap}
					style={step.tap ? `--focus-x:${step.tap[0]}%;--focus-y:${step.tap[1]}%` : undefined}>
					<span class="phone">
						<span class="phone-screen">
							<span class="account-screenshot">
								<img src={step.image} alt="" />
								{#if step.tap}
									<span class="tap-guide" aria-hidden="true" style={`--tap-x:${step.tap[0]}%;--tap-y:${step.tap[1]}%`}><span class="tap-hand">👆</span></span>
								{/if}
								{#if step.highlight}
									<span class="address-highlight" aria-hidden="true"
										style={`--box-x:${step.highlight[0]}%;--box-y:${step.highlight[1]}%;--box-w:${step.highlight[2]}%;--box-h:${step.highlight[3]}%`}></span>
								{/if}
							</span>
						</span>
					</span>
				</figure>
			</section>
		{/if}
	</main>

	{#if config}
		<nav class="controls" aria-label="Slide controls">
			{#if index > 0}
				<button type="button" id="previous" onclick={() => go(index - 1)}>
					<svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
					<span>{t("back")}</span>
				</button>
			{/if}
			<div class="subslides" role="group">
				{#each { length: total } as _, i (i)}
					<button type="button" class="step-dot" aria-label={i === 0 ? heading : title(steps[i - 1].id)} aria-current={i === index ? "step" : undefined} onclick={() => go(i)}></button>
				{/each}
			</div>
			{#if index < total - 1}
				<button type="button" id="next" onclick={() => go(index + 1)}>
					<span>{t("next")}</span>
					<svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
				</button>
			{/if}
		</nav>
	{/if}
</div>
