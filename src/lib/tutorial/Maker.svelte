<script>
  // @ts-nocheck
  import { isWebxdc, routeUrl } from './routes.js';
  import { makeShareUrl } from './demo-config.js';

  let name = $state('');
  let server = $state('');
  let invite = $state('');
  let shareUrl = $state('');
  let error = $state('');
  let copyStatus = $state('');
  let shareField = $state();

  function clearResult() {
    shareUrl = '';
    error = '';
    copyStatus = '';
  }

  function generate(event) {
    event.preventDefault();
    clearResult();
    try {
      shareUrl = makeShareUrl({ v: 1, name, server, invite }, location.href);
    } catch (problem) {
      error = problem.message;
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      copyStatus = 'Demo link copied.';
    } catch {
      shareField.focus();
      shareField.select();
      copyStatus = 'Link selected. Copy it using your device’s copy command.';
    }
  }
</script>

<svelte:head><title>Make a Delta Chat demo</title></svelte:head>

<div class="demo-page university-page">
  <main class="demo-shell maker-shell">
    <h1>Make a Delta Chat demo</h1>
    <p>Give someone a walkthrough for your chatmail server and, if you like, an invite to chat with you afterward.</p>

    <form class="demo-card maker-form" onsubmit={generate} oninput={clearResult}>
      <label for="demo-name">Your name <small>Optional</small></label>
      <input id="demo-name" bind:value={name} maxlength="100" autocomplete="nickname" placeholder="Alice">

      <label for="demo-server">Server signup URL</label>
      <input id="demo-server" type="url" bind:value={server} maxlength="1500" required placeholder="https://chat.example.org/" aria-describedby="server-hint">
      <small id="server-hint">Use the server’s public signup page. Each recipient creates their own profile there.</small>

      <label for="demo-invite">Your contact invite link <small>Optional</small></label>
      <input id="demo-invite" type="url" bind:value={invite} maxlength="6000" placeholder="https://i.delta.chat/#…" aria-describedby="invite-hint">
      <small id="invite-hint">In Delta Chat, tap the QR icon, then Link and Copy to Clipboard. Anyone with the demo link can read and use this invite.</small>

      <button class="demo-primary" type="submit">Create share link</button>

      {#if error}<p class="demo-error" role="alert">{error}</p>{/if}
    </form>

    {#if shareUrl}
      <section class="demo-card share-result" aria-labelledby="share-title">
        <h2 id="share-title">Share your walkthrough</h2>
        <label for="share-url">Demo link</label>
        <input id="share-url" bind:this={shareField} value={shareUrl} readonly>
        <div class="demo-actions">
          <button class="demo-primary" type="button" onclick={copyLink}>Copy link</button>
          <a class="demo-secondary" href={shareUrl} target={isWebxdc ? undefined : "_blank"} rel="noopener noreferrer">Open demo</a>
        </div>
        <p class="copy-status" role="status">{copyStatus}</p>
      </section>
    {/if}
  </main>
  <footer class="university-footer">
    <nav class="demo-shell university-footer-content" aria-label="Delta Chat resources">
      <a href={routeUrl('/university')}>Delta Chat University</a>
      <a href={routeUrl('/')}>Delta Chat presentation</a>
    </nav>
  </footer>
</div>
