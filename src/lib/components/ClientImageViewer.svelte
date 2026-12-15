<script lang="ts">
	import { Minus, Plus, X, Maximize } from '@lucide/svelte';
	import { tick } from 'svelte';
	import ScreenshotCarousel from './ScreenshotCarousel.svelte';
	import { type Client } from '$lib/clients';
	import { getI18n } from '$lib/i18n.svelte';
	import ClientLogo from './ClientLogo.svelte';

	let { client, index = $bindable(0) }: { client: Client; index?: number } = $props();
	const i18n = getI18n();
	const images = $derived(client.screenshots);
	let carousel = $state<ScreenshotCarousel>();
	let dialog: HTMLDialogElement;
	let stage: HTMLDivElement;
	let image = $state<HTMLImageElement>()!;
	let zoom = $state(1);
	let ratio = $state(1);
	let fittedWidth = $state(0);

	export function open() {
		zoom = 1;
		dialog.showModal();
	}

	async function changeZoom(value: number) {
		const next = Math.min(3, Math.max(1, value));
		if (next === zoom) return;
		const bounds = image.getBoundingClientRect();
		if (zoom === 1) fittedWidth = bounds.width;
		const area = stage.getBoundingClientRect();
		const cx = (area.left + area.width / 2 - bounds.left) / bounds.width;
		const cy = (area.top + area.height / 2 - bounds.top) / bounds.height;
		zoom = next;
		await tick();
		stage.scrollTo(image.offsetWidth * cx - stage.clientWidth / 2,
			image.offsetHeight * cy - stage.clientHeight / 2);
	}

	function shortcuts(event: KeyboardEvent) {
		if (!dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === '+' || event.key === '=') changeZoom(zoom + 0.5);
		if (event.key === '-') changeZoom(zoom - 0.5);
		if (event.key === 'ArrowLeft') carousel?.move(-1);
		if (event.key === 'ArrowRight') carousel?.move(1);
		if (event.key === '0') changeZoom(1);
	}
</script>

<svelte:window onkeydown={shortcuts} onresize={() => zoom = 1} />
<dialog bind:this={dialog} aria-label={client.name}>
	<div class="viewer">
		<div class="bar">
			<ClientLogo {client} />
			<strong dir="auto">{client.name}</strong>
			<button class="close" aria-label={i18n.t('gallery_close')} onclick={() => dialog.close()}><X size={21} /></button>
		</div>
		<ScreenshotCarousel bind:this={carousel} count={images.length} bind:index zoomed={zoom > 1} change={() => zoom = 1}>
		<div class="stage" class:fit-mode={zoom === 1 && images.length > 1} dir="ltr" bind:this={stage}>
			<button class="backdrop" tabindex="-1" aria-label={i18n.t('gallery_close')} onclick={() => dialog.close()}></button>
			<button class="picture" class:expanded={zoom > 1}
				style:width={zoom > 1 ? fittedWidth * zoom + 'px' : `min(94vw, 80rem, (100dvh - 9.5rem) * ${ratio})`}
				aria-label={i18n.t(zoom === 1 ? 'gallery_zoom' : 'gallery_fit')}
				onclick={() => changeZoom(zoom === 1 ? 2 : 1)}>
				{#key index}<img bind:this={image} onload={() => ratio = image.naturalWidth / image.naturalHeight} src={images[index]} alt={client.name} draggable="false" />{/key}
			</button>
		</div>
		</ScreenshotCarousel>
		<div class="tools" dir="ltr">
			<button disabled={zoom === 1} aria-label={i18n.t('gallery_out')} onclick={() => changeZoom(zoom - 0.5)}><Minus size={18} /></button>
			<output>{zoom * 100}%</output>
			<button disabled={zoom === 3} aria-label={i18n.t('gallery_zoom')} onclick={() => changeZoom(zoom + 0.5)}><Plus size={18} /></button>
			<button class="fit" aria-label={i18n.t('gallery_fit')} onclick={() => changeZoom(1)}><Maximize size={17} /></button>
		</div>
	</div>
</dialog>

<style>
	:global(html:has(dialog[open])) { overflow: hidden; }
	dialog { margin: auto; width: 100%; max-width: none; max-height: none; background: transparent; color: white; padding: 0; border: 0; }
	dialog::backdrop { background: rgb(3 8 18 / 88%); backdrop-filter: blur(12px); }
	.viewer { height: 100dvh; display: grid; grid-template-rows: 4.5rem minmax(0, 1fr) 5rem; }
	.bar { --logo-size: 2rem; display: flex; align-items: center; gap: 0.8rem; padding-inline: clamp(1rem, 3vw, 3rem); }
	button { display: grid; place-items: center; cursor: pointer; }
	.close, .tools button { width: 2.5rem; height: 2.5rem; border-radius: 50%; }
	.close, .tools { background: #192130; border: 1px solid #ffffff24; }
	.close { margin-inline-start: auto; }
	.close:hover, .tools button:enabled:hover { background: #ffffff24; }
	.stage { position: relative; overflow: auto; display: flex; overscroll-behavior: contain; margin-inline: 2vw; }
	.stage.fit-mode { overflow: clip; touch-action: pan-y pinch-zoom; }
	.backdrop { position: absolute; inset: 0; cursor: zoom-out; }
	.picture { position: relative; margin: auto; flex: none; cursor: zoom-in; display: block; }
	.picture img { display: block; width: 100%; height: auto; border-radius: 0.75rem; }
	.expanded { cursor: zoom-out; }
	.tools { display: flex; align-items: center; justify-self: center; align-self: center; padding: 0.2rem; border-radius: 2rem; }
	.tools button:disabled { opacity: 0.35; cursor: default; }
	output { min-width: 4rem; text-align: center; font-size: 0.9rem; font-variant-numeric: tabular-nums; }
	.fit { margin-left: 0.35rem; }
	@media (prefers-reduced-motion: no-preference) {
		dialog[open] .picture { animation: enter 180ms ease-out; }
		@keyframes enter { from { opacity: 0; transform: scale(0.98); } }
	}
</style>
