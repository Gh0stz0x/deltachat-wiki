<script lang="ts">
	import { page } from "$app/state";
	import SharedDemo from "$lib/tutorial/SharedDemo.svelte";
</script>

{#key page.url.pathname}
	<SharedDemo />
{/key}
