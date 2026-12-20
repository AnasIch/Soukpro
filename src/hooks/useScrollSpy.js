import { useEffect, useState } from 'react';

/**
 * Which of the elements with these `ids` is currently in view (the one
 * crossing a band 35–45% down the viewport). Uses IntersectionObserver, so
 * state changes only when the active section changes, not on every scroll.
 */
export function useScrollSpy(ids, { rootMargin = '-35% 0px -55% 0px' } = {}) {
  const [active, setActive] = useState(ids[0] ?? null);
  const key = ids.join('|');

  useEffect(() => {
    if (!key || !('IntersectionObserver' in window)) return undefined;
    const elements = key.split('|').map((id) => document.getElementById(id)).filter(Boolean);
    const visible = new Set();
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target.id) : visible.delete(entry.target.id)));
        const first = elements.find((element) => visible.has(element.id));
        if (first) setActive(first.id);
      },
      { rootMargin }
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [key, rootMargin]);

  return active;
}
