import { Link } from 'react-router-dom';
import { CheckIcon } from 'components/ui';
import { ROUTES, utilityMessages } from 'data/navigation';

const linkClass = 'focus-ring rounded-sm transition-colors duration-fast hover:text-content-inverse';

/** Thin reassurance bar above the navbar, desktop only. */
export function UtilityBar() {
  return (
    <div className="hidden bg-navy text-meta text-navy-muted lg:block">
      <div className="container-page flex h-9 items-center justify-between">
        <ul className="flex items-center gap-6">
          {utilityMessages.map((message) => (
            <li key={message} className="flex items-center gap-1.5">
              <CheckIcon className="h-3.5 w-3.5 text-primary-300" />
              {message}
            </li>
          ))}
        </ul>
        <ul className="flex items-center gap-6">
          <li>
            <Link to={ROUTES.help} className={linkClass}>
              Centre d'aide
            </Link>
          </li>
          <li>
            <Link to={ROUTES.registerSupplier} className={linkClass}>
              Vendre sur SoukPro
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
