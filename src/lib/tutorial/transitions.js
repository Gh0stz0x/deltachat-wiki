// @ts-nocheck
import { tick } from 'svelte';
import { motionScale } from './motion.js';
import { readRoute } from './routes.js';
import { courses } from './university-lessons.js';

function courseAt(path) {
  const lesson = path.slice('/university/'.length);
  if (!path.startsWith('/university/')) return undefined;
  if (lesson === 'more-lessons') return courses[0];
  return courses.find(course => course.lessons.some(([id]) => id === lesson));
}

function sharedStage(path) {
  return path === '/start' ? 0 : Number(/^\/start\/step([1-4])$/.exec(path)?.[1]);
}

function startTransition(update, types) {
  try {
    return document.startViewTransition({ update, types });
  } catch {
    const transition = document.startViewTransition(update);
    for (const type of types) transition.types?.add(type);
    return transition;
  }
}

export function initTutorialEntrance() {
  const root = document.documentElement;
  root.style.setProperty('--motion-scale', String(motionScale));

  const openingPath = readRoute();
  if (openingPath === '/university') {
    root.classList.add('university-entrance');
  }

  return () => {
    root.classList.remove('university-entrance', 'course-opening', 'course-waiting');
    root.style.removeProperty('--motion-scale');
  };
}

export function handleTutorialNavigate(navigation) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const fromUrl = navigation.from?.url;
  const toUrl = navigation.to?.url;
  if (!fromUrl || !toUrl) return;

  const fromPath = readRoute(fromUrl);
  const toPath = readRoute(toUrl);
  if (fromPath === toPath) return;

  const root = document.documentElement;

  // Shared walkthrough step slide transitions (/start <-> /start/step1..4)
  const fromStage = sharedStage(fromPath);
  const toStage = sharedStage(toPath);
  if (Number.isFinite(fromStage) && Number.isFinite(toStage)) {
    const type = toStage < fromStage ? 'shared-back' : 'shared-forward';
    return new Promise((resolve) => {
      startTransition(async () => {
        resolve();
        await navigation.complete;
        await tick();
      }, [type]);
    });
  }

  // University <-> Course card expansion/return transitions
  const enteringCourse = fromPath === '/university' && courseAt(toPath);
  const returningFromCourse = toPath === '/university' && courseAt(fromPath);
  const course = enteringCourse || returningFromCourse;
  if (!course) return;

  const oldEl = document.querySelector(
    enteringCourse
      ? `.university-course[data-theme="${course.theme}"]`
      : '.tutorial-root .deck'
  );
  if (!oldEl) return;

  return new Promise((resolve) => {
    root.classList.remove('university-entrance', 'course-opening', 'course-waiting');
    oldEl.style.viewTransitionName = 'university-course';

    let newEl = null;
    const transition = startTransition(async () => {
      if (enteringCourse) {
        root.classList.add('course-opening', 'course-waiting');
      }
      resolve();
      await navigation.complete;
      await tick();

      oldEl.style.removeProperty('view-transition-name');
      newEl = document.querySelector(
        enteringCourse
          ? '.tutorial-root .deck'
          : `.university-course[data-theme="${course.theme}"]`
      );
      if (newEl) {
        newEl.style.viewTransitionName = 'university-course';
      }
    }, [enteringCourse ? 'course-enter' : 'course-return']);

    const cleanup = () => {
      oldEl.style.removeProperty('view-transition-name');
      newEl?.style.removeProperty('view-transition-name');
      root.classList.remove('course-waiting');
    };
    transition.finished.then(cleanup, cleanup);
  });
}
