import { useEffect, useState } from 'react';
import { prefersReducedMotion } from 'utils/motion';

/**
 * Plays a simulated chat. `script`: [{ id, from: 'user' | 'assistant', text }]
 * (keep it stable: import it from src/data/). User messages appear at once;
 * each assistant reply first shows a typing indicator for `dotsMs`, then
 * types `stepChars` characters every `stepMs`.
 *
 * Returns { messages, finished }: each message gets
 *   status: 'pending' | 'dots' | 'typing' | 'done'
 *   shown:  the text typed so far.
 * Render every message from the start, invisible while pending, with an
 * invisible full-text ghost under the typed text (<TypedText>), so the
 * container never changes height. Two hook instances with the same
 * `startDelay` run as independent simultaneous sequences.
 * Reduced motion: everything shown at once.
 */
export function useTypewriterSequence(
  script,
  { start = true, startDelay = 1500, dotsMs = 650, stepChars = 2, stepMs = 14, gapMs = 550 } = {}
) {
  const finishedState = { index: script.length, status: 'done', chars: 0 };
  const [position, setPosition] = useState(() =>
    prefersReducedMotion() ? finishedState : { index: -1, status: 'pending', chars: 0 }
  );

  useEffect(() => {
    if (!start || prefersReducedMotion()) return undefined;
    let timer;
    const later = (fn, ms) => {
      timer = window.setTimeout(fn, ms);
    };

    const play = (index) => {
      if (index >= script.length) {
        setPosition({ index: script.length, status: 'done', chars: 0 });
        return;
      }
      const { from, text } = script[index];
      if (from !== 'assistant') {
        setPosition({ index, status: 'done', chars: text.length });
        later(() => play(index + 1), gapMs);
        return;
      }
      setPosition({ index, status: 'dots', chars: 0 });
      let chars = 0;
      const type = () => {
        chars = Math.min(text.length, chars + stepChars);
        const done = chars >= text.length;
        setPosition({ index, status: done ? 'done' : 'typing', chars });
        later(done ? () => play(index + 1) : type, done ? gapMs : stepMs);
      };
      later(type, dotsMs);
    };

    later(() => play(0), startDelay);
    return () => window.clearTimeout(timer);
  }, [start, script, startDelay, dotsMs, stepChars, stepMs, gapMs]);

  const messages = script.map((message, i) => {
    if (i < position.index) return { ...message, status: 'done', shown: message.text };
    if (i > position.index) return { ...message, status: 'pending', shown: '' };
    return { ...message, status: position.status, shown: message.text.slice(0, position.chars) };
  });

  return { messages, finished: position.index >= script.length };
}
