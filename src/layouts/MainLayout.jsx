import { useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Footer } from 'components/layout/Footer';
import { Navbar } from 'components/layout/Navbar';
import { pageTransition } from 'utils/motion';

/** Public site shell: skip link, navbar, page content (fades in on route change), footer. */
export function MainLayout() {
  const { pathname, hash } = useLocation();
  const outlet = useOutlet();

  // New page: start at the top, unless a #section is targeted.
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#contenu"
        className="focus-ring sr-only z-toast rounded-control bg-primary px-4 py-2 text-label text-content-inverse focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <Navbar />
      {/* Keyed by path only: filter and page changes (?query) do not replay it. */}
      <motion.main key={pathname} id="contenu" className="flex-1" {...pageTransition}>
        {outlet}
      </motion.main>
      <Footer />
    </div>
  );
}
