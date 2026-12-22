<script>
  // @ts-nocheck
  import { readRoute, routeUrl } from './routes.js';
  import { readShareConfig } from './demo-config.js';

  let config = $state(null);
  let error = $state('');
  const steps = ['Install Delta Chat', 'Open your server', 'Create your profile', 'Start a chat'];
  const path = readRoute();
  const match = /^\/start\/step([1-4])$/.exec(path);
  const step = path === '/start' ? 0 : match ? Number(match[1]) : -1;
  let fragment = $state(location.hash);
  let copyStatus = $state('');
  let inviteField = $state();

  function readLink() {
    try {
      fragment = location.hash;
      config = readShareConfig(fragment);
      if (step < 0) throw new Error('That walkthrough step does not exist.');
      error = '';
      copyStatus = '';
    } catch (problem) {
      config = null;
      error = problem.message;
    }
  }
  readLink();

  let serverHost = $derived(config ? new URL(config.server).host : '');

  function stepUrl(index) {
    return routeUrl(index ? '/start/step' + index : '/start') + fragment;
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(config.invite);
      copyStatus = 'Contact invite copied.';
    } catch {
      inviteField.focus();
      inviteField.select();
      copyStatus = 'Invite selected. Copy it using your device’s copy command.';
    }
  }
</script>

<svelte:head><title>Delta Chat setup walkthrough</title></svelte:head>
<svelte:window onhashchange={readLink} />

<main class="demo-page">
  <div class="demo-shell recipient">
    <nav class="demo-nav"><a href={routeUrl('/')}>Delta Chat presentation</a><a href={routeUrl('/start/configurator')}>Make a demo</a><a href={routeUrl('/university')}>Delta Chat University</a></nav>
    {#if config}
      <h1>Set up Delta Chat</h1>
      {#if config.name}<p>{config.name} shared this walkthrough with you.</p>{/if}
      <nav class="demo-steps" aria-label="Walkthrough steps">
        {#each steps as label, index}
          <a href={stepUrl(index + 1)} aria-current={index + 1 === step ? 'step' : undefined}>{label}</a>
        {/each}
      </nav>

      <section class="demo-card demo-instruction" aria-labelledby="demo-step-title">
        <div>
          <h2 id="demo-step-title">{step === 0 ? 'Your walkthrough' : steps[step - 1]}</h2>
          {#if step === 0}
            <p>Install Delta Chat, set up a profile on <strong>{serverHost}</strong>, and start a conversation.</p>
            <a class="demo-primary" href={stepUrl(1)}>Start walkthrough</a>
          {:else if step === 1}
            <p>Install Delta Chat on the phone you’ll use for setup.</p>
            <ul class="demo-actions demo-stores">
              <li><a class="demo-secondary" href="https://play.google.com/store/apps/details?id=chat.delta">Google Play</a></li>
              <li><a class="demo-secondary" href="https://f-droid.org/app/com.b44t.messenger">F-Droid</a></li>
              <li><a class="demo-secondary" href="https://github.com/deltachat/deltachat-android/releases/latest">GitHub Releases</a></li>
              <li><a class="demo-secondary" href="https://apps.apple.com/app/delta-chat/id1333069216">App Store</a></li>
            </ul>
          {:else if step === 2}
            <p>Open the signup page at <strong>{serverHost}</strong>. Follow the instructions there to get your own setup QR code or link.</p>
            <p>On Madmail, choose <strong>Create New Account</strong> if the setup options haven’t appeared yet.</p>
            <a class="demo-primary" href={config.server} target="_blank" rel="noopener noreferrer">Open server signup</a>
          {:else if step === 3}
            <p>Use the setup details from <strong>{serverHost}</strong> to select that server in Delta Chat.</p>
            <ul>
              <li><strong>Button:</strong> If the server page has <strong>Open DeltaChat</strong>, tap it on your phone.</li>
              <li><strong>QR code:</strong> Open <strong>Create New Profile → Use Other Server → Scan Invitation Code</strong> and scan the code shown on another screen.</li>
              <li><strong>Setup link:</strong> Copy it from the server page. Open the same scanner, tap the three-dot menu, and choose <strong>Paste from Clipboard</strong>.</li>
            </ul>
            <p>Check the server shown in Delta Chat, enter your name, and confirm profile creation.</p>
          {:else if config.invite}
            <p>Once your profile is ready, open {config.name ? config.name + '’s' : 'the sender’s'} contact invite in Delta Chat and confirm the chat.</p>
            <label for="recipient-invite">Contact invite link</label>
            <input id="recipient-invite" bind:this={inviteField} value={config.invite} readonly>
            <div class="demo-actions">
              <a class="demo-primary" href={config.invite} target="_blank" rel="noopener noreferrer">Open contact invite</a>
              <button type="button" class="demo-secondary" onclick={copyInvite}>Copy invite</button>
            </div>
            <p class="copy-status" role="status">{copyStatus}</p>
          {:else}
            <p>Your profile is ready when the chat list opens. To add someone, scan their Delta Chat contact QR code or open a contact invite they send you.</p>
          {/if}
        </div>
        {#if step === 3}
          <img class="demo-shot" src="/screens/other-server.png" alt="Delta Chat’s Use Other Server menu. This is an example screen.">
        {/if}
      </section>
      {#if step > 0}
        <nav class="demo-actions walk-controls" aria-label="Walkthrough navigation">
          <a class="demo-secondary" href={stepUrl(step - 1)}>Previous</a>
          {#if step < steps.length}<a class="demo-primary" href={stepUrl(step + 1)}>Next</a>{/if}
        </nav>
      {/if}
    {:else}
      <h1>Open a Delta Chat demo</h1>
      <p class="demo-error" role="alert">{error}</p>
      <p>Ask the sender for the complete link, including everything after the #.</p>
      <a class="demo-primary" href={routeUrl('/start/configurator')}>Make a demo</a>
    {/if}
  </div>
</main>
