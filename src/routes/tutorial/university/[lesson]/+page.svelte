<script lang="ts">
	import AutocryptLesson from "$lib/tutorial/AutocryptLesson.svelte";
	import Presentation from "$lib/tutorial/Presentation.svelte";
	import University from "$lib/tutorial/University.svelte";
	import { autocryptLessons, courses, lessonIds } from "$lib/tutorial/university-lessons.js";

	let { data } = $props();
	const locked = $derived(courses.some((c) => c.locked && c.lessons.some(([id]) => id === data.lesson)));
</script>

{#if locked}
	<University missing={true} />
{:else if autocryptLessons.some(([id]) => id === data.lesson)}
	<AutocryptLesson />
{:else if lessonIds.has(data.lesson)}
	<Presentation lessonMode={true} />
{:else}
	<University missing={true} />
{/if}
