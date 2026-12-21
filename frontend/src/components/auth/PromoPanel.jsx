import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PackageCheck } from 'lucide-react';
import { Logo } from 'components/layout/Logo';
import { promoContent } from 'data/auth';
import { unsplash } from 'utils/images';
import { authMotion } from 'utils/motion';
import { authIcons } from './authIcons';

/** Photo with a slow "Ken Burns" drift; crossfades when the screen changes. */
function PromoPhoto({ content }) {
  const reduceMotion = useReducedMotion();
  const image = unsplash(content.photo, { width: 960, height: 1200, quality: 80 });
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={content.photo}
        className="absolute inset-0 -z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
      >
        <motion.img
          src={image.src}
          srcSet={image.srcSet}
          alt={content.alt}
          width="960"
          height="1200"
          className="h-full w-full object-cover"
          initial={{ scale: 1.04 }}
          animate={reduceMotion ? { scale: 1.04 } : { scale: 1.14 }}
          transition={{ duration: 24, ease: 'linear', repeat: Infinity, repeatType: 'reverse' }}
        />
      </motion.div>
    </AnimatePresence>
  );
}

/** Dotted grid in a corner: quiet texture, decorative only. */
function DotGrid({ className }) {
  return (
    <svg className={className} width="160" height="160" aria-hidden="true">
      <defs>
        <pattern id="auth-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.5" className="fill-content-inverse/30" />
        </pattern>
      </defs>
      <rect width="160" height="160" fill="url(#auth-dots)" />
    </svg>
  );
}

/** Small order notification that floats gently (desktop, motion allowed). */
function FloatingOrder() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
      className="absolute end-8 top-24 z-10 hidden xl:block"
      aria-hidden="true"
    >
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex items-center gap-3 rounded-card border border-content-inverse/15 bg-navy/70 p-3 pe-4 text-content-inverse shadow-overlay backdrop-blur-md"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-control bg-success text-content-inverse">
          <PackageCheck className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-label">Commande livrée</span>
          <span className="block text-meta text-navy-muted">120 cartons · Casablanca</span>
        </span>
      </motion.div>
    </motion.div>
  );
}

/**
 * Promotional side of the auth screen. `screen`: login | forgot | roles |
 * commercant | fournisseur. Compact banner on mobile, full panel on `lg`.
 */
export function PromoPanel({ screen }) {
  const content = promoContent[screen] ?? promoContent.login;
  return (
    <div className="relative isolate h-full overflow-hidden bg-navy md:rounded-modal">
      <PromoPhoto content={content} />
      {/* Legibility: darkens the photo toward the text */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy from-10% via-navy/80 to-navy/40" />
      {/* Top scrim: keeps the logo and the order card readable on bright photos */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-navy/80 to-transparent" />
      <DotGrid className="absolute -end-6 -top-6 -z-10 hidden opacity-60 lg:block" />
      <FloatingOrder />

      <div className="relative flex h-full flex-col justify-between gap-6 p-5 sm:p-8 lg:p-10 xl:p-12">
        <Logo tone="light" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={screen} {...authMotion.promoText} className="max-w-lg">
            <p className="text-meta font-semibold uppercase tracking-eyebrow text-primary-200">{content.eyebrow}</p>
            <p className="mt-3 text-h2 font-bold text-content-inverse lg:text-h1 xl:text-display">{content.title}</p>
            <p className="mt-4 hidden text-body-lg text-content-inverse/85 md:block">{content.description}</p>
            <ul className="mt-6 hidden flex-wrap gap-2 md:flex">
              {content.highlights.map(({ icon, label }) => {
                const Icon = authIcons[icon];
                return (
                  <li
                    key={label}
                    className="flex items-center gap-2 rounded-full border border-content-inverse/20 bg-content-inverse/10 px-3 py-1.5 text-small text-content-inverse backdrop-blur-sm"
                  >
                    <Icon className="h-4 w-4 text-primary-200" aria-hidden="true" />
                    {label}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>

        <p className="hidden text-meta text-navy-muted lg:block">
          SoukPro · La marketplace B2B des professionnels marocains
        </p>
      </div>
    </div>
  );
}
