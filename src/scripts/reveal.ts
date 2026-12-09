/*
  Scroll reveal for [data-reveal] elements (styles in global.css).
  Each element is revealed once, as soon as any part of it is on screen. Items marked
  [data-reveal='stagger'] that appear in the same moment (a row of book cards, the
  books shown by "Carregar mais") come in one after another.
*/
const STAGGER_MS = 60;
const MAX_STAGGER_STEPS = 8;

const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion || !('IntersectionObserver' in window)) {
  for (const element of elements) element.classList.add('is-revealed');
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      let step = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        if (element.dataset.reveal === 'stagger') {
          element.style.setProperty(
            '--reveal-delay',
            `${Math.min(step, MAX_STAGGER_STEPS) * STAGGER_MS}ms`,
          );
          step += 1;
        }
        element.classList.add('is-revealed');
        observer.unobserve(element);
      }
    },
    // No bottom margin: items at the very end of the page (the footer) must still reach it.
    { threshold: 0 },
  );

  for (const element of elements) observer.observe(element);
}
