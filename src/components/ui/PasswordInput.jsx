import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from './Input';

/** Input type="password" with a show / hide toggle. Takes every Input prop. */
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          className="focus-ring flex h-9 w-9 items-center justify-center rounded-control text-content-muted transition-colors duration-fast hover:bg-surface-muted hover:text-content"
        >
          <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
        </button>
      }
    />
  );
}
