// @ts-nocheck
export const motionScale = 1;

export function animateSlide(element, direction, entering) {
  const offset = (entering ? direction : -direction) * 24;
  const resting = { opacity: 1, transform: 'translateX(0)' };
  const away = { opacity: 0, transform: `translateX(${offset}px)` };
  return element.animate(entering ? [away, resting] : [resting, away], {
    duration: (entering ? 300 : 180) * motionScale,
    easing: entering ? 'cubic-bezier(.2,.7,.25,1)' : 'ease-in',
    fill: entering ? 'none' : 'forwards'
  });
}
