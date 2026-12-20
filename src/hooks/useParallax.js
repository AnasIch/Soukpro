import { useEffect, useRef } from 'react';
import { useMediaQuery } from './useMediaQuery';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { useScrollFrame } from './useScrollFrame';

/**
 * Scroll parallax on the shared scroll loop: attach the returned ref to the
 * moving element (an image inside an overflow-hidden frame, sized a little
 * larger than the frame). Position is measured on the element's parent, so
 * the transform never feeds back into the measurement.
 *
 * `speed`: px moved per px the frame travels past the viewport centre
 * (0.12 = subtle). `max`: clamp in px. `cssVar`: write `--parallax` (px) on
 * the element instead of its transform, to combine with other transforms in
 * CSS. Off with reduced motion and below `minWidth` (default md).
 */
export function useParallax({ speed = 0.12, max = 60, cssVar = false, minWidth = 768 } = {}) {
  const ref = useRef(null);
  const reduceMotion = usePrefersReducedMotion();
  const wideEnough = useMediaQuery(`(min-width: ${minWidth}px)`);
  const enabled = !reduceMotion && wideEnough;
  const last = useRef(null);

  useScrollFrame(({ height }) => {
    const element = ref.current;
    const frame = element?.parentElement;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.bottom < -height || rect.top > height * 2) return; // far off screen
    const fromCentre = rect.top + rect.height / 2 - height / 2;
    const offset = Math.round(Math.max(-max, Math.min(max, -fromCentre * speed)) * 10) / 10;
    if (offset === last.current) return;
    last.current = offset;
    if (cssVar) element.style.setProperty('--parallax', `${offset}px`);
    else element.style.transform = `translate3d(0, ${offset}px, 0)`;
  }, enabled);

  // Reset when parallax turns off (reduced motion switched on, window narrowed).
  useEffect(() => {
    if (enabled || !ref.current) return;
    last.current = null;
    ref.current.style.removeProperty('--parallax');
    ref.current.style.removeProperty('transform');
  }, [enabled]);

  return ref;
}
