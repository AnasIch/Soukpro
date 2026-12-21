import { cn } from 'utils/cn';

/** Three bouncing dots: "someone is typing". Static with reduced motion. */
export function TypingDots({ className }) {
  return (
    <span className={cn('typing-dots', className)} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/**
 * One message of a simulated chat (see useTypewriterSequence). An invisible
 * copy of the full `text` reserves its final size, and the typed part is
 * drawn over it, so the bubble never grows while typing. Screen readers get
 * the full text once.
 */
export function TypedText({ text, shown, status, className }) {
  return (
    <span className={cn('grid', className)}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {text}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {status === 'dots' ? <TypingDots /> : shown}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
