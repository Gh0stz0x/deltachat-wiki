<script lang="ts">
	import { onMount } from "svelte";
	import { BookOpen, Github } from "@lucide/svelte";
	import { getI18n } from "$lib/i18n.svelte";

	const i18n = getI18n();
	onMount(() => {
		if (location.hash !== "#cmrelay") return;
		const frame = requestAnimationFrame(() => document.getElementById("cmrelay")?.scrollIntoView({ block: "center" }));
		return () => cancelAnimationFrame(frame);
	});
</script>

<div id="cmrelay" class="cmrelay not-prose">
	<span><strong>cmrelay</strong> · {i18n.t("cmrelay_description")}</span>
	<div class="links">
		<a href="https://cmrelay.readthedocs.io/latest/"><BookOpen size={15} />{i18n.t("cmrelay_manual")}</a>
		<a href="https://github.com/hpk42/cmrelay"><Github size={15} />GitHub</a>
	</div>
</div>

<style>
	.cmrelay, .links, a { display: flex; align-items: center; justify-content: center; }
	.cmrelay { scroll-margin-top: 9rem; flex-wrap: wrap; gap: .35rem 1rem; text-align: center; font-size: .875rem; color: var(--text-muted); }
	strong { color: var(--text); }
	.links { gap: 1rem; }
	a { gap: .35rem; min-height: 2rem; color: var(--primary); font-weight: 600; }
	a:hover { text-decoration: underline; }
</style>
