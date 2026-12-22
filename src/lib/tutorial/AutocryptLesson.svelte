<script>
  // @ts-nocheck
  import { readRoute, routeUrl } from './routes.js';
  import { onDestroy, tick } from 'svelte';
  import { animateSlide } from './motion.js';
  import { autocryptLessons, lessonUrl } from './university-lessons.js';
  import { markCourseCompleted } from './progress.js';

  const steps = [
    { title: 'Start with two keys', route: 'Each key pair stays with its owner', explanation: 'Alice and Bob each have an OpenPGP key pair. They can share their public key and keep their private key on their own device.', header: '' },
    { title: 'Alice shares her public key', route: 'Alice to Bob', explanation: 'Alice’s email carries her public key in an Autocrypt header. Bob’s mail app reads the header and remembers her key for future messages.', header: 'Autocrypt: addr=alice@example.org;\n prefer-encrypt=mutual;\n keydata=<Alice’s Base64 public key>' },
    { title: 'Bob shares his public key', route: 'Bob to Alice', explanation: 'Bob’s reply carries his own Autocrypt header. Alice’s mail app learns Bob’s public key. In this example, both apps advertise a preference for encryption when the other app does too.', header: 'Autocrypt: addr=bob@example.net;\n prefer-encrypt=mutual;\n keydata=<Bob’s Base64 public key>' },
    { title: 'The apps can encrypt messages', route: 'Encrypted message from Alice to Bob', explanation: 'Alice’s mail app uses Bob’s public key to protect the message. Bob’s app uses his private key to decrypt it. The eavesdropping villain sees ciphertext. This is a simplified Level 1 example with both clients opting in.', header: '' }
  ];
  function readIndex() {
    const path = readRoute();
    const idx = autocryptLessons.findIndex(([id]) => lessonUrl(id) === path);
    return idx < 0 ? 0 : idx;
  }

  let index = $state(readIndex());
  let heading = $state();
  let stage = $state();
  let active = $derived(steps[index]);

  $effect(() => {
    if (index === steps.length - 1) {
      markCourseCompleted('autocrypt');
    }
  });

  let slide;
  let slideExit;
  let update = 0;
  onDestroy(() => {
    update++;
    slideExit?.cancel();
  });

  async function showStep(next, updateHistory = true) {
    if (next < 0 || next >= steps.length) return;
    const revision = ++update;
    slideExit?.cancel();
    if (updateHistory && next !== readIndex()) {
      history.pushState(null, '', routeUrl(lessonUrl(autocryptLessons[next][0])));
    }
    if (next === index) return;
    const direction = Math.sign(next - index);
    const animate = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    if (animate) {
      slideExit = animateSlide(slide, direction, false);
      await slideExit.finished.catch(() => {});
      if (revision !== update) return;
    }
    index = next;
    await tick();
    if (revision !== update) return;
    slideExit?.cancel();
    slideExit = undefined;
    if (animate) animateSlide(slide, direction, true);
    stage.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }

  function handleKeys(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        !['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) return;
    event.preventDefault();
    showStep(readIndex() + (['ArrowRight', 'PageDown'].includes(event.key) ? 1 : -1));
  }
</script>

<svelte:head><title>{autocryptLessons[index][1]} | Delta Chat University</title></svelte:head>
<svelte:window onpopstate={() => showStep(readIndex(), false)} onkeydown={handleKeys} />

<div class="deck">
  <main class="stage" bind:this={stage}>
    <section class="slide autocrypt-lesson" bind:this={slide} aria-labelledby="autocrypt-title">
      <div class="demo-shell recipient">
        <h1 id="autocrypt-title" tabindex="-1" bind:this={heading}>{autocryptLessons[index][1]}</h1>
        {#if index === 0}
          <p>A tale of Alice, Bob, and a villain trying to steal their conversation. Follow Alice and Bob as they exchange public keys and learn to send encrypted email.</p>
        {/if}
        <div class="demo-card autocrypt-demo">
          <div class="autocrypt-exchange">
            <div class="autocrypt-person alice"><img src="/screens/person-reading-message.svg" alt=""><strong>Alice</strong><small>{index >= 2 ? 'Knows Bob’s public key' : 'Has her own key pair'}</small></div>
            <div class="autocrypt-route" data-direction={index === 2 ? 'left' : 'right'}>
              {#if index === 0 || index === steps.length - 1}
                <div class="autocrypt-villain">
                  <img src="/screens/koboyo-villain.svg" alt="">
                  <strong>Villain</strong>
                  <small>{index === 0 ? 'Trying to read their conversation' : 'Intercepts ciphertext'}</small>
                </div>
              {:else}
                {#key index}<span>{active.route}</span>{/key}
              {/if}
            </div>
            <div class="autocrypt-person bob"><img src="/screens/person-sending-message.svg" alt=""><strong>Bob</strong><small>{index >= 1 ? 'Knows Alice’s public key' : 'Has his own key pair'}</small></div>
          </div>

          <div aria-live="polite">
            {#if index === 0}<h2>{active.title}</h2>{/if}
            <p>{active.explanation}</p>
          </div>
          {#if active.header}
            <details class="autocrypt-header">
              <summary>Inspect the example email header</summary>
              <pre><code>{active.header}</code></pre>
              <p><code>addr</code> is the sender’s email address. <code>keydata</code> carries the sender’s public key. <code>prefer-encrypt</code> communicates the sender’s preference.</p>
            </details>
          {/if}
        </div>
        {#if index === steps.length - 1}
          <h2>How Delta Chat uses it</h2>
          <p>Autocrypt helps apps learn public keys. Delta Chat also uses SecureJoin to verify contacts’ keys when you scan a contact QR code or open an invite link.</p>
          <p><a href="https://docs.autocrypt.org/level1.html">Autocrypt Level 1 specification</a> · <a href="https://securejoin.delta.chat/en/latest/summary.html">SecureJoin documentation</a></p>
        {/if}
      </div>
    </section>
  </main>
  <nav class="controls" aria-label="Slide controls">
    {#if index === 0}
      <a class="university-return-link university-return-start" href={routeUrl('/university')} aria-label="Back to Delta Chat University">University</a>
    {:else}
      <button id="previous" type="button" aria-label="Previous slide" onclick={() => showStep(readIndex() - 1)}>Previous</button>
    {/if}
    <div class="subslides" role="group" aria-label="Autocrypt slides">
      {#each autocryptLessons as [id, title], step (id)}
        <button class="step-dot" type="button" aria-label={title} title={title} aria-current={step === index ? 'step' : undefined} onclick={() => showStep(step)}></button>
      {/each}
    </div>
    {#if index === steps.length - 1}
      <a id="next" class="university-return-link" href={routeUrl('/university')} aria-label="Browse all lessons in Delta Chat University">University</a>
    {:else}
      <button id="next" type="button" aria-label="Next slide" onclick={() => showStep(readIndex() + 1)}>Next</button>
    {/if}
  </nav>
</div>
