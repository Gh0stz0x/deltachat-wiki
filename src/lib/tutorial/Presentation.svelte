<script>
  // @ts-nocheck
  import { readRoute, routeUrl } from './routes.js';
  import { animateSlide, motionScale } from './motion.js';
  import { onMount } from 'svelte';
  import './presentation.css';
  import { courses, lessonUrl } from './university-lessons.js';
  import { markCourseCompleted } from './progress.js';

  let { lessonMode = false } = $props();

  const relayNodes = {
    n1: [5, 11], n2: [24, 7], n3: [46, 12], n4: [68, 7], n5: [92, 11],
    n6: [95, 40], n7: [69, 22], n8: [10, 93], n9: [30, 95], n10: [94, 69],
    n11: [69, 87], n12: [92, 87], n13: [47, 84], n15: [69, 57],
    A: [58, 40], B: [80, 40], bob: [58, 72], alice: [80, 72]
  };
  const relayPeers = [
    ['n1', 'Community relay'], ['n2', 'Public relay'], ['n3', 'University relay'], ['n4', 'Self-hosted relay'],
    ['n5', 'Friend\u2019s relay'], ['n6', 'Public relay'], ['n7', 'Community relay'], ['n8', 'Self-hosted relay'],
    ['n9', 'Public relay'], ['n10', 'Friend\u2019s relay'], ['n11', 'Community relay'], ['n12', 'Self-hosted relay'],
    ['n13', 'University relay'], ['n15', 'Public relay']
  ];
  const relayEdges = [
    ['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n3', 'A'], ['n4', 'n7'], ['n7', 'A'], ['n7', 'B'],
    ['n5', 'n6'], ['n6', 'B'], ['n6', 'n10'], ['n10', 'alice'], ['n10', 'n12'], ['n12', 'n11'], ['n11', 'n13'],
    ['n13', 'bob'], ['n11', 'alice'], ['n15', 'bob'], ['n15', 'alice'], ['n15', 'A'], ['n8', 'n9'], ['n9', 'n13'],
    ['n2', 'n7'], ['n15', 'B']
  ];
  // Dots are people. Each one connects to its nearest relay.
  const relayPeople = [
    [14, 17], [36, 16], [40, 4], [56, 5], [60, 17], [78, 13], [64, 27], [88, 26], [75, 31], [88, 52],
    [74, 51], [64, 63], [51, 67], [88, 80], [78, 84], [60, 86], [56, 96], [84, 96], [40, 93], [20, 89],
    [14, 97], [3, 86], [97, 56], [97, 84], [52, 52], [52, 28]
  ];
  const relayHosts = [...relayPeers.map(([key]) => key), 'A', 'B'];
  const relayPersonLinks = relayPeople.map(([x, y], i) => {
    relayNodes['p' + i] = [x, y];
    let best = relayHosts[0];
    let bestDistance = Infinity;
    for (const key of relayHosts) {
      const distance = (relayNodes[key][0] - x) ** 2 + (relayNodes[key][1] - y) ** 2;
      if (distance < bestDistance) { best = key; bestDistance = distance; }
    }
    return ['p' + i, best];
  });
  const relayPersonPulses = relayPersonLinks
    .filter((_, i) => i % 3 === 1)
    .map(([person, host], i) => [person, host, (i * 0.9) % 5]);
  const relayPulses = [
    ['n3', 'A', 0], ['n7', 'B', 1.2], ['n6', 'B', 2.4], ['n11', 'alice', 0.6], ['n15', 'bob', 3.1],
    ['n1', 'n2', 1.8], ['n12', 'n11', 2.9], ['n4', 'n7', 3.7], ['n13', 'bob', 4.2], ['n9', 'n13', 0.3]
  ];
  relayPulses.push(...relayPersonPulses);

  let root;

  onMount(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const slides = [...root.querySelectorAll('.slide')];
    const stage = root.querySelector('.stage');
    const previous = root.querySelector('#previous');
    const next = root.querySelector('#next');
    const universityReturn = root.querySelector('.university-return-link:not(.university-return-start)');
    const universityStart = root.querySelector('.university-return-start');
    let current = 0;

    const aliases = { 'install-fdroid': 'install', 'install-github': 'install', 'install-iphone': 'install', 'friend-link': 'friends' };
    const serverCourse = courses.find(course => course.theme === 'server');
    const serverDeck = lessonMode && serverCourse.lessons.some(([id]) => lessonUrl(id) === readRoute());
    const courseSlides = serverDeck
      ? serverCourse.lessons.map(([id]) => slides.find(slide => slide.id === id))
      : slides.filter(slide => slide.id !== 'server-complete' && (!lessonMode || !slide.hasAttribute('data-optional')));
    const accountSteps = courseSlides.filter(slide => slide.dataset.page === '3');
    const subslides = root.querySelector('.subslides');
    const tapTargets = {
      profile: [31, 30],
      'new-profile': [50, 72],
      'profile-name': [38, 15],
      'profile-photo': [11.5, 15],
      'profile-photo-gallery': [38.5, 86.5],
      'photo-crop': [91, 3.6],
      server: [50, 72],
      'server-picker': [50, 41],
      'server-invitation': [50, 47],
      madmail: [35, 56.5],
      'madmail-check': [50, 38],
      'madmail-scan': [49, 53],
      'madmail-link': [26, 21]
    };
    function createTapGuide(x, y) {
      const guide = document.createElement('span');
      const hand = document.createElement('span');
      guide.className = 'tap-guide';
      guide.setAttribute('aria-hidden', 'true');
      guide.style.setProperty('--tap-x', x + '%');
      guide.style.setProperty('--tap-y', y + '%');
      hand.className = 'tap-hand';
      hand.textContent = '👆';
      guide.append(hand);
      return guide;
    }
    function createAddressHighlight(x, y, width, height, text = 'Server address') {
      const box = document.createElement('span');
      const label = document.createElement('span');
      box.className = 'address-highlight';
      box.setAttribute('aria-hidden', 'true');
      box.style.setProperty('--box-x', x + '%');
      box.style.setProperty('--box-y', y + '%');
      box.style.setProperty('--box-w', width + '%');
      box.style.setProperty('--box-h', height + '%');
      label.className = 'address-highlight-label';
      label.textContent = text;
      box.append(label);
      return box;
    }
    const addressBoxes = {
      'madmail-check': [33.4, 19.9, 29, 4.2],
      'madmail-random': [3.5, 19.9, 30, 4.2, 'Random name']
    };
    const accountScreens = new Map(accountSteps.map(slide => {
      const viewport = slide.querySelector('.phone-screen');
      const screenshot = document.createElement('span');
      screenshot.className = 'account-screenshot';
      if (viewport.classList.contains('launcher-focus')) {
        screenshot.classList.add('launcher-focus');
        viewport.classList.remove('launcher-focus');
      }
      screenshot.append(viewport.firstElementChild);
      const target = tapTargets[slide.id];
      if (target) {
        screenshot.append(createTapGuide(...target));
        const frame = slide.querySelector('figure');
        frame.style.setProperty('--focus-x', target[0] + '%');
        frame.style.setProperty('--focus-y', target[1] + '%');
        frame.classList.add('has-focus');
      }
      const addressBox = addressBoxes[slide.id];
      if (addressBox) screenshot.append(createAddressHighlight(...addressBox));
      viewport.append(screenshot);
      return [slide, screenshot];
    }));
    let accountAnimations = [];

    function animateAccountStep(from, to, direction) {
      for (const animation of accountAnimations) animation.cancel();
      accountAnimations = [];
      if (!accountScreens.has(from) || !accountScreens.has(to) || from === to ||
          matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const incoming = accountScreens.get(to);
      const outgoing = accountScreens.get(from).cloneNode(true);
      outgoing.classList.add('is-outgoing');
      outgoing.setAttribute('aria-hidden', 'true');
      incoming.before(outgoing);
      const timing = { duration: 420 * motionScale, easing: 'cubic-bezier(.2,.7,.25,1)' };
      const oldScreen = outgoing.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-direction * 100) + '%)' }],
        timing
      );
      oldScreen.finished.then(() => outgoing.remove(), () => outgoing.remove());
      accountAnimations = [
        oldScreen,
        incoming.animate(
          [{ transform: 'translateX(' + (direction * 100) + '%)' }, { transform: 'translateX(0)' }],
          timing
        ),
        to.querySelector('.slide-copy').animate(
          [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'translateX(0)' }],
          timing
        )
      ];
    }

    const stepDots = accountSteps.map(slide => {
      const dot = document.createElement('button');
      const title = slide.querySelector('h2').textContent;
      dot.type = 'button';
      dot.className = 'step-dot';
      dot.title = title;
      dot.setAttribute('aria-label', title);
      dot.setAttribute('aria-controls', slide.id);
      dot.addEventListener('click', () => goToSlide(slide.id));
      subslides.append(dot);
      return dot;
    });

    const celebration = root.querySelector('.setup-confetti');
    const confettiColors = ['#76e5ff', '#ffcf68', '#ab8cff', '#ff789b', '#75efad'];
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement('span');
      const angle = i * Math.PI / 12;
      const radius = 12 + (i % 4) * 5;
      piece.style.setProperty('--x', Math.cos(angle) * radius + 'vw');
      piece.style.setProperty('--y', Math.sin(angle) * radius * .72 + 'vh');
      piece.style.setProperty('--spin', (i % 2 ? -1 : 1) * (150 + i * 25) + 'deg');
      piece.style.setProperty('--delay', (.15 + (i % 4) * .045) + 's');
      piece.style.setProperty('--color', confettiColors[i % confettiColors.length]);
      celebration.append(piece);
    }

    function goToSlide(id) {
      if (!lessonMode) {
        location.hash = id;
        return;
      }
      const path = lessonUrl(id);
      if (readRoute() === path) return;
      history.pushState(null, '', routeUrl(path));
      showSlide(true);
    }

    let slideExit;
    let slideUpdate = 0;
    let requestedSlide = 0;

    async function showSlide(focusHeading = false) {
      const update = ++slideUpdate;
      slideExit?.cancel();
      const hash = lessonMode
        ? readRoute().slice('/university/'.length)
        : location.hash.slice(1);
      const id = Object.hasOwn(aliases, hash) ? aliases[hash] : hash;
      const index = slides.findIndex(slide => slide.id === id);
      const last = current;
      const destination = index < 0 ? 0 : index;
      requestedSlide = destination;
      const outgoing = slides[last];
      const direction = Math.sign(destination - last);
      const phoneTransition = accountScreens.has(outgoing) && accountScreens.has(slides[destination]);
      const animate = focusHeading && !outgoing.hidden && direction !== 0 && !phoneTransition &&
        matchMedia('(prefers-reduced-motion: no-preference)').matches;

      if (animate) {
        const exit = animateSlide(outgoing, direction, false);
        slideExit = exit;
        await exit.finished.catch(() => {});
        if (update !== slideUpdate || signal.aborted) return;
        exit.cancel();
        slideExit = undefined;
      }

      current = destination;
      const slide = slides[current];
      const page = Number(slide.dataset.page);
      if (lessonMode) document.title = slide.querySelector('h1, h2').innerText.replace(/\s+/g, ' ').trim() + ' | Delta Chat University';
      for (const item of slides) item.hidden = item !== slide;
      if (animate) animateSlide(slide, direction, true);
      subslides.hidden = page !== 3;
      for (const [index, dot] of stepDots.entries()) {
        if (accountSteps[index] === slide) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      }
      previous.hidden = slide === courseSlides[0];
      universityStart.hidden = !previous.hidden;
      next.disabled = slide === courseSlides.at(-1);
      next.hidden = slide.id === 'server-complete' || slide.id === 'more-lessons';
      universityReturn.hidden = !next.hidden;
      if (lessonMode && (slide === courseSlides.at(-1) || slide.id === 'server-complete' || slide.id === 'more-lessons')) {
        markCourseCompleted(serverDeck ? 'server' : 'intro');
      }
      stage.scrollTop = 0;
      animateAccountStep(slides[last], slide, Math.sign(current - last));
      if (slide.id === 'friends') startContactDemo(contactMethod);
      else stopContactDemo();
      flowActions.hidden = slide.id !== 'what-is';
      if (!flowActions.hidden) {
        scheduleFlow();
      } else {
        clearTimeout(flowDelayTimer);
        flowDelayTimer = undefined;
        hideTermCard(true);
        flowStatus.hidden = true;
        pauseFlow();
        cancelAnimationFrame(typingFrame);
        statusResize?.cancel();
      }
      if (focusHeading) slide.querySelector('h1, h2').focus({ preventScroll: true });
    }

    function move(direction) {
      const active = slides[requestedSlide];
      const deckIndex = courseSlides.indexOf(active);
      let target = courseSlides[deckIndex + direction];
      if (direction === 1 && active.id === 'finish-setup') target = root.querySelector('#friends');
      if (direction === -1 && active.id === 'friends') target = root.querySelector('#finish-setup');
      if (target) goToSlide(target.id);
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => {
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        next.querySelector('span').animate(
          [{ transform: 'scale(.86)' }, { transform: 'scale(1)' }],
          { duration: 160 * motionScale, easing: 'ease-out' }
        );
      }
      move(1);
    });
    window.addEventListener(lessonMode ? 'popstate' : 'hashchange', () => showSlide(true), { signal });
    if (lessonMode) {
      for (const link of root.querySelectorAll('a[href^="#"]')) {
        const id = link.getAttribute('href').slice(1);
        link.setAttribute('href', routeUrl(lessonUrl(id)));
        link.addEventListener('click', event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (!courseSlides.some(slide => slide.id === id)) return;
          event.preventDefault();
          goToSlide(id);
        });
      }
    }

    const storeOrbit = root.querySelector('.store-orbit');
    const storeButtons = [...storeOrbit.querySelectorAll('button')];
    const storePanels = storeButtons.map(button => document.getElementById(button.getAttribute('aria-controls')));
    let activeStore = 0;
    function selectStore(index, focus = false) {
      const direction = (index - activeStore + storeButtons.length) % storeButtons.length === 1 ? 1 : -1;
      const changed = activeStore !== index;
      activeStore = index;
      for (const [position, button] of storeButtons.entries()) {
        const offset = (position - index + storeButtons.length) % storeButtons.length;
        button.dataset.position = ['front', 'right', 'left'][offset];
        button.setAttribute('aria-pressed', String(offset === 0));
        storePanels[position].hidden = offset !== 0;
      }
      if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const panel = storePanels[index];
        for (const animation of panel.getAnimations()) animation.cancel();
        panel.animate(
          [{ opacity: .35, transform: 'translateX(' + direction * 24 + 'px) scale(.97)' },
           { opacity: 1, transform: 'translateX(0) scale(1)' }],
          { duration: 420 * motionScale, easing: 'cubic-bezier(.2,.7,.25,1)' }
        );
      }
      if (focus) storeButtons[index].focus();
    }
    for (const [index, button] of storeButtons.entries()) {
      button.addEventListener('click', () => selectStore(index));
    }
    storeOrbit.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      selectStore((activeStore + step + storeButtons.length) % storeButtons.length, true);
    });

    const flow = root.querySelector('.message-flow');
    const packet = flow.querySelector('.flow-packet');
    const flowTrack = flow.querySelector('.flow-track');
    const flowActions = root.querySelector('.flow-actions');
    const flowToggle = flowActions.querySelector('#flow-toggle');
    const flowReplay = flowActions.querySelector('#flow-replay');
    const flowBack = flowActions.querySelector('#flow-back');
    const flowForward = flowActions.querySelector('#flow-forward');
    flowBack.append(previous.querySelector('svg').cloneNode(true));
    flowForward.append(next.querySelector('svg').cloneNode(true));
    const flowStatus = root.querySelector('.flow-status');
    const flowStatusLive = flowStatus.querySelector('.flow-status-live');
    const flowStatusReserve = flowStatus.querySelector('.flow-status-reserve');
    const flowStatusText = flowStatus.querySelector('.flow-status-text');
    let typingFrame;
    let statusResize;

    const flowTerms = {
      Autocrypt: {
        title: 'Autocrypt',
        subtitle: 'Opportunistic email encryption',
        body: 'A specification for automatic end-to-end email encryption. Apps attach a user’s public OpenPGP key in email headers so contacts can encrypt future messages automatically.'
      },
      SecureJoin: {
        title: 'SecureJoin',
        subtitle: 'Verified key exchange',
        body: 'Delta Chat’s protocol for verified end-to-end encryption. Scanning a contact’s QR code or opening their invite link authenticates each other’s keys against interception.'
      },
      ChatmailRelay: {
        title: 'Chatmail relay',
        subtitle: 'Minimal encrypted-only mail server',
        body: 'A lightweight, interoperable email relay built for instant messaging. It only forwards end-to-end encrypted messages, removes them shortly after delivery, and federates with other chatmail or email servers.'
      }
    };
    const termCard = root.querySelector('.term-popover');
    const termCardTitle = termCard.querySelector('.term-popover-title');
    const termCardSubtitle = termCard.querySelector('.term-popover-subtitle');
    const termCardBody = termCard.querySelector('.term-popover-body');
    let termHideTimer;
    let pausedByPopover = false;

    function showTermCard(target) {
      const info = flowTerms[target.dataset.term];
      if (!info) return;
      clearTimeout(termHideTimer);
      if (flowTimer) {
        pauseFlow();
        pausedByPopover = true;
      }
      termCardTitle.textContent = info.title;
      termCardSubtitle.textContent = info.subtitle;
      termCardBody.textContent = info.body;
      termCard.hidden = false;
      const rect = target.getBoundingClientRect();
      const cardRect = termCard.getBoundingClientRect();
      const margin = 12;
      const centerX = rect.left + rect.width / 2;
      const left = Math.min(
        Math.max(margin, centerX - cardRect.width / 2),
        window.innerWidth - cardRect.width - margin
      );
      const top = Math.max(margin, rect.top - cardRect.height - 12);
      termCard.style.left = left + 'px';
      termCard.style.top = top + 'px';
      termCard.style.setProperty('--arrow-x', (centerX - left) + 'px');
      requestAnimationFrame(() => termCard.classList.add('is-open'));
    }

    function hideTermCard(immediate = false) {
      clearTimeout(termHideTimer);
      const close = () => {
        termCard.classList.remove('is-open');
        termCard.hidden = true;
        if (pausedByPopover) {
          pausedByPopover = false;
          if (!flowActions.hidden) playFlow();
        }
      };
      if (immediate) close();
      else termHideTimer = setTimeout(close, 160);
    }

    root.addEventListener('pointerover', event => {
      const term = event.target.closest?.('.flow-term');
      if (term) showTermCard(term);
    });
    root.addEventListener('pointerout', event => {
      const term = event.target.closest?.('.flow-term');
      if (term && !term.contains(event.relatedTarget)) hideTermCard();
    });
    root.addEventListener('focusin', event => {
      const term = event.target.closest?.('.flow-term');
      if (term) showTermCard(term);
    });
    root.addEventListener('focusout', event => {
      const term = event.target.closest?.('.flow-term');
      if (term) hideTermCard();
    });
    termCard.addEventListener('pointerenter', () => clearTimeout(termHideTimer));
    termCard.addEventListener('pointerleave', () => hideTermCard());

    function renderStatusText(container, fullMessage, count) {
      const shown = fullMessage.slice(0, count);
      container.textContent = '';
      let lastIndex = 0;
      for (const match of fullMessage.matchAll(/\b(Autocrypt|SecureJoin)\b/g)) {
        const start = match.index;
        const end = start + match[0].length;
        if (start >= count) break;
        if (start > lastIndex) {
          container.append(shown.slice(lastIndex, start));
        }
        const span = document.createElement('span');
        span.className = 'flow-term';
        span.dataset.term = match[0];
        span.tabIndex = 0;
        span.textContent = shown.slice(start, Math.min(end, count));
        container.append(span);
        lastIndex = Math.min(end, count);
      }
      if (lastIndex < shown.length) {
        container.append(shown.slice(lastIndex));
      }
    }

    function typeStatus(message) {
      cancelAnimationFrame(typingFrame);
      const previousHeight = flowStatus.getBoundingClientRect().height;
      statusResize?.cancel();
      flowStatusLive.textContent = message;
      flowStatusReserve.textContent = message;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        renderStatusText(flowStatusText, message, message.length);
        return;
      }
      flowStatusText.textContent = '';
      const nextHeight = flowStatus.getBoundingClientRect().height;
      if (previousHeight && Math.abs(nextHeight - previousHeight) > 1) {
        statusResize = flowStatus.animate(
          [{ height: previousHeight + 'px' }, { height: nextHeight + 'px' }],
          { duration: 320 * motionScale, easing: 'cubic-bezier(.2,.7,.25,1)' }
        );
      }
      const start = performance.now();
      function frame(now) {
        const count = Math.floor((now - start) / (14 * motionScale));
        renderStatusText(flowStatusText, message, count);
        if (count < message.length) typingFrame = requestAnimationFrame(frame);
      }
      typingFrame = requestAnimationFrame(frame);
    }
    const sender = flow.querySelector('#flow-sender');
    const relay = flow.querySelector('#flow-relay');
    const stored = flow.querySelector('.stored-message');
    const friend = flow.querySelector('#flow-friend');
    const alicePhone = flow.querySelector('#flow-alice-phone');
    const bobMessage = flow.querySelector('#flow-bob-message');
    const keyExchangeSteps = [
      { packet: 'QR invite', sender: 'Scans invite', relay: 'Empty', friend: 'Shows invite', stored: false, phone: '—',
        status: 'Alice shows her QR invite or shares its link. Bob opens it to start SecureJoin.' },
      { packet: 'Public keys', sender: 'Verifies Alice’s key', relay: 'Carries setup messages', friend: 'Verifies Bob’s key', stored: false, phone: '—',
        status: 'Delta Chat exchanges public keys using Autocrypt and verifies them with SecureJoin. Private keys stay on each device.' }
    ];
    const flowSteps = [
      ...keyExchangeSteps,
      { packet: '“Hi!”', sender: 'Writing', relay: 'Empty', friend: 'Offline', stored: false, phone: '—',
        status: 'Bob writes “Hi!” while Alice is offline.' },
      { packet: 'Encrypted blob', sender: 'Encrypting', relay: 'Empty', friend: 'Offline', stored: false, phone: '—',
        status: 'Bob’s phone uses Alice’s public key to protect the message before sending it.' },
      { packet: 'Encrypted blob', sender: 'Sent', relay: 'Ciphertext stored', friend: 'Offline', stored: true, phone: '—',
        status: 'The relay holds the encrypted copy while Alice is offline. It cannot read “Hi!”.' },
      { packet: 'Encrypted blob', sender: 'Sent', relay: 'Ciphertext stored', friend: 'Fetching', stored: true, phone: '…',
        status: 'Alice comes online and her phone fetches the encrypted message.' },
      { packet: '“Hi!”', sender: 'Sent', relay: 'Copy pending removal', friend: 'Reading', stored: true, phone: 'Hi!',
        status: 'Alice’s phone decrypts the message. She can now read “Hi!”.' },
      { packet: '“Hi!”', sender: 'Sent', relay: 'Copy removed', friend: 'Reading', stored: false, phone: 'Hi!',
        status: 'The relay removes its copy. Alice can still read the message on her phone.' }
    ];
    let flowIndex = 0;
    let flowTimer;
    let flowDelayTimer;
    let packetAnimation;
    let copyAnimations = [];
    function animatePacket(forward, phase) {
      packetAnimation?.cancel();
      if (!forward) return;
      if (![2, 3].includes(phase) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const uploading = phase === 2;
      const link = flow.querySelector(uploading ? '#bob-relay-link' : '#relay-alice-link');
      const length = link.getTotalLength();
      const keyframes = Array.from({ length: 25 }, (_, index) => {
        const position = index / 24;
        const point = link.getPointAtLength(length * (uploading ? 1 - position : position));
        return { left: point.x + '%', top: point.y / 30 * 100 + '%' };
      });
      packetAnimation = packet.animate(keyframes, { duration: 620 * motionScale, easing: 'ease-in-out' });
    }
    function renderFlow(forward = true) {
      const step = flowSteps[flowIndex];
      const phase = flowIndex - keyExchangeSteps.length;
      flowTrack.dataset.phase = phase;
      bobMessage.hidden = phase < 0;
      animatePacket(forward, phase);
      flowBack.disabled = flowIndex === 0;
      flowForward.disabled = flowIndex === flowSteps.length - 1;
      flowToggle.disabled = flowForward.disabled;
      packet.textContent = step.packet;
      sender.textContent = step.sender;
      relay.textContent = step.relay;
      stored.hidden = !step.stored;
      friend.textContent = step.friend;
      alicePhone.textContent = step.phone;
      alicePhone.hidden = step.phone === '—';
      typeStatus(step.status);
    }
    const flowIcons = {
      Play: `<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">
  <path stroke-linecap="round" stroke-linejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"/>
</svg>`,
      Pause: flowToggle.innerHTML
    };
    function setFlowToggle(label) {
      flowToggle.setAttribute('aria-label', label);
      flowToggle.title = label;
      flowToggle.innerHTML = flowIcons[label];
    }
    function pauseFlow() {
      clearTimeout(flowTimer);
      clearTimeout(flowDelayTimer);
      clearTimeout(termHideTimer);
      flowTimer = undefined;
      setFlowToggle('Play');
    }
    function playFlow() {
      if (flowIndex === flowSteps.length - 1) return;
      setFlowToggle('Pause');
      flowTimer = setTimeout(() => {
        flowIndex++;
        renderFlow();
        if (flowIndex === flowSteps.length - 1) {
          pauseFlow();
        } else {
          playFlow();
        }
      }, 2300 * motionScale);
    }
    function revealFlowStatus() {
      clearTimeout(flowDelayTimer);
      flowDelayTimer = undefined;
      if (!flowStatus.hidden) return;
      flowStatus.hidden = false;
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        flowStatus.animate(
          [
            { transform: 'translateY(100%)', clipPath: 'inset(0 0 100% 0)' },
            { transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' }
          ],
          { duration: 420 * motionScale, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        );
      }
    }
    function scheduleFlow() {
      clearTimeout(flowDelayTimer);
      pauseFlow();
      cancelAnimationFrame(typingFrame);
      statusResize?.cancel();
      for (const animation of copyAnimations) animation.cancel();
      copyAnimations = [];
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const paragraphs = root.querySelectorAll('#what-is .slide-copy p');
        copyAnimations = [...paragraphs].map((p, index) =>
          p.animate(
            [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(0)' }],
            {
              duration: 550 * motionScale,
              delay: (250 + index * 1150) * motionScale,
              easing: 'cubic-bezier(.22, 1, .36, 1)',
              fill: 'both'
            }
          )
        );
      }
      flowStatus.hidden = true;
      flowIndex = 0;
      const step = flowSteps[0];
      flowTrack.dataset.phase = -keyExchangeSteps.length;
      bobMessage.hidden = true;
      flowBack.disabled = true;
      flowForward.disabled = false;
      flowToggle.disabled = false;
      packet.textContent = step.packet;
      sender.textContent = step.sender;
      relay.textContent = step.relay;
      stored.hidden = !step.stored;
      friend.textContent = step.friend;
      alicePhone.textContent = step.phone;
      alicePhone.hidden = step.phone === '—';
      flowDelayTimer = setTimeout(() => {
        revealFlowStatus();
        startFlow();
      }, 4000 * motionScale);
    }
    function startFlow() {
      revealFlowStatus();
      pauseFlow();
      flowIndex = 0;
      renderFlow();
      playFlow();
    }
    flowToggle.addEventListener('click', () => {
      if (flowDelayTimer) { startFlow(); return; }
      if (flowTimer) pauseFlow(); else playFlow();
    });
    function stepFlow(direction) {
      revealFlowStatus();
      pauseFlow();
      flowIndex += direction;
      renderFlow(direction > 0);
    }
    flowBack.addEventListener('click', () => stepFlow(-1));
    flowForward.addEventListener('click', () => stepFlow(1));
    flowReplay.addEventListener('click', startFlow);

    const contactDemo = root.querySelector('.contact-demo');
    const contactMethods = [...contactDemo.querySelectorAll('[data-contact-method]')];
    const contactSteps = contactDemo.querySelector('.contact-steps');
    const contactText = contactDemo.querySelector('#contact-step-text');
    const aliceInvite = ['alice-invite', 'Alice’s contact QR invite in Delta Chat'];
    const aliceLink = ['link-alice', 'Alice’s invite link with Copy to Clipboard and Share'];
    const bobInvite = ['bob-invite', 'Bob’s New Contact screen with the Scan QR Code tab'];
    const bobCamera = ['bob-camera', 'Delta Chat’s Scan QR Code camera screen'];
    const bobLinkMenu = ['link-bob-menu', 'Bob’s New Contact menu with Paste from Clipboard'];
    const aliceChat = ['alice-chat', 'Alice’s Delta Chat conversation with Bob'];
    const bobChat = ['bob-chat', 'Bob’s Delta Chat conversation with Alice'];
    const chatList = ['chats', 'Delta Chat chat list with the QR code button in the top bar'];
    const openContact = ['Open New Contact from the chat list', 'In Delta Chat, tap the QR code icon at the top of the chat list to open New Contact.', chatList, chatList, [85, 3.3], [85, 3.3]];
    const contactExamples = {
      qr: [
        openContact,
        ['Alice shows her QR code', 'Alice opens her QR invite. On his phone, Bob opens New Contact and taps Scan QR Code.', aliceInvite, bobInvite, null, [76, 12]],
        ['Bob scans Alice’s invite', 'Bob points his camera at Alice’s screen and holds the QR code inside the viewfinder.', aliceInvite, bobCamera],
        ['Bob confirms Alice’s name', 'Delta Chat recognizes the invite. Bob checks the name and taps OK.', aliceInvite, ['bob-confirm', 'Bob’s confirmation dialog asking Chat with Alice?'], null, [83, 51]],
        ['Alice and Bob can chat', 'Bob sends “Hi Alice!” and Alice replies “Hi Bob!”.', aliceChat, bobChat]
      ],
      link: [
        openContact,
        ['Alice copies her invite link', 'Alice taps Link, then Copy to Clipboard. She can send the link to Bob in a private message.', aliceInvite, bobInvite, [35, 69]],
        ['Bob pastes the link', 'Bob copies Alice’s link, opens New Contact, taps the three-dot menu, and chooses Paste from Clipboard.', aliceLink, bobInvite, null, [94, 7]],
        ['Bob opens the invite', 'Delta Chat asks “Chat with Alice?”. Bob checks the name and taps OK.', aliceLink, ['link-bob-confirm', 'Bob’s confirmation dialog after pasting Alice’s invite link'], null, [83, 51]],
        ['Alice and Bob can chat', 'The invite opens their Delta Chat conversation.', aliceChat, ['link-bob-chat', 'Bob’s conversation with Alice after opening the invite']]
      ]
    };
    const contactPhones = [...contactDemo.querySelectorAll('.phone')];
    let contactMethod = 'qr';
    let contactIndex = 0;
    let contactTimer;
    let contactCueTimer;

    const contactStepButtons = contactExamples.qr.map((_, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.addEventListener('click', () => {
        stopContactDemo();
        contactIndex = index;
        renderContactStep();
      });
      item.append(button);
      contactSteps.append(item);
      return button;
    });

    function stopContactDemo() {
      clearTimeout(contactTimer);
      clearTimeout(contactCueTimer);
      contactTimer = undefined;
    }
    function renderContactPhone(phone, [file, alt], tap) {
      const screenshot = phone.querySelector('img');
      screenshot.src = '/screens/' + (file === 'chats' ? file : 'friends-' + file) + '.png';
      screenshot.alt = alt;
      phone.setAttribute('aria-label', 'Zoom in: ' + alt);
      const guide = phone.querySelector('.tap-guide');
      guide.hidden = !tap;
      phone.classList.toggle('is-zoomed', Boolean(tap));
      if (tap) {
        phone.style.setProperty('--zoom-x', tap[0] + '%');
        phone.style.setProperty('--zoom-y', tap[1] + '%');
        guide.style.setProperty('--tap-x', tap[0] + '%');
        guide.style.setProperty('--tap-y', tap[1] + '%');
        guide.querySelector('.tap-hand').getAnimations().forEach(animation => animation.currentTime = 0);
      }
    }

    function renderContactStep() {
      clearTimeout(contactCueTimer);
      const steps = contactExamples[contactMethod];
      const [, description, alice, bob, aliceTap, bobTap] = steps[contactIndex];
      for (const [index, button] of contactStepButtons.entries()) {
        button.textContent = steps[index][0];
        if (index === contactIndex) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
      contactText.textContent = description;
      contactSteps.dataset.counter = `Step ${contactIndex + 1} of ${steps.length}`;
      if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        const current = contactStepButtons[contactIndex];
        for (const element of [current, contactText]) {
          element.animate(
            [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 380 * motionScale, easing: 'cubic-bezier(.22, 1, .36, 1)' }
          );
        }
      }
      renderContactPhone(contactPhones[0], alice, aliceTap);
      renderContactPhone(contactPhones[1], bob, bobTap);
      const scan = contactDemo.querySelector('.contact-viewfinder');
      scan.hidden = bob !== bobCamera;
      if (contactMethod === 'link' && contactIndex > 0 && contactIndex < 3) {
        const copying = contactIndex === 1;
        contactCueTimer = setTimeout(() => {
          if (copying) renderContactPhone(contactPhones[0], aliceLink, [28, 63]);
          else renderContactPhone(contactPhones[1], bobLinkMenu, [77, 6]);
        }, 1250 * motionScale);
      }
      for (const button of contactMethods) {
        button.setAttribute('aria-pressed', String(button.dataset.contactMethod === contactMethod));
      }
    }
    function advanceContactDemo() {
      if (contactIndex === contactExamples[contactMethod].length - 1) {
        stopContactDemo();
        return;
      }
      contactTimer = setTimeout(() => {
        contactIndex++;
        renderContactStep();
        advanceContactDemo();
      }, 3200 * motionScale);
    }
    function startContactDemo(method) {
      stopContactDemo();
      contactMethod = method;
      contactIndex = 0;
      renderContactStep();
      advanceContactDemo();
    }
    for (const button of contactMethods) {
      button.addEventListener('click', () => startContactDemo(button.dataset.contactMethod));
    }

    const zoom = root.querySelector('dialog');
    document.addEventListener('keydown', event => {
      if (zoom.open || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('select, input, textarea')) return;
      if (['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) {
        event.preventDefault();
        move(['ArrowRight', 'PageDown'].includes(event.key) ? 1 : -1);
      }
    }, { signal });

    let wheelTime = -Infinity;
    stage.addEventListener('wheel', event => {
      if (event.ctrlKey || zoom.open || stage.scrollHeight > stage.clientHeight + 2) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 12 || performance.now() - wheelTime < 550) return;
      wheelTime = performance.now();
      move(Math.sign(delta));
    }, { passive: true });

    let swipeStart;
    stage.addEventListener('touchstart', event => {
      const touch = event.touches[0];
      swipeStart = event.touches.length === 1 ? [touch.clientX, touch.clientY] : undefined;
    }, { passive: true });
    stage.addEventListener('touchend', event => {
      if (!swipeStart) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - swipeStart[0];
      const dy = touch.clientY - swipeStart[1];
      swipeStart = undefined;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(-Math.sign(dx));
    }, { passive: true });
    showSlide();
    const enlarged = zoom.querySelector('img');
    const detail = root.querySelector('#detail-zoom');
    const viewport = zoom.querySelector('.zoom-viewport');

    detail.addEventListener('click', () => {
      const active = enlarged.parentElement.classList.toggle('detail');
      detail.textContent = active ? 'Fit width' : 'Zoom in';
      viewport.scrollLeft = active ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0;
    });

    for (const button of root.querySelectorAll('.phone')) {
      const screenshot = button.querySelector('img');
      button.setAttribute('aria-label', 'Zoom in: ' + screenshot.alt);
      button.addEventListener('click', () => {
        enlarged.parentElement.classList.remove('detail');
        detail.textContent = 'Zoom in';
        enlarged.src = screenshot.src;
        enlarged.alt = screenshot.alt;
        enlarged.parentElement.classList.toggle('launcher-focus', Boolean(screenshot.closest('.launcher-focus')));
        const zoomImage = enlarged.parentElement;
        zoomImage.querySelector('.tap-guide')?.remove();
        const tapGuide = screenshot.parentElement.querySelector('.tap-guide');
        if (tapGuide) zoomImage.append(tapGuide.cloneNode(true));
        zoom.showModal();
        zoom.querySelector('form button:last-child').focus();
        zoom.scrollTop = 0;
      });
    }

    zoom.addEventListener('click', event => {
      if (event.target === zoom) zoom.close();
    });

    return () => {
      controller.abort();
      slideExit?.cancel();
      stopContactDemo();
      clearTimeout(flowTimer);
      clearTimeout(flowDelayTimer);
      clearTimeout(termHideTimer);
      cancelAnimationFrame(typingFrame);
      for (const animation of accountAnimations) animation.cancel();
      for (const animation of copyAnimations) animation.cancel();
      packetAnimation?.cancel();
      statusResize?.cancel();
    };
  });
</script>

<div class="presentation-root" bind:this={root}>
<div class="deck">
    <main class="stage" aria-label="Delta Chat presentation">
<section aria-labelledby="start-title" class="slide cover" data-page="0" id="start">
<div class="slide-copy">
<h1 id="start-title" tabindex="-1">Lets talk on<br/><span class="title-brand"><img alt="" src="/screens/delta-chat.svg"/>DeltaChat</span></h1>
<p>Install Delta Chat, create your profile, and start a conversation.</p>
<a class="start" href="#what-is">Start the walkthrough</a>
</div>
</section>
      <section class="slide " data-page="1" id="what-is" aria-labelledby="what-is-title" hidden>
        <h2 id="what-is-title" tabindex="-1">What is Delta Chat?</h2>
        
        <div class="slide-copy">
          <p>Delta Chat is a free, open-source messenger for private conversations and group chats. Messages are end-to-end encrypted.</p>
          <p>You can create a profile without a phone number or an existing email address. Connect with friends by scanning a QR code or opening an invite link.</p>
        </div>
        <figure class="message-flow" aria-label="How Bob’s message reaches Alice">
          <div class="flow-track" data-phase="-2">
            <div class="flow-route">
            <svg class="flow-connections" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
              <path id="bob-relay-link" d="M44 0 V8 Q44 15 40 15 H30 Q25 15 25 30" stroke="currentColor" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/>
              <path id="relay-alice-link" d="M56 0 V8 Q56 15 60 15 H70 Q75 15 75 30" stroke="currentColor" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/>
            </svg>
            <span class="flow-packet" aria-hidden="true">“Hi!”</span>
            </div>
            <div class="flow-node flow-sender-node">
              <div class="flow-person"><img src="/screens/person-sending-message.svg" alt=""><span class="flow-phone bob-phone" aria-hidden="true"><span class="flow-phone-screen"><span class="flow-phone-header"><img src="/screens/delta-chat.svg" alt="">Alice</span><span class="flow-bubble" id="flow-bob-message" hidden>Hi!</span><span class="flow-matrix"><span>01 7A<br>4B 10<br>01 CE<br>11 9F<br>2A 01<br>01 7A<br>3B 10<br>1F 9A<br>5E 21<br>00 11<br>7A 10<br>01 7A<br>4B 10<br>11 9F</span></span></span></span><span class="flow-key-label" role="img" aria-label="Alice’s public key" title="Alice’s public key"><span class="flow-key" aria-hidden="true"></span></span></div>
              <strong>Bob</strong><small id="flow-sender">Writing</small>
            </div>
            <div class="flow-node flow-relay-node">
              <strong class="relay-label"><img src="/screens/madmail-logo.svg" alt="Madmail">Chatmail relay</strong><small id="flow-relay">Empty</small>
              <div class="relay-inbox"><span class="stored-message" role="img" aria-label="Stored encrypted message" hidden></span></div>
            </div>
            <div class="flow-node flow-friend-node">
              <div class="flow-person"><img src="/screens/person-reading-message.svg" alt=""><span class="flow-phone" aria-hidden="true"><span class="flow-phone-screen"><span class="flow-phone-header"><img src="/screens/delta-chat.svg" alt="">Bob</span><span class="flow-bubble" id="flow-alice-phone" hidden></span></span></span><span class="flow-key-label flow-key-bob" role="img" aria-label="Bob’s public key" title="Bob’s public key"><span class="flow-key" aria-hidden="true"></span></span></div>
              <strong>Alice</strong><small id="flow-friend">Shows invite</small>
            </div>
          </div>


        </figure>
      </section>
      <section class="slide overview" data-page="2" id="install" aria-labelledby="install-title" hidden>
        <h2 id="install-title" tabindex="-1">Where to download</h2>
        <div class="download-content">
        <div class="method-grid download-gallery"><article id="store-google"><h3>Google Play</h3><figure class="store-preview"><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat listing in Google Play with the Install button" src="/screens/google-play.png"/></span></button></figure><p>Open the listing and tap <strong>Install</strong>. When it finishes, tap <strong>Open</strong>.</p><p class="stores"><a href="https://play.google.com/store/apps/details?id=chat.delta">Open Google Play</a></p></article>
<article id="store-fdroid" hidden><h3>F-Droid</h3><figure class="store-preview"><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat listing inside the F-Droid Android app with its Install button" src="/screens/f-droid-app.png"/></span></button></figure><p>Install the <strong>F-Droid</strong> app from its official site. Open it, let the app list refresh, then tap <strong>Search</strong>, look up <strong>Delta Chat</strong>, and tap <strong>Install</strong> on the listing.</p><p class="stores"><a href="https://f-droid.org/">Get the F-Droid app</a></p></article>
<article id="store-github" hidden><h3>GitHub Releases</h3><figure class="store-preview"><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat Android release on GitHub showing the APK under Assets" src="/screens/github-releases.png"/></span></button></figure><p>Open the latest release. Under <strong>Assets</strong>, tap the file ending in <strong>.apk</strong>, then open the download and follow Android’s installation prompts.</p><p class="stores"><a href="https://github.com/deltachat/deltachat-android/releases/latest">Open GitHub Releases</a></p></article></div>        <div class="store-orbit" role="group" aria-label="Android download stores">
          <button type="button" data-store="0" data-position="front" aria-pressed="true" aria-controls="store-google">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34a853" d="M2 2.5v19L12 12z"/><path fill="#4285f4" d="M2 2.5 16 10l-4 2z"/><path fill="#ea4335" d="m2 21.5 14-7.5-4-2z"/><path fill="#fbbc05" d="m16 10 5 2-5 2-4-2z"/></svg>
            <span>Google Play</span>
          </button>
          <button type="button" data-store="1" data-position="right" aria-pressed="false" aria-controls="store-fdroid">
            <img src="/screens/f-droid-icon.svg" alt=""><span>F-Droid</span>
          </button>
          <button type="button" data-store="2" data-position="left" aria-pressed="false" aria-controls="store-github">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .75a11.25 11.25 0 0 0-3.557 21.924c.562.104.768-.244.768-.542v-2.079c-3.128.68-3.788-1.329-3.788-1.329-.511-1.299-1.248-1.644-1.248-1.644-1.021-.698.077-.684.077-.684 1.13.08 1.725 1.16 1.725 1.16 1.004 1.72 2.634 1.223 3.276.936.101-.727.393-1.223.715-1.505-2.497-.284-5.122-1.249-5.122-5.56 0-1.228.44-2.232 1.16-3.019-.117-.284-.503-1.428.11-2.978 0 0 .945-.302 3.094 1.153a10.79 10.79 0 0 1 5.635 0c2.148-1.455 3.09-1.153 3.09-1.153.615 1.55.229 2.694.113 2.978.72.787 1.157 1.791 1.157 3.019 0 4.322-2.629 5.273-5.134 5.552.404.35.763 1.04.763 2.095v3.058c0 .3.202.65.774.54A11.25 11.25 0 0 0 12 .75Z"/></svg>
            <span>GitHub Releases</span>
          </button>
        </div>
<p class="ios-link">On iPhone, <a href="https://apps.apple.com/app/delta-chat/id1333069216">get Delta Chat from the App Store</a>.</p>
        </div>
      </section>
<section aria-labelledby="profile-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="profile">
<div class="slide-copy">
<h2 id="profile-title" tabindex="-1">Open Delta Chat from the launcher</h2>
<p>After installing, swipe up from your Android home screen to open the app drawer. Look for <strong>Delta Chat</strong> and its speech-bubble icon with a white <strong>δ</strong>. Tap the icon to open it.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen launcher-focus"><img alt="Android app drawer showing the Delta Chat icon and label" src="/screens/launcher.png"/></span></button></figure>
</section>
<section aria-labelledby="new-profile-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="new-profile">
<div class="slide-copy">
<h2 id="new-profile-title" tabindex="-1">Start a new profile</h2>
<p>Open Delta Chat and tap <strong>Create New Profile</strong>. If you want to bring a profile over from another device, choose <strong>I Already Have a Profile</strong>.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat welcome screen with the Create New Profile and I Already Have a Profile buttons" src="/screens/welcome.png"/></span></button></figure>
</section>
<section aria-labelledby="profile-name-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="profile-name">
<div class="slide-copy">
<h2 id="profile-name-title" tabindex="-1">Choose your name</h2>
<p>Enter the name or nickname you want your contacts to see. If you have a server invitation, <a href="#server">choose that server now</a>.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Your Profile screen with a display name and the Agree and Create Profile button" src="/screens/profile.png"/></span></button></figure>
</section>
<section aria-labelledby="profile-photo-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="profile-photo">
<div class="slide-copy">
<h2 id="profile-photo-title" tabindex="-1">Choose a profile photo</h2>
<p>If you’d like a profile photo, tap the <strong>camera icon</strong> next to your name to open the photo menu.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Create New Profile screen with the camera icon beside the name field" src="/screens/profile.png"/></span></button></figure>
</section>
<section aria-labelledby="profile-photo-gallery-title" class="slide with-phone" data-page="3" hidden id="profile-photo-gallery">
<div class="slide-copy">
<h2 id="profile-photo-gallery-title" tabindex="-1">Tap Gallery</h2>
<p>With the photo menu open, tap <strong>Gallery</strong> and select a photo. If Android asks for photo access, allow it and reopen Gallery if needed.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Profile menu showing Camera and Gallery" src="/screens/photo-menu.png"></span></button></figure>
</section>
<section aria-labelledby="photo-crop-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="photo-crop">
<div class="slide-copy">
<h2 id="photo-crop-title" tabindex="-1">Crop and confirm the photo</h2>
<p>Adjust the crop and tap the <strong>check mark</strong> in the top-right corner. The photo appears beside your name.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Crop screen with a check mark in the top-right corner" src="/screens/photo-crop.png"/></span></button><figcaption>Sample Earth photo from NASA</figcaption></figure>
</section>
<section aria-labelledby="finish-setup-title" class="slide with-phone" data-chapter="Create your first profile" data-page="3" hidden="" id="finish-setup">
<div class="slide-copy">
<h2 id="finish-setup-title" tabindex="-1">Finish setup</h2>
<p>Review the privacy information and tap <strong>Agree &amp; Create Profile</strong>. If Android asks about notifications, choose whether to allow them. When setup finishes, your chat list opens.</p>
<p><strong>🎉 Your profile is ready!</strong></p><p><a href="#server">Setting up with a specific server?</a></p></div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat chat list after first-time profile setup" src="/screens/chats.png"/></span></button></figure>
<div class="setup-confetti" aria-hidden="true"></div>
</section>
<section aria-labelledby="server-relays-title" class="slide" data-optional="" data-page="2" hidden id="server-relays">
  <div class="slide-copy">
    <h2 id="server-relays-title" tabindex="-1">How Delta&nbsp;Chat <mark class="server-title-highlight">relays</mark> work</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <p>Delta Chat doesn’t depend on one central server. Messages travel through independent <span class="flow-term" data-term="ChatmailRelay" tabindex="0"><strong>chatmail relays</strong></span>, fast and minimal email servers that anyone can host.</p>
    <p>You and your contacts can pick <strong>different servers</strong>. Relays automatically forward end-to-end encrypted messages between each other without ever being able to read them.</p>
  </div>
  <figure class="relay-diagram" aria-label="Animated map of an open, federated network of chatmail relays. An encrypted message travels from Bob through Relay A to Alice's custom server, Relay B, and then to Alice.">
    <svg class="relay-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {#each relayEdges as [from, to]}
        <path class="relay-mesh-wire" d={`M ${relayNodes[from][0]} ${relayNodes[from][1]} L ${relayNodes[to][0]} ${relayNodes[to][1]}`} />
      {/each}
      {#each relayPersonLinks as [person, host]}
        <path class="relay-person-wire" d={`M ${relayNodes[person][0]} ${relayNodes[person][1]} L ${relayNodes[host][0]} ${relayNodes[host][1]}`} />
      {/each}
      <path class="relay-route" d="M 58 72 L 58 40 L 80 40 L 80 72" />
    </svg>

    {#each relayPulses as [from, to, delay], i (i)}
      <span class="relay-pulse" aria-hidden="true"
        style={`--x1:${relayNodes[from][0]}%;--y1:${relayNodes[from][1]}%;--x2:${relayNodes[to][0]}%;--y2:${relayNodes[to][1]}%;--delay:${delay}s`}></span>
    {/each}

    {#each relayPeople as [x, y], i (i)}
      <span class="relay-person" aria-hidden="true" style={`left:${x}%;top:${y}%;--twinkle:${(i * 0.37) % 3}s`}></span>
    {/each}

    {#each relayPeers as [key, label], i (key)}
      <div class="relay-peer" aria-hidden="true" title={label}
        style={`left:${relayNodes[key][0]}%;top:${relayNodes[key][1]}%;--blink:${(i * 0.7) % 4}s`}>
        {#if i % 3 === 1}
          <img class="relay-peer-madmail" src="/servers/madmail.png" alt="">
        {:else}
          <img class="relay-peer-chatmail" src="/servers/chatmail.svg" alt="">
        {/if}
      </div>
    {/each}

    <span class="relay-packet" aria-hidden="true">
      <span class="relay-lock">🔒</span>
      <span>Encrypted</span>
    </span>

    <div class="relay-box relay-box-a">
      <span class="relay-badge">Default relay</span>
      <strong><img class="relay-icon-chatmail" src="/servers/chatmail.svg" alt="">Relay A</strong>
      <small>nine.testrun.org</small>
    </div>

    <div class="relay-box relay-box-b">
      <span class="relay-badge relay-badge-custom">Custom server</span>
      <strong><img class="relay-icon-madmail" src="/servers/madmail.png" alt="">Relay B</strong>
      <small>madmail.example</small>
    </div>

    <div class="relay-user relay-user-bob">
      <img src="/screens/person-sending-message.svg" alt="">
      <strong>Bob</strong>
      <small>Uses Relay A</small>
    </div>

    <div class="relay-user relay-user-alice">
      <img src="/screens/person-reading-message.svg" alt="">
      <strong>Alice</strong>
      <small>Uses Relay B</small>
    </div>

    <figcaption>Relays form an open federated network. They only forward ciphertext, so you can switch or self-host anytime.</figcaption>
  </figure>
</section>
<section aria-labelledby="server-title" class="slide with-phone" data-optional="" data-page="3" hidden id="server">
  <div class="slide-copy">
    <h2 id="server-title" tabindex="-1">Start a profile on a <mark class="server-title-highlight">custom server</mark></h2>
    <p>Open Delta Chat and tap <strong>Create New Profile</strong>. If your community gave you a setup link or QR code, have it handy.</p>
  </div>
  <figure><button class="phone" type="button"><span class="phone-screen"><img alt="Delta Chat welcome screen with Create New Profile" src="/screens/welcome.png"></span></button></figure>
</section>
<section aria-labelledby="server-picker-title" class="slide with-phone" data-optional="" data-page="3" hidden id="server-picker">
  <div class="slide-copy">
    <h2 id="server-picker-title" tabindex="-1">Tap Use Other Server</h2>
    <p>On the <strong>Create New Profile</strong> screen, tap <strong>Use Other Server</strong> to open the server options.</p>
  </div>
  <figure><button class="phone" type="button"><span class="phone-screen"><img alt="Create New Profile screen with Use Other Server below Agree and Create Profile" src="/screens/profile.png"></span></button></figure>
</section>
<section aria-labelledby="server-invitation-title" class="slide with-phone" data-chapter="Choose a server" data-optional="" data-page="3" hidden="" id="server-invitation">
<div class="slide-copy">
<h2 id="server-invitation-title" tabindex="-1">Use a specific chatmail server</h2>
<p>Got a server invitation from your group? Use it while creating your profile.</p>
<ol>
<li>Tap <strong>Scan Invitation Code</strong> and scan the server’s QR code, or open the setup link in Delta Chat.</li>
<li>Enter your name and finish creating your profile.</li>
</ol>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Use Other Server menu showing List Chatmail Servers and Scan Invitation Code" src="/screens/other-server.png"/></span></button></figure>
</section>
<section aria-labelledby="server-public-title" class="slide with-phone" data-chapter="Choose a server" data-optional="" data-page="3" hidden="" id="server-public">
<div class="slide-copy">
<h2 id="server-public-title" tabindex="-1">No invitation? Pick a public relay</h2>
<p>Tap <strong>List Chatmail Servers</strong> and follow the setup steps for the server you like.</p>
<p>Already have a profile? Add a relay in <strong>Settings → Advanced → Relays</strong> and scan its QR code.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Use Other Server menu showing List Chatmail Servers and Scan Invitation Code" src="/screens/other-server.png"/></span></button></figure>
</section>
<section aria-labelledby="madmail-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail">
<div class="slide-copy">
<h2 id="madmail-title" tabindex="-1">Three ways to join Madmail</h2>
<p>Open your Madmail page, tap <strong>Create New Account</strong>, then either:</p>
<ul>
<li><strong>Tap Open DeltaChat</strong>. Delta Chat creates a random account.</li>
<li><strong>Scan the QR code</strong> or <strong>copy the link</strong>. Both hold a ready-made random account.</li>
</ul>

</div>
<figure class="store-preview"><button class="phone" type="button"><span class="phone-screen"><img alt="Local Madmail page with Create New Account, a sample setup QR code, Open DeltaChat, and Copy Link" src="/screens/madmail-setup.png"/></span></button></figure>
</section>
<section aria-labelledby="madmail-safe-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-safe">
<div class="slide-copy">
<h2 id="madmail-safe-title" tabindex="-1">Random accounts are safe</h2>
<p>The QR code and link hold a ready-made account with a random name and password.</p>
<p>It’s fine if others see them. Only your phone has the keys to read your messages.</p>
</div>
<figure class="store-preview"><button class="phone" type="button"><span class="phone-screen"><img alt="Local Madmail page with Create New Account, a sample setup QR code, Open DeltaChat, and Copy Link" src="/screens/madmail-setup.png"/></span></button></figure>
</section>
<section aria-labelledby="madmail-button-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-button">
<div class="slide-copy">
<h2 id="madmail-button-title" tabindex="-1">Use the Open DeltaChat button</h2>
<p>On your phone, open the Madmail page and tap <strong>Open DeltaChat</strong>. If the browser asks to open the app, confirm.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Create New Profile screen showing the local Madmail address on the Using line below the name" src="/screens/madmail-open.png"/></span></button><figcaption>Local Madmail selected in Delta Chat</figcaption></figure>
</section>
<section aria-labelledby="madmail-check-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-check">
<div class="slide-copy">
<h2 id="madmail-check-title" tabindex="-1">Check the server</h2>
<p>Below your name, look for <strong>Using …</strong>. The part after <strong>@</strong> is your server, here <strong>192.168.240.1</strong>.</p><p>If it matches, tap <strong>Agree &amp; Create Profile</strong>.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Create New Profile screen showing the local Madmail address on the Using line below the name" src="/screens/madmail-open.png"/></span></button><figcaption>Local Madmail selected in Delta Chat</figcaption></figure>
</section>
<section aria-labelledby="madmail-random-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-random">
<div class="slide-copy">
<h2 id="madmail-random-title" tabindex="-1">The random name is normal</h2>
<p>The part before <strong>@</strong>, like <strong>te4j95kwqrdo</strong>, is a random name made for you.</p><p>You never need to remember it. Your contacts see the name you chose.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Create New Profile screen showing the local Madmail address on the Using line below the name" src="/screens/madmail-open.png"/></span></button><figcaption>Local Madmail selected in Delta Chat</figcaption></figure>
</section>
<section aria-labelledby="madmail-scan-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-scan">
<div class="slide-copy">
<h2 id="madmail-scan-title" tabindex="-1">Scan the setup QR code</h2>
<p>Display the Madmail setup QR code on another screen. In Delta Chat, tap <strong>Create New Profile → Use Other Server → Scan Invitation Code</strong>. Allow camera access if asked, then point the phone at the code. Once the server appears on your profile screen, tap <strong>Agree &amp; Create Profile</strong>.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Illustration of scanning the Madmail setup QR code on another screen" src="/screens/madmail-scan.png"/></span></button><figcaption>Illustrated example</figcaption></figure>
</section>
<section aria-labelledby="madmail-link-title" class="slide with-phone" data-chapter="Connect to Madmail" data-optional="" data-page="3" hidden="" id="madmail-link">
<div class="slide-copy">
<h2 id="madmail-link-title" tabindex="-1">Copy and paste the setup link</h2>
<p>On the Madmail page, tap <strong>Copy Link</strong>. In Delta Chat, choose <strong>Create New Profile → Use Other Server → Scan Invitation Code</strong>, open the three-dot menu, and tap <strong>Paste from Clipboard</strong>. Check the server, then tap <strong>Agree &amp; Create Profile</strong>.</p><p>This also works when the browser does not hand the setup link directly to Delta Chat.</p>
</div>
<figure><button class="phone" type="button"><span class="phone-screen"><img alt="Illustration of the Paste from Clipboard option on the invitation scanner" src="/screens/madmail-paste.png"/></span></button><figcaption>Illustrated example</figcaption></figure>
</section>
      <section class="slide with-phone" data-page="6" id="server-complete" aria-labelledby="server-complete-title" hidden>
        <div class="slide-copy">
          <h2 id="server-complete-title" tabindex="-1">Custom server setup complete</h2>
          <p>Once the chat list opens, your profile is ready to use on the server you selected.</p>
        </div>
        <img class="university-illustration" src="/screens/koboyo-university.svg" alt="" width="281" height="281">
      </section>
      <section class="slide overview" data-page="4" id="friends" aria-labelledby="friends-title" hidden>
        <h2 id="friends-title" tabindex="-1">Talk with another person</h2>
        <div class="contact-demo">
          <div class="contact-copy">
            <h3>How do you connect to Alice?</h3>
            <div class="contact-controls contact-methods" role="group" aria-label="Choose a contact method">
              <button type="button" data-contact-method="qr" aria-pressed="true">Scan</button>
              <button type="button" data-contact-method="link" aria-pressed="false">Invite link</button>
            </div>
            <ol class="contact-steps" aria-label="Walkthrough steps"></ol>
            <p id="contact-step-text" aria-live="polite">In Delta Chat, tap the QR code icon at the top of the chat list to open New Contact.</p>
          </div>
          <div class="contact-phones">
            <figure class="contact-alice"><button class="phone" type="button"><span class="phone-screen"><img src="/screens/chats.png" alt="Delta Chat chat list"><span class="tap-guide contact-tap" aria-hidden="true" hidden><span class="tap-hand">👆</span></span></span></button><figcaption>Alice</figcaption></figure>
            <figure class="contact-bob"><button class="phone" type="button"><span class="phone-screen"><img src="/screens/chats.png" alt="Delta Chat chat list"><span class="contact-viewfinder" aria-hidden="true" hidden></span><span class="tap-guide contact-tap" aria-hidden="true" hidden><span class="tap-hand">👆</span></span></span></button><figcaption>Bob</figcaption></figure>
          </div>
        </div>
      </section>
      <section class="slide with-phone" data-page="5" id="more-lessons" aria-labelledby="more-lessons-title" hidden>
        <div class="slide-copy">
          <h2 id="more-lessons-title" tabindex="-1">Keep learning</h2>
        </div>
        <img class="university-illustration" src="/screens/koboyo-university.svg" alt="" width="281" height="281">
      </section>
    </main>
    <p class="flow-status" role="status" hidden>
      <span class="flow-status-live"></span>
      <span class="flow-status-reserve" aria-hidden="true"></span>
      <span class="flow-status-text" aria-hidden="true"></span>
    </p>
    <aside class="term-popover" role="tooltip" hidden>
      <strong class="term-popover-title"></strong>
      <small class="term-popover-subtitle"></small>
      <p class="term-popover-body"></p>
    </aside>
    <nav class="controls" aria-label="Slide controls">
      <a class="university-return-link university-return-start" href={routeUrl('/university')} aria-label="Back to Delta Chat University" hidden>University</a>
      <button type="button" id="previous" aria-label="Previous slide"><svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/>
</svg><span>Previous</span></button>
          <div class="flow-actions" role="group" aria-label="Message animation controls" hidden>
            <button type="button" id="flow-back" aria-label="Previous animation step" title="Previous animation step" disabled></button>
            <button type="button" id="flow-toggle" aria-label="Pause" title="Pause"><svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5"/>
</svg></button>
            <button type="button" id="flow-replay" aria-label="Replay" title="Replay"><svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">
  <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>
</svg></button>
            <button type="button" id="flow-forward" aria-label="Next animation step" title="Next animation step"></button>
          </div>
      <div class="subslides" role="group" aria-label="Account steps" hidden></div>
      <a class="university-return-link" href={routeUrl('/university')} aria-label="Browse all lessons in Delta Chat University" hidden>University</a>
      <button type="button" id="next" aria-label="Next slide"><span>Next</span><svg focusable="false" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">
  <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/>
</svg></button>
    </nav>
  </div>
<dialog aria-label="Enlarged screenshot">
<form method="dialog">
<button id="detail-zoom" type="button">Zoom in</button>
<button>Close zoom</button>
</form>
<div class="zoom-viewport"><div class="zoom-image"><img alt=""/></div></div>
</dialog>
</div>
