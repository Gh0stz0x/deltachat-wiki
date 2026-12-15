<script lang="ts">
	import { Server, Mail, MessageCircle, LockKeyhole, Gamepad2, ChartColumn, CalendarDays, Music2 } from '@lucide/svelte';
	let { kind }: { kind: 'network' | 'privacy' | 'reach' | 'apps' } = $props();
</script>

<div aria-hidden="true">
	<svg viewBox="0 0 280 150" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
		{#if kind === 'network'}
			<path opacity=".5" d="M25 92L116 114L206 104L253 71 M87 42L116 114L160 55L206 104L232 34" />
			<path class="traffic" stroke-dasharray="3 6" opacity=".45" d="M87 42L206 104 M232 34L116 114"/>
			{#each [[87,42],[116,114],[160,55],[206,104]] as [x,y], i}
				<g transform={`translate(${x} ${y})`}>
					<circle r="20" class="tile" />
					{#if i % 2}<Server x={-10} y={-10} size={20}/>{:else}<MessageCircle x={-10} y={-10} size={20}/>{/if}
				</g>
			{/each}
			{#each [[25,92],[232,34],[253,71]] as [x,y]}<circle cx={x} cy={y} r="3" fill="currentColor"/>{/each}
		{:else if kind === 'privacy'}
			{#each [45, 59, 75] as r}
				<circle class:ring={r === 59} cx="140" cy="75" {r} opacity=".22" stroke-dasharray={r === 59 ? '3 6' : 'none'} />
			{/each}
			<path class="tile" d="M140 25Q157 38 181 42V72Q181 107 140 126Q99 107 99 72V42Q123 38 140 25Z"/>
			<LockKeyhole x={121} y={54} size={38} strokeWidth={1.6}/>
			<path d="M62 50h10m-5-5v10m138 40h14m-7-7v14"/>
		{:else if kind === 'reach'}
			<circle cx="140" cy="75" r="52" class="tile"/>
			<g opacity=".65">
				<ellipse cx="140" cy="75" rx="24" ry="52"/>
				<path d="M88 75h104M140 23v104M95 49q45 15 90 0M95 101q45-15 90 0"/>
			</g>
			<ellipse cx="140" cy="75" rx="98" ry="21" transform="rotate(-22 140 75)" stroke-dasharray="4 5"/>
			<g class="letter" transform="translate(193 42) rotate(-12)">
				<rect x="-20" y="-16" width="40" height="32" rx="7" class="tile"/>
				<Mail x={-12} y={-12} size={24}/>
			</g>
			<circle cx="69" cy="114" r="4" fill="currentColor"/>
		{:else}
			<path d="M37 74H243M140 12v126" stroke-dasharray="3 6" opacity=".35"/>
			{#each [Gamepad2, ChartColumn, CalendarDays, Music2] as Icon, i}
				<g class="app" style:animation-delay={i * 0.45 + "s"} transform={`translate(${i % 2 ? 170 : 110} ${i < 2 ? 46 : 104}) rotate(${i === 0 ? -10 : i === 3 ? 9 : 0})`}>
					<rect x="-24" y="-24" width="48" height="48" rx="13" class="tile"/>
					<Icon x={-13} y={-13} size={26} strokeWidth={1.6}/>
				</g>
			{/each}
			<path d="M50 104h12m-6-6v12m159-69h14m-7-7v14"/>
		{/if}
	</svg>
</div>

<style>
	div {
		display: grid;
		place-items: center;
		height: 11rem;
		color: var(--ink);
		background: radial-gradient(ellipse at center, color-mix(in srgb, currentColor 14%, transparent), transparent 72%);
	}
	svg { width: 100%; max-width: 20rem; height: 100%; overflow: hidden; }
	.tile { fill: color-mix(in srgb, currentColor 10%, var(--bg-surface)); }
	@media (prefers-reduced-motion: no-preference) {
		svg { transition: scale 350ms ease; }
		:global(.feature-card:is(:hover, :focus-visible)) > div svg { scale: 1.05; }
		.traffic { animation: flow 1.6s linear infinite; }
		.ring { animation: flow 3s linear infinite reverse; }
		.letter { animation: float 4s ease-in-out infinite; }
		.app { transform-box: fill-box; transform-origin: center; animation: bounce 4s ease-in-out infinite; }
	}
	@keyframes flow { to { stroke-dashoffset: -27; } }
	@keyframes float { 50% { translate: 8px -5px; } }
	@keyframes bounce {
		0%, 35%, 100% { scale: 1; }
		17% { scale: 1.1; }
	}
</style>
