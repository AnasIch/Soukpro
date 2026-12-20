import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, revealEndsAfter } from 'utils/motion';

// One IntersectionObserver for every revealed element on the page.
const OBSERVER_OPTIONS = { threshold: 0.08, rootMargin: '0px 0px -6% 0px' };
const callbacks = new Map();
let observer = null;

function reveal(element) {
  const callback = callbacks.get(element);
  if (!callback) return;
  callbacks.delete(element);
  observer?.unobserve(element);
  callback();
}

function getObserver() {
  if (!observer && typeof window !== 'undefined' && 'IntersectionObserver' in window) {
    observer = new window.IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && reveal(entry.target));
    }, OBSERVER_OPTIONS);
  }
  return observer;
}

const isOnScreen = (element) => {
  const rect = element.getBoundingClientRect();
  return (rect.width > 0 || rect.height > 0) && rect.bottom > 0 && rect.top < window.innerHeight;
};

/** Safety sweep: reveals anything already on screen that the observer has not reported yet. */
export function revealVisibleElements() {
  callbacks.forEach((_, element) => isOnScreen(element) && reveal(element));
}

if (typeof window !== 'undefined') {
  const sweepSoon = () => window.requestAnimationFrame(revealVisibleElements);
  if (document.readyState === 'complete') sweepSoon();
  else window.addEventListener('load', sweepSoon, { once: true });
}

/**
 * Calls `onReveal` once, when `element` first enters the viewport (at once
 * with reduced motion or without IntersectionObserver). Returns a cleanup.
 */
export function observeReveal(element, onReveal) {
  const io = getObserver();
  if (!io || prefersReducedMotion()) {
    onReveal();
    return () => {};
  }
  callbacks.set(element, onReveal);
  io.observe(element);
  // Content mounted inside the viewport after load (route changes) is swept too.
  const frame = window.requestAnimationFrame(() => callbacks.has(element) && isOnScreen(element) && reveal(element));
  return () => {
    window.cancelAnimationFrame(frame);
    callbacks.delete(element);
    io.unobserve(element);
  };
}

/**
 * Scroll reveal for one element: attach the returned `ref`. When the element
 * enters the viewport it gets `.is-revealed` (CSS in styles/motion.css runs
 * the transition), then `.reveal-done` after `endsAfter` ms. `revealed` is
 * true from then on, for count-ups and other JS-driven effects.
 *
 * `endsAfter`: how long the CSS transition lasts, delays included
 * (default: one reveal, no delay).
 */
export function useReveal({ endsAfter = revealEndsAfter() } = {}) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(() => prefersReducedMotion());
  const endsAfterRef = useRef(endsAfter);
  endsAfterRef.current = endsAfter;

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (prefersReducedMotion()) {
      element.classList.add('is-revealed', 'reveal-done');
      return undefined;
    }
    let timer;
    const stop = observeReveal(element, () => {
      element.classList.add('is-revealed');
      setRevealed(true);
      timer = window.setTimeout(() => element.classList.add('reveal-done'), endsAfterRef.current);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, []);

  return [ref, revealed];
}
