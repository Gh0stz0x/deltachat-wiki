<script lang="ts">
	import { encodeGuide, normalizeServer, parseInvite, type GuideConfig } from "$lib/guide/config";
	import { guideLanguages, rich, translator } from "$lib/guide/steps";

	let lang = $state("en");
	let invite = $state("");
	let name = $state("");
	let useServer = $state(false);
	let server = $state("");
	let madmail = $state(false);
	let error = $state("");
	let result = $state("");
	let copied = $state(false);

	const t = $derived(translator(lang));
	const dir = $derived(guideLanguages.find((l) => l.code === lang)?.dir ?? "ltr");

	function reset() {
		error = "";
		result = "";
		copied = false;
	}

	function create(event: SubmitEvent) {
		event.preventDefault();
		reset();
		const parsed = parseInvite(invite);
		if (!parsed) {
			error = t("c_bad_invite");
			return;
		}
		const config: GuideConfig = { v: 1, l: lang, i: parsed.fragment };
		const trimmed = name.trim();
		if (trimmed && trimmed !== parsed.name) config.n = trimmed.slice(0, 100);
		if (useServer) {
			const host = normalizeServer(server);
			if (!host) {
				error = t("c_bad_server");
				return;
			}
			config.s = host;
			if (madmail) config.m = 1;
		}
		result = new URL("/i?x=" + encodeGuide(config), location.origin).href;
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(result);
			copied = true;
		} catch {
			copied = false;
		}
	}
</script>

<svelte:head><title>{t("c_title")} | deltachat.wiki</title></svelte:head>

<main class="demo-page guide-page" {dir} lang={lang}>
	<div class="demo-shell guide-shell">
		<h1>{t("c_title")}</h1>
		<p>{t("c_intro")}</p>

		<form class="demo-card maker-form" onsubmit={create} oninput={reset}>
			<label for="g-invite">{t("c_invite")}</label>
			<input id="g-invite" bind:value={invite} required placeholder="https://i.delta.chat/#…" dir="ltr" aria-describedby="g-invite-hint" />
			<small id="g-invite-hint">{@html rich(t("c_invite_hint"))}</small>

			<label for="g-name">{t("c_name")}</label>
			<input id="g-name" bind:value={name} maxlength="100" autocomplete="nickname" />

			<span class="guide-label" id="g-lang">{t("c_lang")}</span>
			<div class="guide-langs" role="radiogroup" aria-labelledby="g-lang">
				{#each guideLanguages as l (l.code)}
					<button type="button" role="radio" aria-checked={lang === l.code} lang={l.code} dir={l.dir}
						onclick={() => { lang = l.code; reset(); }}>{l.name}</button>
				{/each}
			</div>

			<label class="guide-check"><input type="checkbox" bind:checked={useServer} /> {t("c_server")}</label>
			{#if useServer}
				<label for="g-server">{t("c_server_addr")}</label>
				<input id="g-server" bind:value={server} placeholder="chat.example.org" dir="ltr" required />
				<label class="guide-check"><input type="checkbox" bind:checked={madmail} /> {t("c_madmail")}</label>
			{/if}

			<button class="demo-primary" type="submit">{t("c_create")}</button>
			{#if error}<p class="demo-error" role="alert">{error}</p>{/if}
		</form>

		{#if result}
			<section class="demo-card" aria-labelledby="g-result">
				<h2 id="g-result">{t("c_result")}</h2>
				<input value={result} readonly dir="ltr" onfocus={(e) => e.currentTarget.select()} />
				<div class="demo-actions">
					<button type="button" class="demo-primary" onclick={copy}>{copied ? t("copied") : t("c_copy")}</button>
					<a class="demo-secondary" href={result} target="_blank" rel="noopener noreferrer">{t("c_preview")}</a>
				</div>
			</section>
		{/if}

		<footer class="university-wiki-footer"><a href="/">deltachat.wiki</a></footer>
	</div>
</main>
