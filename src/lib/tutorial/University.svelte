<script>
  // @ts-nocheck
  import { goto } from '$app/navigation';
  import { routeUrl } from './routes.js';
  import { motionScale } from './motion.js';
  import { courses, lessonUrl } from './university-lessons.js';
  import { getCompletedCourses } from './progress.js';

  let { missing = false } = $props();
  let completed = $state(getCompletedCourses());

  async function openCourse(event) {
    if ('startViewTransition' in document ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    const card = event.currentTarget;
    if (card.getAnimations().some(animation => animation.id === 'course-expansion')) return;

    const { x, y, width, height } = card.getBoundingClientRect();
    const expansion = `translate(${-x}px, ${-y}px) scale(${innerWidth / width}, ${innerHeight / height})`;
    const backdrop = document.createElement('div');
    backdrop.className = 'course-expansion-backdrop';
    document.body.append(backdrop);
    card.style.zIndex = '11';
    const options = { duration: 650 * motionScale, fill: 'forwards' };
    backdrop.animate([{ opacity: 0 }, { opacity: 1 }], options);
    const fadeOptions = { ...options, duration: options.duration * .2 };
    const darkening = card.animate(
      [{ boxShadow: 'inset 0 0 0 100vmax transparent' }, { boxShadow: 'inset 0 0 0 100vmax #000' }],
      fadeOptions
    );
    const contentFades = Array.from(card.children, child =>
      child.animate([{ opacity: 1 }, { opacity: 0 }], fadeOptions)
    );
    const animation = card.animate([
      { transform: 'none' },
      { transform: expansion, borderRadius: 0 }
    ], { ...options, id: 'course-expansion', easing: 'ease-in-out' });
    await animation.finished;
    backdrop.remove();
    animation.cancel();
    darkening.cancel();
    for (const fade of contentFades) fade.cancel();
    card.style.removeProperty('z-index');
    await goto(card.getAttribute('href'));
  }

</script>

<svelte:head><title>Delta Chat University</title></svelte:head>

<div class="demo-page university-page">
  <main class="demo-shell university">
    <h1>Delta Chat University</h1>
    {#if missing}<p class="demo-error" role="alert">That lesson isn’t available. Choose one below.</p>{/if}
    <div class="university-courses">
      {#each courses as course (course.title)}
        {#if course.locked}
          <div class="university-course is-locked" data-theme={course.theme} aria-disabled="true">
            <div class="course-icon"><img src={'/screens/' + course.icon} alt=""></div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <span class="course-locked">🔒 Soon to come</span>
          </div>
        {:else}
        <a class="university-course" data-theme={course.theme} data-completed={completed.has(course.theme) ? 'true' : undefined} aria-label={'Start ' + course.title}
          href={routeUrl(lessonUrl(course.lessons[0][0]))} onclick={openCourse}>
          <div class="course-icon"><img src={'/screens/' + course.icon} alt=""></div>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          {#if completed.has(course.theme)}
            <img class="course-completed" src="/screens/course-completed.png" alt="Completed" title="Completed">
          {/if}
        </a>
        {/if}
      {/each}
      <div class="university-course university-course-soon">
        <span class="soon-plus" aria-hidden="true">+</span>
        <h2>More soon</h2>
        <p>New courses and interactive lessons are on the way.</p>
      </div>
    </div>
  </main>
  <footer class="university-wiki-footer">
    <a href="/"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>Back to deltachat.wiki</a>
  </footer>
</div>
