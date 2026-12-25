// Content of the public information pages (pages/InfoPage.jsx). Plain data:
// each page has sections of paragraphs and lists. The legal pages describe
// how SoukPro works today (no online payment, one order per supplier, the
// supplier delivers); company identifiers marked « À compléter » must be
// filled in and every legal text reviewed by a lawyer before going live.

export const COMPANY = {
  name: 'SoukPro',
  legalName: 'SoukPro SARL',
  capital: 'À compléter',
  register: 'À compléter',
  ice: 'À compléter',
  address: 'À compléter, Casablanca, Maroc',
  email: 'contact@soukpro.ma',
  privacyEmail: 'donnees@soukpro.ma',
  phone: '05 22 00 00 00',
  hours: 'Du lundi au samedi, de 9 h à 18 h',
  host: 'À compléter',
};

export const INFO_PAGES = {
  livraison: {
    path: '/livraison',
    group: 'support',
    title: 'Livraison',
    description: 'Qui livre, en combien de temps, et comment suivre chaque commande jusqu’à votre magasin.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'qui-livre',
        title: 'Qui livre vos commandes',
        paragraphs: [
          'Chaque commande est préparée et livrée par le fournisseur qui la reçoit. Un panier qui contient les produits de plusieurs fournisseurs donne une commande par fournisseur : chacune est acceptée, préparée et livrée de son côté.',
          'Le fournisseur organise la livraison avec ses propres véhicules ou un transporteur partenaire. SoukPro vous tient informé à chaque étape.',
        ],
      },
      {
        id: 'delais',
        title: 'Délais',
        paragraphs: ['Les délais dépendent du fournisseur, de sa ville et de la vôtre. À titre indicatif :'],
        list: [
          'Grandes villes (Casablanca, Rabat, Marrakech, Fès, Tanger, Agadir…) : 48 à 72 h après l’acceptation de la commande.',
          'Autres villes : 3 à 5 jours ouvrés.',
          'Le temps de réponse habituel de chaque fournisseur est affiché sur sa page et dans votre panier.',
        ],
      },
      {
        id: 'frais',
        title: 'Frais de livraison',
        paragraphs: [
          'Les prix affichés sont des prix de gros hors taxes. Les éventuels frais de livraison sont fixés par le fournisseur selon la quantité et la distance ; il vous les confirme en acceptant la commande. Pour toute question avant d’acheter, utilisez le bouton « Contacter le fournisseur ».',
        ],
      },
      {
        id: 'suivi',
        title: 'Suivre une commande',
        paragraphs: ['Dans votre espace commerçant, « Mes commandes » montre où en est chaque commande :'],
        list: [
          'En attente : le fournisseur n’a pas encore répondu. Vous pouvez encore annuler.',
          'Acceptée, puis En préparation : le fournisseur prépare votre marchandise.',
          'Expédiée : la marchandise est en route.',
          'Livrée : la commande est terminée.',
        ],
        after: 'Vous recevez une notification à chaque changement, avec le motif en cas de refus ou d’annulation.',
      },
      {
        id: 'reception',
        title: 'À la réception',
        paragraphs: [
          'Vérifiez les colis devant le livreur : nombre, état des emballages, produits et quantités. En cas de problème, notez-le sur le bon de livraison et écrivez au fournisseur depuis la commande. Voir aussi la page Retours & litiges.',
        ],
      },
    ],
  },

  retours: {
    path: '/retours',
    group: 'support',
    title: 'Retours & litiges',
    description: 'Que faire si une commande arrive abîmée, incomplète ou ne correspond pas à ce que vous avez commandé.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'annuler',
        title: 'Annuler une commande',
        paragraphs: [
          'Tant que le fournisseur n’a pas accepté votre commande, vous pouvez l’annuler vous-même depuis « Mes commandes », avec un motif si vous le souhaitez. Une fois la commande acceptée, écrivez au fournisseur depuis la commande : lui seul peut l’annuler.',
        ],
      },
      {
        id: 'probleme-livraison',
        title: 'Un problème à la livraison',
        list: [
          'Colis abîmé ou produit manquant : refusez le produit concerné ou notez une réserve précise sur le bon de livraison.',
          'Prenez des photos des emballages et des produits.',
          'Écrivez au fournisseur depuis la commande (« Écrire au fournisseur ») dans les 7 jours qui suivent la livraison.',
        ],
      },
      {
        id: 'retours',
        title: 'Retours de marchandise',
        paragraphs: [
          'Les produits livrés conformes à la commande ne sont repris qu’avec l’accord du fournisseur. Un produit non conforme, abîmé ou périmé à la livraison est repris ou remplacé par le fournisseur, qui organise le retour avec vous.',
        ],
      },
      {
        id: 'mediation',
        title: 'Si vous ne trouvez pas d’accord',
        paragraphs: [
          'Si le fournisseur ne répond pas sous 48 h ou si vous n’arrivez pas à un accord, contactez SoukPro avec le numéro de la commande. Nous examinons l’échange enregistré dans la messagerie et vous répondons sous 7 jours. Un fournisseur qui ne respecte pas ses engagements peut être suspendu de la marketplace.',
        ],
      },
    ],
  },

  'mentions-legales': {
    path: '/mentions-legales',
    group: 'legal',
    title: 'Mentions légales',
    description: 'Qui édite SoukPro et comment nous joindre.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'editeur',
        title: 'Éditeur',
        list: [
          `${COMPANY.legalName}, au capital de ${COMPANY.capital} MAD`,
          `Siège social : ${COMPANY.address}`,
          `Registre du commerce : ${COMPANY.register}`,
          `Identifiant commun de l’entreprise (ICE) : ${COMPANY.ice}`,
          `Email : ${COMPANY.email} · Téléphone : ${COMPANY.phone}`,
        ],
      },
      {
        id: 'hebergement',
        title: 'Hébergement',
        paragraphs: [`Le site est hébergé par : ${COMPANY.host}.`],
      },
      {
        id: 'role',
        title: 'Rôle de SoukPro',
        paragraphs: [
          'SoukPro est une place de marché entre professionnels : elle met en relation des commerçants et des fournisseurs, qui concluent leurs ventes directement entre eux. Chaque fournisseur est responsable de ses offres, de ses prix, de ses stocks et de ses livraisons.',
        ],
      },
      {
        id: 'propriete',
        title: 'Propriété intellectuelle',
        paragraphs: [
          'La marque SoukPro, le site et ses contenus sont protégés. Les photos et descriptions des produits appartiennent aux fournisseurs qui les publient. Toute reproduction sans autorisation est interdite.',
        ],
      },
    ],
  },

  confidentialite: {
    path: '/confidentialite',
    group: 'legal',
    title: 'Politique de confidentialité',
    description: 'Les données que nous collectons, pourquoi, combien de temps, et vos droits.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'cadre',
        title: 'Cadre',
        paragraphs: [
          `Vos données sont traitées par ${COMPANY.legalName} conformément à la loi n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel, sous le contrôle de la CNDP.`,
        ],
      },
      {
        id: 'donnees',
        title: 'Les données collectées',
        list: [
          'Compte : nom, email, téléphone, mot de passe (enregistré sous forme chiffrée), type de compte.',
          'Commerce ou entreprise : nom, ville, adresse de livraison, présentation et coordonnées publiques d’un fournisseur.',
          'Activité : commandes, messages échangés avec les fournisseurs ou les commerçants, notifications.',
          'Technique : informations de connexion et préférences enregistrées dans votre navigateur (voir la page Cookies).',
        ],
      },
      {
        id: 'finalites',
        title: 'Pourquoi nous les utilisons',
        list: [
          'Créer et sécuriser votre compte.',
          'Transmettre vos commandes au fournisseur concerné, avec l’adresse et le téléphone de livraison.',
          'Permettre les échanges entre commerçants et fournisseurs, et traiter les litiges.',
          'Valider les fournisseurs et modérer les produits.',
          'Établir des statistiques d’activité agrégées.',
        ],
      },
      {
        id: 'partage',
        title: 'Qui les reçoit',
        paragraphs: [
          'Un fournisseur ne voit que les commandes qui lui sont adressées, avec les coordonnées du commerçant nécessaires à la livraison. Vos données ne sont ni vendues ni louées. Elles peuvent être communiquées aux autorités lorsque la loi l’exige.',
        ],
      },
      {
        id: 'conservation',
        title: 'Durée de conservation',
        paragraphs: [
          'Les données du compte sont conservées tant qu’il est ouvert. Les commandes sont conservées pendant la durée légale de conservation des pièces commerciales, même après la suppression d’un compte, sous le nom du commerce.',
        ],
      },
      {
        id: 'droits',
        title: 'Vos droits',
        paragraphs: [
          `Vous pouvez accéder à vos données, les faire rectifier ou vous opposer à leur traitement pour un motif légitime. Votre profil se modifie à tout moment dans les Paramètres de votre espace. Pour toute autre demande, écrivez à ${COMPANY.privacyEmail}.`,
        ],
      },
    ],
  },

  cgu: {
    path: '/cgu',
    group: 'legal',
    title: 'Conditions générales d’utilisation',
    description: 'Les règles d’utilisation de SoukPro pour les commerçants et les fournisseurs.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'objet',
        title: 'Objet',
        paragraphs: [
          'SoukPro est une place de marché réservée aux professionnels établis au Maroc. Les présentes conditions s’appliquent à toute personne qui crée un compte, commerçant ou fournisseur.',
        ],
      },
      {
        id: 'comptes',
        title: 'Comptes',
        list: [
          'Les informations fournies à l’inscription doivent être exactes et tenues à jour.',
          'Vous êtes responsable de la confidentialité de votre mot de passe.',
          'Un compte fournisseur doit être validé par SoukPro avant de pouvoir proposer des produits.',
          'SoukPro peut suspendre un compte en cas de manquement aux présentes conditions.',
        ],
      },
      {
        id: 'produits',
        title: 'Produits et prix',
        paragraphs: [
          'Le fournisseur publie ses produits, ses prix de gros hors taxes, ses quantités minimales et son stock. Chaque nouveau produit, et toute modification importante d’un produit publié, est vérifié par SoukPro avant d’être visible. Les prix dégressifs s’appliquent automatiquement selon la quantité commandée.',
        ],
      },
      {
        id: 'commandes',
        title: 'Commandes',
        list: [
          'Le commerçant commande au prix affiché au moment de la commande ; ce prix est figé dans la commande.',
          'Un panier qui réunit plusieurs fournisseurs donne une commande distincte par fournisseur.',
          'Le fournisseur accepte ou refuse la commande ; un refus est motivé.',
          'Le commerçant peut annuler sa commande tant qu’elle n’est pas acceptée.',
        ],
      },
      {
        id: 'paiement',
        title: 'Paiement',
        paragraphs: [
          'Aucun paiement n’est effectué sur SoukPro. Le commerçant règle le fournisseur à la livraison (espèces ou chèque) ou par virement bancaire, selon le mode choisi à la commande.',
        ],
      },
      {
        id: 'responsabilite',
        title: 'Responsabilités',
        paragraphs: [
          'Le fournisseur est seul responsable de la conformité, de la qualité et de la livraison de ses produits. SoukPro met tout en œuvre pour assurer le bon fonctionnement du service et accompagne la résolution des litiges (voir Retours & litiges), sans être partie aux ventes.',
        ],
      },
      {
        id: 'droit',
        title: 'Droit applicable',
        paragraphs: ['Les présentes conditions sont soumises au droit marocain. Tout litige relève des tribunaux de commerce de Casablanca.'],
      },
    ],
  },

  cookies: {
    path: '/cookies',
    group: 'legal',
    title: 'Cookies et stockage local',
    description: 'Ce que SoukPro enregistre dans votre navigateur, et pourquoi.',
    updatedAt: '2026-12-01',
    sections: [
      {
        id: 'principe',
        title: 'Notre principe',
        paragraphs: [
          'SoukPro n’utilise ni cookie publicitaire ni outil de suivi tiers. Nous enregistrons seulement ce qui est nécessaire au fonctionnement du site, dans le stockage local de votre navigateur.',
        ],
      },
      {
        id: 'liste',
        title: 'Ce qui est enregistré',
        list: [
          'Votre session : pour rester connecté (« Se souvenir de moi ») ou jusqu’à la fermeture de l’onglet.',
          'Votre panier : les produits et quantités, même sans être connecté.',
          'Vos préférences d’affichage : par exemple la barre latérale repliée de votre espace.',
        ],
      },
      {
        id: 'gerer',
        title: 'Les supprimer',
        paragraphs: [
          'Vous pouvez effacer ces informations à tout moment depuis les réglages de votre navigateur (données de site). Vous serez alors déconnecté et votre panier sera vidé.',
        ],
      },
    ],
  },
};

/** Footer and related links: support pages, then legal ones. */
export const infoPagesByGroup = (group) => Object.entries(INFO_PAGES).filter(([, page]) => page.group === group);
