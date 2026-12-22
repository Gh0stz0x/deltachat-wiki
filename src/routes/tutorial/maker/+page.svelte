<script lang="ts">
	import { onMount } from "svelte";
	import Maker from "$lib/tutorial/Maker.svelte";
	import { routeUrl } from "$lib/tutorial/routes.js";

	onMount(() => {
		history.replaceState(null, "", routeUrl("/start/configurator"));
	});
</script>

<Maker />
