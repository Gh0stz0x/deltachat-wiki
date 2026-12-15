<script lang="ts">
    import { onMount } from "svelte";
    import { getI18n } from "$lib/i18n.svelte";
    import { theme } from "$lib/theme.svelte";
    import mediumZoom from "medium-zoom";

    let { children } = $props();
    const i18n = getI18n();
    let root = $state<HTMLDivElement>();
    const id = $props.id();

    $effect(() => {
        if (!root) return;
        const blocks = root.querySelectorAll<HTMLElement>('.code-block-container[data-lang="mermaid"]');
        if (!blocks.length) return;
        const mode = theme.current;
        let cancelled = false;
        const cleanup: (() => void)[] = [];

        async function render() {
            const { default: mermaid } = await import("mermaid");
            if (cancelled) return;
            mermaid.initialize({
                startOnLoad: false,
                securityLevel: "strict",
                theme: mode === "dark" ? "dark" : "default",
                flowchart: { htmlLabels: false, useMaxWidth: false },
            });
            for (const [index, block] of blocks.entries()) {
                const source = block.querySelector("code")?.textContent;
                if (!source || cancelled) continue;
                const { svg } = await mermaid.render(`diagram-${id}-${index}`, source);
                if (cancelled) return;
                const image = new Image();
                image.alt = block.previousElementSibling?.textContent || "Mermaid";
                image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
                await image.decode();
                if (cancelled) return;
                const figure = document.createElement("figure");
                figure.className = "diagram not-prose";
                const viewport = document.createElement("div");
                const size = document.createElement("button");
                size.textContent = i18n.t("diagram_size");
                size.setAttribute("aria-pressed", "false");
                size.onclick = () => {
                    const full = viewport.classList.toggle("full");
                    size.setAttribute("aria-pressed", String(full));
                    size.textContent = i18n.t(full ? "diagram_fit" : "diagram_size");
                };
                const details = document.createElement("details");
                const summary = document.createElement("summary");
                summary.textContent = "Mermaid";
                block.before(figure);
                details.append(summary, block);
                viewport.append(image);
                figure.append(viewport, size, details);
                const zoom = mediumZoom(image, { margin: 16, background: "var(--bg)" });
                cleanup.push(() => {
                    zoom.detach();
                    figure.replaceWith(block);
                });
            }
        }

        render().catch(error => console.error("Could not display diagram", error));
        return () => {
            cancelled = true;
            cleanup.forEach(dispose => dispose());
        };
    });

    onMount(() => {
        const zoom = mediumZoom(".prose img:not(.not-prose *)", {
            margin: 24,
            background: "rgba(11, 16, 27, 0.9)",
        });

        return () => zoom.detach();
    });
</script>

<div bind:this={root} class="mdsvex-doc prose">
    {@render children()}
</div>

<style>
    .mdsvex-doc {
        max-width: 100%;
    }

    .mdsvex-doc :global(.diagram) { margin: 1.5rem 0; }
    .mdsvex-doc :global(.diagram > div) { overflow: auto; max-height: 75vh; direction: ltr; }
    .mdsvex-doc :global(.diagram img) { display: block; max-width: 100%; height: auto; margin: 0; cursor: zoom-in; }
    .mdsvex-doc :global(.diagram .full img) { max-width: none; }
    .mdsvex-doc :global(.diagram button), .mdsvex-doc :global(.diagram summary) {
        color: var(--primary);
        cursor: pointer;
        font: inherit;
        font-size: .9rem;
        padding-block: .5rem;
    }
    .mdsvex-doc :global(.diagram button) { float: inline-end; position: relative; z-index: 1; }

    /* Center images globally in the doc */
    :global(.prose img:not(.not-prose *)) {
        display: block;
        margin: 2rem auto;
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        cursor: zoom-in;
        transition: transform 0.3s ease;
    }

    :global(.medium-zoom-overlay) {
        z-index: 1000;
        backdrop-filter: blur(8px);
    }

    :global(.medium-zoom-image--opened) {
        z-index: 1001;
        border-radius: 0 !important;
    }

    /* Style for markdown content */
    :global(.prose) {
        color: var(--text-body);
        line-height: 1.7;
    }
</style>
