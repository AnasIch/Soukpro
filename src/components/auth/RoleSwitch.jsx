import { motion } from 'framer-motion';
import { roleOptions } from 'data/auth';
import { cn } from 'utils/cn';
import { authMotion } from 'utils/motion';
import { authIcons } from './authIcons';

/** Segmented control to switch between merchant and supplier forms. */
export function RoleSwitch({ value, onChange }) {
  const move = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const other = roleOptions.find((option) => option.id !== value);
    onChange(other.id);
  };
  return (
    <div role="radiogroup" aria-label="Type de compte" onKeyDown={move} className="grid grid-cols-2 rounded-control bg-surface-muted p-1">
      {roleOptions.map((option) => {
        const active = option.id === value;
        const Icon = authIcons[option.icon];
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={cn(
              'focus-ring relative flex h-10 items-center justify-center gap-2 rounded-[calc(var(--radius-control)-2px)] text-label transition-colors duration-fast',
              active ? 'text-content' : 'text-content-secondary hover:text-content'
            )}
          >
            {active && (
              <motion.span
                layoutId="role-switch-pill"
                transition={{ ...authMotion.panel, duration: 0.35 }}
                className="absolute inset-0 rounded-[calc(var(--radius-control)-2px)] bg-surface-raised shadow-control"
                aria-hidden="true"
              />
            )}
            <Icon className="relative h-4 w-4" aria-hidden="true" />
            <span className="relative">{option.id === 'commercant' ? 'Commerçant' : 'Fournisseur'}</span>
          </button>
        );
      })}
    </div>
  );
}
