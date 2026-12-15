<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { getI18n } from '$lib/i18n.svelte';

	let { count, index = $bindable(0), children, zoomed = false, showCounter = true, change }:
		{ count: number; index?: number; children: Snippet; zoomed?: boolean; showCounter?: boolean; change?: () => void } = $props();
	const i18n = getI18n();
	let start: PointerEvent | undefined;
	let dragged = false;
	let direction = $state(0);

	export function move(step: number) {
		if (count < 2) return;
		direction = Math.sign(step);
		index = (index + step + count) % count;
		change?.();
	}

	function down(event: PointerEvent) {
		dragged = false;
		if (zoomed || count < 2 || event.button !== 0) return;
		start = event;
		(event.target as Element).setPointerCapture(event.pointerId);
	}

	function up(event: PointerEvent) {
		if (start?.pointerId !== event.pointerId) return;
		const dx = event.clientX - start.clientX;
		const dy = event.clientY - start.clientY;
		start = undefined;
		if (Math.abs(dx) < 32 || Math.abs(dx) <= Math.abs(dy)) return;
		dragged = true;
		move(dx < 0 ? 1 : -1);
	}

	function preventDragClick(event: MouseEvent) {
		if (dragged && event.detail) {
			event.preventDefault();
			event.stopPropagation();
		}
		dragged = false;
	}
</script>

<div class="carousel" dir="ltr">
	<div class="slides" style:--slide-offset={direction * 18 + "%"} class:swipeable={count > 1 && !zoomed} role="group"
		onpointerdown={down} onpointerup={up} onpointercancel={() => start = undefined}
		onclickcapture={preventDragClick}>
		{@render children()}
	</div>
	{#if count > 1}
		<button class="previous" aria-label={i18n.t('gallery_previous')} onclick={() => move(-1)}><ChevronLeft size={18}/></button>
		<button class="next" aria-label={i18n.t('gallery_next')} onclick={() => move(1)}><ChevronRight size={18}/></button>
		{#if showCounter}<span class="counter" aria-live="polite">{index + 1} / {count}</span>{/if}
	{/if}
</div>

<style>
	.carousel { position: relative; width: 100%; height: 100%; min-height: 0; }
	@media (prefers-reduced-motion: no-preference) {
		.slides :global(img) { animation: slide-in 360ms cubic-bezier(.22,1,.36,1); }
	}
	@keyframes slide-in { from { opacity: 0; transform: translateX(var(--slide-offset)) scale(.975); } }
	.slides { overflow: clip; height: 100%; display: grid; grid-template-rows: minmax(0, 1fr); }
	.swipeable { touch-action: pan-y pinch-zoom; user-select: none; }
	button, .counter {
		position: absolute;
		background: rgb(9 15 28 / 82%);
		color: white;
		border: 1px solid #ffffff30;
		border-radius: 2rem;
		display: grid;
		place-items: center;
	}
	button { top: 50%; transform: translateY(-50%); width: 2.15rem; height: 2.15rem; cursor: pointer; }
	button:hover { background: #101725; }
	.previous { left: 0.4rem; }
	.next { right: 0.4rem; }
	.counter { bottom: 0.45rem; left: 50%; transform: translateX(-50%); font-size: 0.75rem; padding: 0.12rem 0.6rem; pointer-events: none; }
</style>
