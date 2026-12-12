import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from 'utils/cn';
import { duration, ease } from 'utils/motion';
import { useClickOutside } from 'hooks/useClickOutside';
import { Button } from './Button';
import { ChevronDownIcon } from './icons';

/**
 * Action menu (WAI-ARIA menu button pattern).
 *
 * items: [{ label, onSelect, icon?, danger?, disabled? } | { separator: true }]
 * Keyboard: Enter/Space/↓ open on the first item, ↑ on the last; ↑ ↓ Home End
 * move; Enter selects; Escape closes and returns focus to the trigger.
 * `trigger` (optional) renders a custom trigger: trigger({ ref, open, ...props }).
 */
export function Dropdown({ label, items, align = 'start', trigger, className }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const menuId = `${baseId}-menu`;

  const enabled = items
    .map((item, index) => (item.separator || item.disabled ? -1 : index))
    .filter((index) => index >= 0);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const closeWithoutFocus = useCallback(() => close(false), [close]);
  useClickOutside(rootRef, closeWithoutFocus, open);

  useEffect(() => {
    if (open && activeIndex >= 0) itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  const openAt = (position) => {
    setOpen(true);
    setActiveIndex((position === 'last' ? enabled[enabled.length - 1] : enabled[0]) ?? -1);
  };

  const move = (delta) => {
    if (enabled.length === 0) return;
    const current = enabled.indexOf(activeIndex);
    setActiveIndex(enabled[(current + delta + enabled.length) % enabled.length]);
  };

  const onTriggerKeyDown = (event) => {
    if (['ArrowDown', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      openAt('first');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt('last');
    }
  };

  const onMenuKeyDown = (event) => {
    const actions = {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Home: () => setActiveIndex(enabled[0]),
      End: () => setActiveIndex(enabled[enabled.length - 1]),
      Escape: () => {
        event.stopPropagation(); // don't also close a parent Modal
        close();
      },
    };
    if (event.key === 'Tab') {
      close(false);
    } else if (actions[event.key]) {
      event.preventDefault();
      actions[event.key]();
    }
  };

  const triggerProps = {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => (open ? close() : openAt('first')),
    onKeyDown: onTriggerKeyDown,
  };

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      {trigger ? (
        trigger({ ...triggerProps, ref: triggerRef, open })
      ) : (
        <Button
          ref={triggerRef}
          variant="outline"
          rightIcon={
            <ChevronDownIcon
              className={cn('h-4 w-4 transition-transform duration-fast', open && 'rotate-180')}
            />
          }
          {...triggerProps}
        >
          {label}
        </Button>
      )}

      <AnimatePresence>
        {open && (
          <motion.ul
            id={menuId}
            role="menu"
            aria-labelledby={triggerId}
            onKeyDown={onMenuKeyDown}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: duration.base, ease: ease.standard }}
            className={cn(
              'absolute z-dropdown mt-2 min-w-[12rem] rounded-card border border-line bg-surface-raised p-1 shadow-overlay',
              align === 'end' ? 'end-0 origin-top-right' : 'start-0 origin-top-left'
            )}
          >
            {items.map((item, index) =>
              item.separator ? (
                <li key={`separator-${index}`} role="separator" className="my-1 h-px bg-line" />
              ) : (
                <li key={item.id ?? item.label} role="none">
                  <button
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    disabled={item.disabled}
                    onMouseEnter={() => !item.disabled && setActiveIndex(index)}
                    onClick={() => {
                      item.onSelect?.();
                      close();
                    }}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-[0.375rem] px-3 py-2 text-start text-small font-medium outline-none',
                      'transition-colors duration-fast disabled:cursor-not-allowed disabled:opacity-50',
                      item.danger
                        ? 'text-danger-700 focus:bg-danger-50'
                        : 'text-content focus:bg-surface-muted'
                    )}
                  >
                    {item.icon && <span className="shrink-0 text-current opacity-70">{item.icon}</span>}
                    {item.label}
                  </button>
                </li>
              )
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
