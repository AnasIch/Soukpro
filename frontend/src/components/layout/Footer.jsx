import { Link } from 'react-router-dom';
import { Reveal, Stagger, StaggerItem } from 'components/motion';
import { CheckIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from 'components/ui';
import { footerColumns, legalLinks, socialLinks, utilityMessages } from 'data/navigation';
import { Logo } from './Logo';

const socialIcons = { linkedin: LinkedinIcon, instagram: InstagramIcon, facebook: FacebookIcon };

const linkClass =
  'focus-ring-dark rounded-sm text-small text-navy-muted transition-colors duration-fast hover:text-content-inverse';

/**
 * Site footer (navy): reassurance strip, brand column with social links,
 * three link columns, legal line.
 */
export function Footer() {
  return (
    <footer className="bg-navy text-navy-muted">
      <div className="border-b border-navy-lighter">
        <ul className="container-page flex flex-wrap items-center gap-x-8 gap-y-3 py-5">
          {utilityMessages.map((message) => (
            <li key={message} className="flex items-center gap-2.5 text-small text-content-inverse">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-light text-accent">
                <CheckIcon className="h-4 w-4" />
              </span>
              {message}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page py-14 lg:py-16">
        <Stagger className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-12">
          <StaggerItem className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-small leading-relaxed">
              La marketplace B2B qui connecte les commerçants marocains aux grossistes et fabricants vérifiés.
            </p>
            <ul className="mt-6 flex gap-2" aria-label="Réseaux sociaux">
              {socialLinks.map(({ label, icon, href }) => {
                const SocialIcon = socialIcons[icon];
                return (
                  <li key={label}>
                    <a
                      href={href}
                      aria-label={`SoukPro sur ${label}`}
                      className="focus-ring-dark flex h-11 w-11 items-center justify-center rounded-control bg-navy-light text-navy-muted transition-colors duration-fast hover:bg-primary hover:text-content-inverse"
                    >
                      <SocialIcon className="h-5 w-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </StaggerItem>
          {footerColumns.map((column) => (
            <StaggerItem as="nav" key={column.title} aria-label={column.title}>
              <h2 className="text-label font-semibold text-content-inverse">{column.title}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal variant="fade" className="mt-12 flex flex-col gap-4 border-t border-navy-lighter pt-6 sm:flex-row sm:items-center sm:justify-between">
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
        </Reveal>
      </div>
    </footer>
  );
}
