<script lang="ts">
	import "./layout.css";
	import { setI18n, supportedLanguages } from "$lib/i18n.svelte";
	import { theme } from "$lib/theme.svelte";
	import { onMount, untrack } from "svelte";
	import { browser } from "$app/environment";
	import { page } from "$app/state";
	import { handleExternalClick } from "$lib/webxdc.svelte";
	import { zen } from "$lib/zen.svelte";
	import Footer from "$lib/components/Footer.svelte";
	import ExternalLinkModal from "$lib/components/ExternalLinkModal.svelte";
	import SEO from "$lib/components/SEO.svelte";

	let { children, data } = $props();

	// Use server data for initial lang (always correct, no race condition)
	const initialLang = untrack(() => data?.lang) || "en";

	// Initialize i18n context with server-provided lang
	const i18n = setI18n(initialLang);

	const isTutorial = $derived(
		page.url.pathname === "/tutorial" ||
			page.url.pathname.startsWith("/tutorial/") ||
			page.url.pathname === "/i" ||
			page.url.pathname.startsWith("/i/"),
	);

	// Reactively sync i18n state whenever URL lang param changes
	$effect(() => {
		const urlLang = page.params?.lang;
		if (urlLang) {
			i18n.syncFromUrl(urlLang);
		}

		// Update <html> attributes to match
		if (browser) {
			const currentLang = urlLang || i18n.lang;
			const langInfo = supportedLanguages.find(
				(l) => l.code === currentLang,
			);
			document.documentElement.lang = currentLang;
			document.documentElement.dir = langInfo?.dir || "ltr";
		}
	});

	onMount(() => {
		theme.init();

		// Set initial HTML attributes
		const langInfo = supportedLanguages.find((l) => l.code === i18n.lang);
		document.documentElement.lang = i18n.lang;
		document.documentElement.dir = langInfo?.dir || "ltr";

		// Intercept external link clicks at document level (catches all <a> tags)
		document.addEventListener("click", handleExternalClick, true);

		// Handle stale chunk errors after redeployment.
		// Guard against reload loops: fast navigation aborts in-flight
		// preloads and fires this event repeatedly, so only reload once
		// within a short window instead of reloading on every error.
		const handlePreloadError = (event: Event) => {
			event.preventDefault();
			const key = "vite-preload-error-reload";
			const last = Number(sessionStorage.getItem(key) || 0);
			const now = Date.now();
			if (now - last > 10000) {
				sessionStorage.setItem(key, String(now));
				window.location.reload();
			}
		};
		window.addEventListener("vite:preloadError", handlePreloadError);

		return () => {
			document.removeEventListener("click", handleExternalClick, true);
			window.removeEventListener("vite:preloadError", handlePreloadError);
		};
	});
</script>

<svelte:head>
	<meta
		name="viewport"
		content="width=device-width, initial-scale=1, maximum-scale=1"
	/>
	<meta
		name="theme-color"
		content={theme.current === "dark" ? "#0f172a" : "#ffffff"}
	/>
	<link rel="icon" type="image/svg+xml" href="/icon.svg" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

{#if !isTutorial}
	<SEO />
{/if}

{#if isTutorial}
	{@render children()}
{:else}
	<div
		class="root-container"
		dir={(supportedLanguages.find((l) => l.code === i18n.lang)?.dir as
			| "ltr"
			| "rtl") || "ltr"}
	>
		{@render children()}
		{#if !zen.active}
			<Footer />
		{/if}
	</div>
{/if}

<ExternalLinkModal />

<style>
	.root-container {
		min-height: 100vh;
		background-color: var(--bg);
		color: var(--text);
	}
</style>
