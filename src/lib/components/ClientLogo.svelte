<script lang="ts">
	import { Terminal } from '@lucide/svelte';
	import type { Client } from '$lib/clients';
	let { client, watermark = false }: { client: Client; watermark?: boolean } = $props();
	const terminal = $derived(client.terminalBadge);
	const icon = $derived(client.logo);
</script>

<span class="mark" style:view-transition-name={watermark ? 'none' : `var(--transition-${client.slug}, none)`}>
	{#if icon}
		<img src={icon} alt="" />
	{:else}
		<span class="initials" aria-hidden="true">{client.name.slice(0, 2)}</span>
	{/if}
	{#if terminal && !watermark}<span class="badge"><Terminal size={16} /></span>{/if}
</span>

<style>
	.mark { display: block; position: relative; width: var(--logo-size, 4rem); aspect-ratio: 1; flex: none; }
	.mark img { width: 100%; height: 100%; object-fit: contain; border-radius: 22%; margin: 0; }
	.initials { display: grid; place-items: center; height: 100%; font-size: calc(var(--logo-size, 4rem) * 0.43); font-weight: 700; border-radius: 25%; background: var(--primary-glow); color: var(--primary); }
	.badge { position: absolute; bottom: -3px; right: -3px; padding: 3px; background: #101725; color: white; border-radius: 6px; }
</style>
