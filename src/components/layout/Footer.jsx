import { Link } from 'react-router-dom';
import { Reveal } from 'components/motion';
import { footerColumns, legalLinks } from 'data/navigation';
import { Logo } from './Logo';

const linkClass =
  'focus-ring rounded-sm text-small text-navy-muted transition-colors duration-fast hover:text-content-inverse';

export function Footer() {
  return (
    <footer className="bg-navy text-navy-muted">
      <Reveal preset="fadeIn" className="container-page py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-small">
              La marketplace B2B qui connecte les commerçants marocains aux grossistes et fabricants vérifiés.
            </p>
          </div>
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-label text-content-inverse">{column.title}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-navy-lighter pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small">© {new Date().getFullYear()} SoukPro. Tous droits réservés.</p>
          <nav aria-label="Informations légales">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Reveal>
    </footer>
  );
}
