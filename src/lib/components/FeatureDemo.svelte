<script lang="ts">
	import { Check, LockKeyhole, Mail, MessageCircle, Server, Smartphone } from "@lucide/svelte";
	import { getI18n } from "$lib/i18n.svelte";

	let { kind }: { kind: "network" | "privacy" | "reach" | "apps" } = $props();
	const i18n = getI18n();
	const t = (key: string) => i18n.t(`demo_${key}`);
	let choice = $state(0);
	let vote = $state<number | null>(null);
	const options = $derived({
		network: ["Chatmail Relay", "Madmail"],
		privacy: [t("sender"), t("relay"), t("friend")],
		reach: ["Delta Chat", t("inbox")],
		apps: [t("friday"), t("saturday")]
	}[kind]);
</script>

<section class="demo" aria-label={t(kind)}>
	<div class="scene" aria-live="polite">
		{#if kind === "network"}
			<div class="route" dir="ltr">
				<span><Smartphone />{t("sender")}</span>
				<div class="wire">{#key choice}<Mail size={21} />{/key}</div>
				{#if choice}
					<span><Server />Madmail</span>
					<div class="wire"><Mail size={21} /></div>
				{/if}
				<span><Server />Chatmail Relay</span>
				<div class="wire"><Mail size={21} /></div>
				<span><Smartphone />{t("friend")}</span>
			</div>
			<small><Check size={17} />{t(choice ? "different" : "same")}</small>
		{:else if kind === "privacy"}
			{#key choice}
				<div class="message">
					{#if choice === 1}<LockKeyhole /><code>8f2a·c701·4db9</code>
					{:else}<Smartphone />{t("message")}{/if}
				</div>
			{/key}
			<small>{t(choice === 1 ? "locked" : "readable")}</small>
		{:else if kind === "reach"}
			{#key choice}
				<div class="message" class:email={choice === 1}>
					{#if choice}<Mail /><bdi>alex@example.org</bdi>{:else}<MessageCircle />Alex{/if}
					<strong>{t("message")}</strong>
				</div>
			{/key}
			<small>{t(choice ? "email" : "chat")}</small>
		{:else}
			<div class="poll">
				{#each options as day, i}
					{@const count = 2 + Number(vote === i)}
					<div class="bar" style:--fill={count / (vote === null ? 4 : 5) * 100 + "%"}>
						{day}<strong>{count.toLocaleString(i18n.lang)}</strong>
					</div>
				{/each}
			</div>
			<small>{t(vote === null ? "tie" : "voted")}</small>
		{/if}
	</div>
	<strong>{t(kind)}</strong>
	<div class="choices">
		{#each options as label, i}
			<button type="button" aria-pressed={(kind === "apps" ? vote : choice) === i}
				onclick={() => {
					if (kind === "apps") vote = vote === i ? null : i;
					else choice = i;
				}}>{label}</button>
		{/each}
	</div>
</section>

<style>
	.demo { width: min(100%, 30rem); display: grid; gap: .6rem; font-size: 1rem; }
	.scene { display: grid; align-content: center; gap: .8rem; min-height: 8rem; }
	.route, .choices, small, .message { display: flex; justify-content: center; align-items: center; gap: .5rem; }
	.route span { display: grid; justify-items: center; gap: .45rem; font-size: .85rem; font-weight: 600; }
	.route :global(svg), .message :global(svg) { color: var(--ink); }
	.wire { flex: 1; min-width: 21px; height: 2px; background: color-mix(in srgb, var(--ink) 45%, transparent); }
	.wire :global(svg) { display: block; position: relative; top: -10px; left: calc(50% - 10px); background: var(--bg-surface); }
	.message { margin-inline: auto; flex-wrap: wrap; background: color-mix(in srgb, var(--ink) 14%, var(--bg)); padding: .9rem 1.25rem; border-radius: 1.25rem 1.25rem 1.25rem .25rem; }
	.email { border-radius: .5rem; font-size: .9rem; }
	.email strong { width: 100%; font-size: 1rem; }
	small { color: var(--text-muted); font-size: .9rem; }
	.choices { flex-wrap: wrap; }
	button, .bar { position: relative; background: var(--bg); border: 1px solid var(--border); border-radius: .8rem; color: var(--text); font: inherit; font-weight: 600; padding: .65rem 1rem; }
	button { cursor: pointer; min-height: 44px; }
	button:is(:hover, :focus-visible, [aria-pressed=true]) { border-color: var(--ink); }
	button[aria-pressed=true] { background: color-mix(in srgb, var(--ink) 18%, var(--bg)); }
	.poll { display: grid; gap: .35rem; width: 85%; margin-inline: auto; }
	.bar { display: flex; justify-content: space-between; padding-block: .4rem; overflow: hidden; }
	.bar::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: var(--fill); background: var(--ink); opacity: .2; }
	@media (prefers-reduced-motion: no-preference) {
		.bar::before { transition: width 350ms ease; }
		.wire :global(svg) { animation: deliver 1.4s ease-in-out infinite; }
		.message { animation: appear 240ms ease-out; }
		@keyframes deliver { from { left: 0; } to { left: calc(100% - 21px); } }
		@keyframes appear { from { opacity: 0; transform: translateY(6px); } }
	}
	@media (max-width: 760px), (max-height: 740px) {
		.route { gap: .2rem; }
		.route span { font-size: .75rem; }
		.demo { font-size: .875rem; gap: .35rem; }
		.scene { min-height: 6rem; gap: .4rem; }
		button { padding: .4rem .6rem; }
		.bar { padding-block: .2rem; }
	}
</style>
