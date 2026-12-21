import { useEffect, useRef, useState } from 'react';

// One passive scroll + resize listener for the whole app, throttled to one
// call per animation frame. Subscribers receive { y, height } and must write
// to the DOM directly (refs, CSS variables), never React state per frame.
const subscribers = new Set();
let frame = 0;
let listening = false;

const snapshot = () => ({ y: window.scrollY, height: window.innerHeight });

function flush() {
  frame = 0;
  const state = snapshot();
  subscribers.forEach((callback) => callback(state));
}

function schedule() {
  if (!frame) frame = window.requestAnimationFrame(flush);
}

/** Subscribes to the shared scroll loop; calls `callback` once immediately. Returns an unsubscribe. */
export function subscribeToScroll(callback) {
  subscribers.add(callback);
  if (!listening) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    listening = true;
  }
  callback(snapshot());
  return () => {
    subscribers.delete(callback);
    if (!subscribers.size && listening) {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
      frame = 0;
      listening = false;
    }
  };
}

/** Runs `callback({ y, height })` on every scroll frame (latest callback, no resubscribe). */
export function useScrollFrame(callback, enabled = true) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled) return undefined;
    return subscribeToScroll((state) => callbackRef.current(state));
  }, [enabled]);
}

/** True once the page has scrolled past `threshold` px. Re-renders only when that flips. */
export function useScrolled(threshold = 20) {
  const [scrolled, setScrolled] = useState(false);
  const current = useRef(false);
  useScrollFrame(({ y }) => {
    const next = y > threshold;
    if (next !== current.current) {
      current.current = next;
      setScrolled(next);
    }
  });
  return scrolled;
}
