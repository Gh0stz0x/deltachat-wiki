<script lang="ts">
	import { Boxes, Terminal } from '@lucide/svelte';
	let { stack }: { stack: string } = $props();

	// Local Simple Icons (CC0, https://simpleicons.org) keep the Webxdc build offline.
	const icons: Record<string, [string, string]> = {
		SwiftUI: ['swift', '#fa7343'],
		AppKit: ['apple', 'var(--text)'],
		C: ['c', '#659ad2'],
		'C#': ['dotnet', '#a88ad6'],
		Tauri: ['tauri', '#39b8ea'],
		WebAssembly: ['webassembly', '#907efd'],
		Go: ['go', '#00add8'],
		Kotlin: ['kotlin', '#a88ad6'],
		Compose: ['jetpackcompose', '#4595ed'],
		Kirigami: ['kde', '#4595ed'],
		Flutter: ['flutter', '#39b8ea'],
		Dart: ['dart', '#4595ed'],
		TypeScript: ['typescript', '#4595ed'],
		React: ['react', '#40c5ef'],
		Electron: ['electron', '#72cbdc'],
		Java: ['openjdk', '#ed8950'],
		'Android SDK': ['android', '#3ddc84'],
		Swift: ['swift', '#fa7343'],
		UIKit: ['apple', 'var(--text)'],
		'C++': ['cplusplus', '#659ad2'],
		Qt: ['qt', '#41cd52'],
		QML: ['qt', '#41cd52'],
		Vala: ['vala', '#a88ad6'],
		'GTK 4': ['gtk', '#ed9450'],
		libadwaita: ['gnome', 'var(--text)'],
		'JSON-RPC': ['json', 'var(--text-muted)'],
		Rust: ['rust', 'var(--text)'],
		Silica: ['sailfishos', '#39b8ea'],
		Python: ['python', '#e7b930']
	};
</script>

<span class="technologies">
	{#each stack.split(' · ') as name}
		{@const icon = icons[name]}
		<span class="technology">
			{#if icon}
				<span class="icon" aria-hidden="true" style:background-color={icon[1]}
					style:mask={'url(/clients/technology/' + icon[0] + '.svg) center / contain no-repeat'}></span>
			{:else if name === 'ncurses'}
				<Terminal size={18} />
			{:else}
				<Boxes size={18} />
			{/if}
			<span class="label">{name}</span>
		</span>
	{/each}
</span>

<style>
	.technologies { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; }
	.technology { display: inline-flex; align-items: center; gap: 0.4rem; }
	/* Center the visible capital letters against both SVG and masked icons. */
	.label { line-height: 1.25; text-box: trim-both cap alphabetic; }
	@supports not (text-box: trim-both cap alphabetic) {
		.label { position: relative; top: 0.125em; }
	}
	.icon { width: 1.125rem; height: 1.125rem; }
	.technologies:lang(fa) { justify-content: flex-end; }
</style>
