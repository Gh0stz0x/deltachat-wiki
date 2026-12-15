<script lang="ts">
    import { browser } from "$app/environment";
    import { page } from "$app/state";
    import { beforeNavigate, goto, onNavigate } from "$app/navigation";
    import { getI18n } from "$lib/i18n.svelte";
    import {
        Languages,
        Search,
        Menu,
        X,
        Github,
        Star,
        Sun,
        Moon,
        Focus,
    } from "@lucide/svelte";
    import LanguageModal from "$lib/components/modals/LanguageModal.svelte";
    import SearchModal from "$lib/components/SearchModal.svelte";
    import Breadcrumbs from "$lib/components/Breadcrumbs.svelte";
    import CopyActions from "$lib/components/CopyActions.svelte";
    import DocsSidebar from "$lib/components/DocsSidebar.svelte";
    import { theme } from "$lib/theme.svelte";
    import { zen } from "$lib/zen.svelte";
    import { onMount } from "svelte";
    import { config } from "../../../config";
    import snapshot from "$lib/clientStars.json";
    import Logo from "$lib/components/Logo.svelte";

    let { children } = $props();
    const i18n = getI18n();

    // Last verified count for offline visits and GitHub rate limits.
    let wikiStars = $state(snapshot.wiki.stars);
    onMount(() => {
        const controller = new AbortController();
        const repo = new URL(config.wiki.github).pathname;
        fetch(`https://api.github.com/repos${repo}`, {
            signal: controller.signal,
            referrerPolicy: "no-referrer",
        }).then(async response => {
            if (!response.ok) return;
            const { stargazers_count } = await response.json();
            if (Number.isSafeInteger(stargazers_count) && stargazers_count >= 0) {
                wikiStars = stargazers_count;
            }
        }).catch(() => { /* Keep the fallback when GitHub is unavailable. */ });
        return () => controller.abort();
    });

    let showLangModal = $state(false);
    let showSearch = $state(false);
    let isMobileSidebarOpen = $state(false);

    // Only the selected logo travels between the directory and its profile.
    onNavigate(({ from, to, complete }) => {
        if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const slug = from?.params?.path === "directory/overview" ? to?.params?.client
            : to?.params?.path === "directory/overview" ? from?.params?.client : null;
        if (!slug) return;

        return new Promise<void>((resolve) => {
            const property = `--transition-${slug}`;
            const root = document.documentElement;
            root.style.setProperty(property, "client-logo");
            const transition = document.startViewTransition(async () => {
                resolve();
                await complete;
            });
            transition.finished.finally(() => root.style.removeProperty(property));
        });
    });

    // Preserve zen mode across internal page navigations
    beforeNavigate((navigation) => {
        // Skip if we are explicitly navigating out of zen mode
        if (zen.isNavigatingOut) return;

        const fromZen = navigation.from?.url.searchParams.get("zen") === "true";
        const toUrl = navigation.to?.url;

        if (fromZen && toUrl && !toUrl.searchParams.has("zen")) {
            navigation.cancel();
            const url = new URL(toUrl);
            url.searchParams.set("zen", "true");
            goto(url.toString(), { keepFocus: true, noScroll: false });
        }
    });

    onMount(() => {
        // Global Ctrl+K / Cmd+K shortcut to open search
        function handleGlobalKeydown(e: KeyboardEvent) {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                showSearch = true;
            }
        }
        document.addEventListener("keydown", handleGlobalKeydown);
        return () =>
            document.removeEventListener("keydown", handleGlobalKeydown);
    });

    let currentSlug = $derived(page.params.client ? "directory/clients/" + page.params.client : page.params.path);
    const isRelay = $derived(currentSlug === "servers/chatmail/overview");
    const serverSection = $derived(
        currentSlug?.startsWith("servers/") && !zen.active && !(browser && page.url.searchParams.has("markdown"))
    );
    const showMailArt = $derived(serverSection && (isRelay || currentSlug === "servers/madmail/overview"));
    const directory = $derived(currentSlug?.startsWith("directory/"));

    let headings = $state<{ id: string; html: string; level: number }[]>([]);
    let activeHeadingId = $state("");

    $effect(() => {
        if (currentSlug) {
            // Scroll the main page to the top on navigation
            window.scrollTo(0, 0);

            // Scroll the sidebar to show the active link, without affecting the main window
            setTimeout(() => {
                const activeEl = document.querySelector(".sidebar-link.active");
                if (activeEl) {
                    const sidebarContainer = activeEl.closest(".docs-sidebar");
                    if (sidebarContainer) {
                        const elRect = activeEl.getBoundingClientRect();
                        const containerRect =
                            sidebarContainer.getBoundingClientRect();
                        const offsetTop =
                            elRect.top -
                            containerRect.top +
                            sidebarContainer.scrollTop;
                        const targetScroll =
                            offsetTop -
                            sidebarContainer.clientHeight / 2 +
                            activeEl.clientHeight / 2;
                        sidebarContainer.scrollTo({
                            top: Math.max(0, targetScroll),
                            behavior: "smooth",
                        });
                    }
                }
            }, 300);
        }
    });

    $effect(() => {
        const updateHeadings = () => {
            const prose = document.querySelector(".prose");
            if (!prose) return;

            const headingElements = Array.from(
                prose.querySelectorAll("h2, h3"),
            );
            headings = headingElements.map((el) => {
                let id = el.id;
                if (!id) {
                    // Better ID generation supporting Unicode and more characters
                    id =
                        el.textContent
                            ?.trim()
                            .toLowerCase()
                            .replace(/[^\p{L}\p{N}\s-]/gu, "")
                            .replace(/\s+/g, "-")
                            .replace(/--+/g, "-")
                            .replace(/^-+/, "")
                            .replace(/-+$/, "") || "";
                    el.id = id;
                }

                return {
                    id,
                    html: el.innerHTML || "",
                    level: parseInt(el.tagName[1]),
                };
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        activeHeadingId = entry.target.id;
                    }
                });
            },
            { rootMargin: "-10% 0px -80% 0px" },
        );

        // This effect runs whenever the pathname or language changes
        const path = page.url.pathname;
        const lang = i18n.lang;

        // Use a small timeout to let the content render
        const timer = setTimeout(() => {
            updateHeadings();
            document
                .querySelectorAll(".prose h2, .prose h3")
                .forEach((el) => observer.observe(el));
        }, 200);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    });
</script>

<svelte:head>
    <title>{i18n.t("site_title")}</title>
</svelte:head>

<div class="docs-professional-layout" class:zen-mode={zen.active}>
    <!-- Top Navigation -->
    {#if !zen.active}
        <header class="docs-header">
            <div class="header-container">
                <div class="header-left">
                    <button
                        class="mobile-menu-btn"
                        class:directory
                        onclick={() =>
                            (isMobileSidebarOpen = !isMobileSidebarOpen)}
                    >
                        {#if isMobileSidebarOpen}
                            <X size={24} />
                        {:else}
                            <Menu size={24} />
                        {/if}
                    </button>

                    <a href="/{i18n.lang}" class="logo">
                        <div class="logo-icon">
                            <Logo size={24} class="header-logo-img" />
                        </div>
                        <span class="logo-text"
                            >{i18n.t("brand_logo_text")}</span
                        >
                    </a>
                </div>

                <div class="header-center">
                    <!-- svelte-ignore a11y_click_events_have_key_events -->
                    <!-- svelte-ignore a11y_no_static_element_interactions -->
                    <div class="search-bar" onclick={() => (showSearch = true)}>
                        <Search size={16} class="search-icon-svg" />
                        <span class="search-bar-placeholder"
                            >{i18n.t("search_placeholder")}</span
                        >
                        <span class="search-hint">Ctrl K</span>
                    </div>
                </div>

                <div class="header-right">
                    <div class="header-actions">
                        <a
                            href={config.wiki.github}
                            class="action-btn wiki-stars"
                            target="_blank"
                            rel="noopener noreferrer"
                            title={i18n.t("star_wiki")}
                            aria-label={`${i18n.t("star_wiki")} · ${wikiStars.toLocaleString(i18n.lang)} ${i18n.t("client_stars")}`}
                        >
                            <Github size={20} />
                            <span><Star size={14} fill="currentColor" />{wikiStars.toLocaleString(i18n.lang)}</span>
                        </a>

                        <button
                            class="action-btn"
                            onclick={() => theme.toggle()}
                            title={theme.current === "dark"
                                ? "Switch to Light Mode"
                                : "Switch to Dark Mode"}
                        >
                            {#if theme.current === "dark"}
                                <Sun size={20} />
                            {:else}
                                <Moon size={20} />
                            {/if}
                        </button>

                        <button
                            class="action-btn zen-toggle-btn"
                            onclick={() => zen.enable()}
                            title={i18n.t("zen_enter")}
                        >
                            <Focus size={20} />
                        </button>

                        <button
                            class="action-btn"
                            onclick={() => (showLangModal = true)}
                            title={i18n.t("select_language")}
                        >
                            <Languages size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    {/if}

    <!-- Sub-navigation -->
    {#if !zen.active}
        <nav class="docs-subnav">
            <div class="subnav-container">
                {#each config.navigation.subnav as item}
                    <a
                        href="/{i18n.lang}/docs/{item.slug}"
                        class:active={item.prefix === "general"
                            ? currentSlug?.startsWith(item.prefix) ||
                              !currentSlug
                            : currentSlug?.startsWith(item.prefix)}
                    >
                        {i18n.t(item.labelKey)}
                    </a>
                {/each}
            </div>
        </nav>
    {/if}

    <div class="docs-container" class:directory class:client-profile={!!page.params.client} class:server-overview={serverSection}>
        <div class="mail-art" class:visible={serverSection} class:featured={showMailArt}
            class:relay={currentSlug?.startsWith("servers/chatmail/")} aria-hidden="true"></div>
        <!-- Sidebar -->
        {#if !zen.active && !directory}
            <aside class="docs-sidebar" class:open={isMobileSidebarOpen}>
                <DocsSidebar
                    currentSlug={currentSlug || ""}
                    onNavigate={() => (isMobileSidebarOpen = false)}
                />
            </aside>
        {/if}

        <!-- Main Content Area -->
        <main class="docs-main">
            <div class="content-wrapper">
                {#if showMailArt}
                    <img class="mail-icon" class:chatmail-logo={isRelay}
                        src={isRelay ? "/servers/chatmail.svg" : "/servers/madmail.png"} alt="" />
                {/if}
                {#if !zen.active && !directory}
                    <div class="content-top-actions">
                        <Breadcrumbs />
                        <div class="page-actions">
                            <CopyActions />
                        </div>
                    </div>
                {/if}
                {@render children()}
            </div>

            <!-- Table of Contents (Right Side) -->
            {#if !zen.active && !directory}
                <aside class="docs-toc">
                    {#if headings && headings.length > 0}
                        <div class="toc-container">
                            <h4 class="toc-title">{i18n.t("toc_title")}</h4>
                            <nav class="toc-nav">
                                <ul>
                                    {#each headings as heading}
                                        <li class:depth-3={heading.level === 3}>
                                            <a
                                                href="#{heading.id}"
                                                class:active={activeHeadingId ===
                                                    heading.id}
                                            >
                                                {@html heading.html}
                                            </a>
                                        </li>
                                    {/each}
                                </ul>
                            </nav>
                        </div>
                    {/if}
                </aside>
            {/if}
        </main>
    </div>

    <!-- Zen mode floating exit button -->
    {#if zen.active}
        <button
            class="zen-exit-btn"
            onclick={() => zen.disable()}
            title={i18n.t("zen_exit")}
        >
            <X size={18} />
            <span>{i18n.t("zen_exit")}</span>
        </button>
    {/if}

    <LanguageModal bind:show={showLangModal} />
    <SearchModal bind:show={showSearch} />
</div>

<style>
    .docs-professional-layout {
        --header-height: 64px;
        --subnav-height: 48px;
        --main-gap: 1rem;
        --directory-offset: calc(var(--header-height) + var(--subnav-height) + var(--main-gap));
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        background-color: var(--bg);
        overflow-x: clip;
    }

    /* Header */
    .docs-header {
        height: var(--header-height);
        background: var(--bg-surface);
        backdrop-filter: blur(12px) saturate(180%);
        -webkit-backdrop-filter: blur(12px) saturate(180%);
        border-bottom: 1px solid var(--border);
        position: sticky;
        top: 0;
        z-index: 100;
        display: flex;
        align-items: center;
    }

    .header-container {
        width: 100%;
        max-width: 1600px;
        margin: 0 auto;
        padding: 0 1.5rem;
        display: grid;
        grid-template-columns: 240px 1fr 240px;
        align-items: center;
        gap: 1.5rem;
    }

    .header-left {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .mobile-menu-btn {
        display: none;
        background: none;
        border: none;
        color: var(--text);
        cursor: pointer;
        padding: 0.5rem;
        margin-inline-start: -0.5rem;
        border-radius: 8px;
        transition: background 0.2s;
    }

    .mobile-menu-btn:hover {
        background: rgba(120, 120, 120, 0.1);
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
        color: var(--text);
        font-weight: 700;
        font-size: 1.125rem;
    }

    .logo-icon {
        color: var(--primary);
        display: flex;
        align-items: center;
    }

    :global(.header-logo-img) {
        width: 24px;
        height: 24px;
        color: var(--primary);
    }

    .logo-text {
        white-space: nowrap;
    }

    .header-center {
        display: flex;
        justify-content: center;
        width: 100%;
    }

    .search-bar {
        display: flex;
        align-items: center;
        background: rgba(120, 120, 120, 0.05);
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 0.35rem 0.75rem;
        gap: 0.75rem;
        flex-direction: row-reverse;
        width: 100%;
        max-width: 500px;
        transition: all 0.2s;
    }

    :global([data-theme="light"]) .search-bar {
        background: rgba(0, 0, 0, 0.03);
    }

    :global(.search-icon-svg) {
        color: var(--text-muted);
    }

    .search-bar-placeholder {
        flex: 1;
        color: var(--text-muted);
        font-size: 0.875rem;
    }

    .search-hint {
        color: var(--text-muted);
        font-size: 0.75rem;
        background: rgba(120, 120, 120, 0.1);
        padding: 1px 4px;
        border-radius: 3px;
    }

    /* Right Nav */
    .header-right {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 1rem;
    }

    .header-actions {
        display: flex;
        gap: 1rem;
    }

    .action-btn {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0;
        display: flex;
        align-items: center;
        transition: color 0.2s;
    }

    .action-btn:hover {
        color: var(--text);
    }

    .wiki-stars {
        gap: .45rem;
        padding: .375rem .75rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: color-mix(in srgb, var(--text) 5%, transparent);
        text-decoration: none;
    }
    .wiki-stars:is(:hover, :focus-visible) { border-color: var(--primary); }
    @media (max-width: 600px) {
        .wiki-stars { padding-inline: .45rem; gap: .25rem; }
    }
    .wiki-stars span {
        display: inline-flex;
        align-items: center;
        gap: .25rem;
        color: var(--text);
        font-size: .875rem;
        font-weight: 650;
        line-height: 1;
    }
    .wiki-stars span :global(svg) { color: #e9aa1c; }
    .wiki-stars:is(:hover, :focus-visible) span { color: var(--primary); }

    /* Sub-nav */
    .docs-subnav {
        background: var(--bg-surface);
        backdrop-filter: blur(12px) saturate(180%);
        -webkit-backdrop-filter: blur(12px) saturate(180%);
        border-bottom: 1px solid var(--border);
        height: var(--subnav-height);
        display: flex;
        align-items: center;
        position: sticky;
        top: 64px;
        z-index: 90;
    }

    .subnav-container {
        width: 100%;
        max-width: 1600px;
        margin: 0 auto;
        padding: 0 1rem;
        display: flex;
        gap: 2rem;
    }

    .subnav-container a {
        color: var(--text-muted);
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        height: var(--subnav-height);
        display: flex;
        align-items: center;
        position: relative;
    }

    .subnav-container a:hover {
        color: var(--text);
    }

    .subnav-container a.active {
        color: var(--primary);
    }

    .subnav-container a.active::after {
        content: "";
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: var(--primary);
    }

    .directory :global(.client-directory) {
        display: flow-root;
        min-height: calc(100vh - var(--directory-offset));
        min-height: calc(100dvh - var(--directory-offset));
    }

    .directory .content-wrapper {
        max-width: 100%;
        padding-inline: 1rem;
    }

    .client-profile .docs-main { padding-block-start: 0; }
    .client-profile .content-wrapper { padding-inline: 0; }

    :global(::view-transition-group(client-logo)) {
        animation-duration: 360ms;
        animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
    }

    .directory .content-wrapper :global(.doc-content-article) {
        animation: none;
    }

    .directory .content-wrapper :global(.prose h1:not(.gallery-heading h1)) {
        font-size: 1.75rem;
        margin: 0.5rem 0 1.25rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid var(--border);
    }

    .mobile-menu-btn.directory {
        display: none;
    }

    /* Layout Container */
    .docs-container {
        position: relative;
        isolation: isolate;
        display: flex;
        flex: 1;
        max-width: 1600px;
        margin: 0 auto;
        width: 100%;
    }

    /* Sidebar */
    .docs-sidebar {
        width: 280px;
        position: sticky;
        top: 112px;
        height: calc(100vh - 112px);
        overflow-y: auto;
        padding: 1.5rem;
    }

    /* Content Top Actions */
    .content-top-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
        gap: 1rem;
    }

    .page-actions {
        display: flex;
        gap: 0.75rem;
    }

    /* Main Content */
    .docs-main {
        flex: 1;
        display: flex;
        padding: var(--main-gap) 0;
        min-width: 0;
    }

    .content-wrapper {
        flex: 1;
        max-width: 850px;
        margin: 0 auto;
        padding: 0 4rem;
        min-width: 0;
        overflow-wrap: break-word;
        word-wrap: break-word;
    }

    .server-overview .content-wrapper {
        position: relative;
        padding-top: 1rem;
    }

    .mail-art {
        position: absolute;
        z-index: -1;
        pointer-events: none;
        inset: 0 0 auto;
        height: min(37rem, 100%);
        opacity: 0;
        color: var(--primary);
        --mail-glow: color-mix(in srgb, currentColor 12%, transparent);
        background:
            radial-gradient(ellipse at 85% 20%, var(--mail-glow), transparent 68%),
            linear-gradient(125deg, var(--mail-glow), var(--bg-surface));
        mask-image: linear-gradient(black 12%, transparent);
    }

    .mail-art.visible { opacity: .42; }
    .mail-art.featured { opacity: 1; }
    .mail-art.relay { color: #479cde; }

    @media (prefers-reduced-motion: no-preference) {
        .mail-art { transition: opacity 420ms ease, color 420ms ease; }
        .mail-icon { animation: reveal-logo 400ms ease-out; }
        @keyframes reveal-logo { from { opacity: 0; translate: 0 6px; } }
    }

    .mail-art::before {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(currentColor 0.9px, transparent 1px) 0 0 / 16px 16px;
        mask-image: linear-gradient(90deg, transparent 32%, black);
        opacity: 0.19;
    }

    .mail-icon {
        position: absolute;
        color: var(--primary);
        pointer-events: none;
        z-index: -1;
        width: min(24%, 6rem);
        inset-inline-end: 10%;
        top: 4rem;
        opacity: 0.45;
    }

    .chatmail-logo { opacity: .32; }
    :global([data-theme="dark"]) .chatmail-logo { filter: brightness(0) invert(1); }
    .mail-art:dir(rtl) { transform: scaleX(-1); }

    @media (max-width: 600px) {
        .mail-icon { top: 6rem; }
    }

    /* TOC */
    .docs-toc {
        width: 240px;
        padding: 0 1.5rem;
        position: sticky;
        top: 112px;
        height: fit-content;
    }

    .toc-title {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8125rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 1rem;
        padding-top: 2rem;
    }

    .toc-title::before {
        content: "☰";
        font-size: 0.75rem;
    }

    .toc-nav ul {
        list-style: none;
        padding: 0;
        border-inline-start: 1px solid var(--border);
    }

    .toc-nav a {
        display: block;
        padding: 0.2rem 0;
        padding-inline-start: 1rem;
        color: var(--text-muted);
        text-decoration: none;
        font-size: 0.75rem; /* Smaller font for a cleaner look */
        line-height: 1.5;
        transition: all 0.2s;
        border-inline-start: 2px solid transparent;
        margin-inline-start: -1.5px;
    }

    .toc-nav a:hover {
        color: var(--text);
    }

    .toc-nav a.active {
        color: var(--primary);
        border-inline-start-color: var(--primary);
        font-weight: 600;
        background: rgba(var(--primary-rgb), 0.05);
    }

    :global(.toc-nav code) {
        font-family: var(--font-mono);
        background: rgba(120, 120, 120, 0.1);
        padding: 0.05rem 0.2rem;
        border-radius: 3px;
        font-size: 0.85em;
        color: inherit;
    }

    .toc-nav li.depth-3 {
        padding-inline-start: 1rem;
    }

    @media (max-width: 1200px) {
        .docs-toc {
            display: none;
        }
    }

    @media (max-width: 900px) {
        .mobile-menu-btn {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .header-container {
            grid-template-columns: auto 1fr auto;
            gap: 0.75rem;
            padding: 0 1rem;
        }

        .logo-text {
            display: none;
        }

        .docs-sidebar {
            position: fixed;
            inset-inline-start: -280px;
            background: var(--bg);
            z-index: 150;
            top: 64px;
            height: calc(100vh - 64px);
            transition: inset-inline-start 0.3s;
            border-inline-end: 1px solid var(--border);
        }

        .docs-sidebar.open {
            inset-inline-start: 0;
        }

        .header-center {
            display: none;
        }

        .docs-main {
            overflow-x: clip;
        }

        .content-wrapper {
            padding: 0 1.5rem;
            max-width: 100%;
        }

        .subnav-container {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            gap: 1.25rem;
            padding: 0 1rem;
        }

        .subnav-container::-webkit-scrollbar {
            display: none;
        }

        .subnav-container a {
            white-space: nowrap;
            font-size: 0.8125rem;
        }

        .header-actions {
            gap: 0.5rem;
        }
    }

    @media (max-width: 600px) {
        .content-top-actions {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.25rem;
            margin-bottom: 1.5rem;
        }

        .content-wrapper {
            padding: 0 1rem;
        }

        .header-container {
            padding: 0 0.75rem;
        }

        .header-actions {
            gap: 0.35rem;
        }
    }

    /* ===================== Zen Mode ===================== */

    /* Zen toggle button in header */
    .zen-toggle-btn:hover {
        color: var(--primary) !important;
    }

    /* Zen mode layout — content centered, no sidebar/toc */
    .zen-mode .docs-container {
        justify-content: center;
    }

    .zen-mode .docs-main {
        max-width: 780px;
        margin: 0 auto;
    }

    .zen-mode .content-wrapper {
        max-width: 100%;
        --directory-offset: calc(var(--main-gap) + 4rem);
        padding: 4rem 3rem 3rem;
    }

    /* Zen mode typography — larger, more spacious for reading */
    :global(.zen-mode .prose) {
        font-size: 1.125rem;
        line-height: 1.9;
    }

    :global(.zen-mode .prose h1) {
        font-size: 2.75rem;
        margin-bottom: 2.5rem;
        letter-spacing: -0.03em;
    }

    :global(.zen-mode .prose h2) {
        font-size: 2rem;
        margin-top: 3.5rem;
        margin-bottom: 1.5rem;
    }

    :global(.zen-mode .prose h3) {
        font-size: 1.4rem;
        margin-top: 2.5rem;
        margin-bottom: 1.25rem;
    }

    :global(.zen-mode .prose p) {
        margin-bottom: 1.75rem;
    }

    :global(.zen-mode .prose ul),
    :global(.zen-mode .prose ol) {
        margin-bottom: 1.75rem;
    }

    :global(.zen-mode .prose li) {
        margin-bottom: 0.625rem;
    }

    :global(.zen-mode .prose blockquote) {
        margin: 3rem 0;
        padding: 1.5rem 1.75rem;
    }

    /* Floating exit button — top right */
    .zen-exit-btn {
        position: fixed;
        top: 1.25rem;
        inset-inline-end: 1.25rem;
        z-index: 200;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--bg-surface);
        backdrop-filter: blur(16px) saturate(180%);
        -webkit-backdrop-filter: blur(16px) saturate(180%);
        color: var(--text-muted);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.25s ease;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }

    .zen-exit-btn:hover {
        color: var(--text);
        border-color: var(--primary);
        box-shadow:
            0 4px 16px rgba(0, 0, 0, 0.2),
            0 0 0 3px var(--primary-glow);
        transform: translateY(-1px);
    }

    :global([data-theme="light"]) .zen-exit-btn {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    :global([data-theme="light"]) .zen-exit-btn:hover {
        box-shadow:
            0 4px 16px rgba(0, 0, 0, 0.12),
            0 0 0 3px var(--primary-glow);
    }

    @media (max-width: 600px) {
        .zen-mode .content-wrapper {
            --directory-offset: calc(var(--main-gap) + 1.5rem);
            padding: 1.5rem 1rem;
        }

        .zen-exit-btn {
            top: 0.75rem;
            inset-inline-end: 0.75rem;
            padding: 0.4rem 0.75rem;
            font-size: 0.75rem;
        }

        .zen-exit-btn span {
            display: none;
        }
    }
</style>
