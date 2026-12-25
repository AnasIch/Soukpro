// Shared by the signed-in areas (administration, supplier space, merchant space).

/** The navigation entry for a path (longest match), for the breadcrumb. */
export function findNavigationPage(navigation, pathname) {
  return navigation
    .flatMap((section) => section.items)
    .filter((item) => (item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0];
}

/** Each role's private area: the public navbar links to it, sign-in lands on it. */
export const ROLE_AREAS = {
  admin: { label: 'Administration', to: '/admin', audience: 'aux administrateurs' },
  fournisseur: { label: 'Espace fournisseur', to: '/espace-fournisseur', audience: 'aux fournisseurs' },
  commercant: { label: 'Espace commerçant', to: '/espace-commercant', audience: 'aux commerçants' },
};
