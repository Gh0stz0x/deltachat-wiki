<script lang="ts">
	import "$lib/tutorial/shared-demo.css";
	import "$lib/guide/guide.css";

	let { children } = $props();
</script>

<svelte:head>
	<meta name="referrer" content="no-referrer" />
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="tutorial-root guide-root">
	{@render children()}
</div>
