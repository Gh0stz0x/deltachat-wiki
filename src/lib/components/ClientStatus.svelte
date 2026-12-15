<script lang="ts">
	import type { Client } from '$lib/clients';
	import { getI18n } from '$lib/i18n.svelte';

	let { client, showDate = true }: { client: Client; showDate?: boolean } = $props();
	const i18n = getI18n();
</script>

{#if client.status || (showDate && client.lastCommit)}
	<span class="statuses">
		{#if client.status}
			<span class:warning={client.status === 'historical' || client.status === 'archived'}>
				{i18n.t('client_' + client.status)}
			</span>
		{/if}
		{#if showDate && client.lastCommit}
			<span class="warning" title={i18n.t('client_quiet')}>
				{i18n.t('client_last_commit')}
				<time datetime={client.lastCommit}>
					{new Date(client.lastCommit).toLocaleDateString(i18n.lang, {
						month: 'short', year: 'numeric', timeZone: 'UTC'
					})}
				</time>
			</span>
		{/if}
	</span>
{/if}

<style>
	.statuses { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-block: 0.6rem; }
	.statuses > span {
		color: var(--primary);
		background: var(--primary-glow);
		font-size: 0.78rem;
		font-weight: 600;
		padding: 0.25rem 0.5rem;
		border-radius: 0.4rem;
	}
	.statuses .warning { color: #ffc573; background: #e697201a; }
	:global([data-theme="light"]) .statuses .warning { color: #884700; }
</style>
