<script lang="ts">
	import { onMount } from "svelte";
	import { onNavigate } from "$app/navigation";
	import "$lib/tutorial/presentation.css";
	import "$lib/tutorial/shared-demo.css";
	import {
		initTutorialEntrance,
		handleTutorialNavigate,
	} from "$lib/tutorial/transitions.js";

	let { children } = $props();

	onMount(() => {
		return initTutorialEntrance();
	});

	onNavigate((navigation) => {
		return handleTutorialNavigate(navigation);
	});
</script>

<svelte:head>
	<meta name="referrer" content="no-referrer" />
</svelte:head>

<div class="tutorial-root" dir="ltr">
	{@render children()}
</div>
