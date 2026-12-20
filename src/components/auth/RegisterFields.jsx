import { Input, PasswordInput, Select, Textarea } from 'components/ui';
import { cn } from 'utils/cn';
import { passwordStrength } from 'utils/validation';
import { authIcons } from './authIcons';

const meterColors = ['bg-danger', 'bg-danger', 'bg-warning', 'bg-success', 'bg-success'];

/** 4-segment password strength meter. */
export function PasswordStrength({ password }) {
  const { score, label } = passwordStrength(password);
  if (!password) return null;
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-base',
              segment <= Math.max(score, 1) ? meterColors[score] : 'bg-line'
            )}
          />
        ))}
      </div>
      <p className="mt-1 text-meta text-content-muted">Sécurité : {label}</p>
    </div>
  );
}

/** Renders one field described in data/auth.js, wired to useForm. */
export function RegisterField({ config, form }) {
  const props = { ...form.field(config.name), label: config.label, required: true, placeholder: config.placeholder };
  const Icon = config.icon && authIcons[config.icon];
  const wrapper = cn(config.span === 2 && 'sm:col-span-2');

  switch (config.type) {
    case 'select':
      return <Select {...props} className={wrapper} options={config.options} />;
    case 'textarea':
      return <Textarea {...props} className={wrapper} maxLength={config.maxLength} rows={3} />;
    case 'password':
      return (
        <div className={wrapper}>
          <PasswordInput {...props} autoComplete={config.autoComplete} placeholder="••••••••" />
          {config.strength && <PasswordStrength password={props.value} />}
        </div>
      );
    default:
      return (
        <Input
          {...props}
          className={wrapper}
          type={config.type ?? 'text'}
          autoComplete={config.autoComplete}
          leftIcon={Icon ? <Icon /> : undefined}
        />
      );
  }
}
