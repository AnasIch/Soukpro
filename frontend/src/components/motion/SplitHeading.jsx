import { Children, cloneElement, isValidElement } from 'react';
import { useReveal } from 'hooks/useReveal';
import { cn } from 'utils/cn';
import { SPLIT, revealDelayStyle } from 'utils/motion';

/**
 * Splits `children` into words; each word rises from a mask (translateY 110%,
 * rotate 4deg → 0) with a 70ms stagger when the heading enters the viewport.
 * Nested elements (spans, <em>…) and <br> are kept. A nested element's
 * classes move onto each of its words, so a gradient (`text-gradient`) is
 * painted per word, never on a wrapper that the masks would break.
 * Screen readers get the plain heading text once.
 *
 *   <SplitHeading as="h1" className="text-display">
 *     Trouvez vos <span className="text-gradient">fournisseurs</span>
 *   </SplitHeading>
 */
export function SplitHeading({ as: Tag = 'h2', base = 0, className, style, children, ...props }) {
  let count = 0;

  const split = (nodes, wordClass) =>
    Children.map(nodes, (child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child)
          .split(/(\s+)/)
          .map((part) => {
            if (!part) return null;
            if (/^\s+$/.test(part)) return ' ';
            const index = count;
            count += 1;
            return (
              <span key={index} className="split-mask">
                <span className={cn('split-word', wordClass)} style={{ '--w': index }}>
                  {part}
                </span>
              </span>
            );
          });
      }
      if (!isValidElement(child) || child.type === 'br') return child;
      return cloneElement(child, { className: undefined }, split(child.props.children, cn(wordClass, child.props.className)));
    });

  const words = split(children);
  const [ref] = useReveal({ endsAfter: SPLIT.duration + Math.max(0, count - 1) * SPLIT.step + base + 50 });

  return (
    <Tag ref={ref} className={cn('split-heading', className)} style={{ ...revealDelayStyle(0, base), ...style }} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">{words}</span>
    </Tag>
  );
}
