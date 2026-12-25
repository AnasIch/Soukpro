// Centre d'aide (pages/HelpPage.jsx): questions grouped by topic. Answers
// describe how SoukPro works today; `links` point to the page that does it.

export const HELP_TOPICS = [
  {
    id: 'commander',
    title: 'Commander',
    questions: [
      {
        q: 'Comment passer une commande ?',
        a: 'Ajoutez les produits au panier depuis le catalogue, en respectant la quantité minimale de chaque produit, puis cliquez sur « Passer la commande ». Indiquez l’adresse de livraison, le mode de paiement et, si besoin, une note pour le fournisseur.',
        links: [{ label: 'Voir le catalogue', to: '/catalogue' }],
      },
      {
        q: 'Pourquoi mon panier donne-t-il plusieurs commandes ?',
        a: 'Chaque fournisseur reçoit sa propre commande, qu’il accepte et livre de son côté. Un panier avec les produits de trois fournisseurs donne donc trois commandes, que vous suivez séparément.',
      },
      {
        q: 'Comment fonctionnent les prix dégressifs ?',
        a: 'Le prix unitaire baisse automatiquement avec la quantité : un premier palier à partir de 3 fois le minimum de commande, un second à partir de 10 fois. Le prix appliqué est affiché dans votre panier et figé au moment de la commande.',
      },
      {
        q: 'Puis-je annuler une commande ?',
        a: 'Oui, tant que le fournisseur ne l’a pas acceptée : ouvrez la commande dans « Mes commandes » et choisissez « Annuler la commande ». Ensuite, écrivez au fournisseur depuis la commande.',
        links: [{ label: 'Mes commandes', to: '/espace-commercant/commandes' }],
      },
      {
        q: 'Comment recommander les mêmes produits ?',
        a: 'Dans « Mes commandes », ouvrez une commande passée et cliquez sur « Commander à nouveau » : les produits encore en vente sont ajoutés au panier, au prix du jour.',
      },
    ],
  },
  {
    id: 'paiement',
    title: 'Paiement',
    questions: [
      {
        q: 'Comment payer ma commande ?',
        a: 'Aucun paiement n’est demandé sur SoukPro. Vous choisissez à la commande : paiement à la livraison (espèces ou chèque) ou virement bancaire. Pour un virement, le fournisseur vous envoie ses coordonnées après avoir accepté la commande.',
      },
      {
        q: 'Les prix sont-ils hors taxes ?',
        a: 'Oui, tous les prix affichés sont des prix de gros hors taxes, en dirhams (MAD).',
      },
    ],
  },
  {
    id: 'livraison',
    title: 'Livraison et litiges',
    questions: [
      {
        q: 'Qui livre et en combien de temps ?',
        a: 'Chaque fournisseur livre ses commandes, en général en 48 à 72 h dans les grandes villes après acceptation. Vous êtes prévenu à chaque étape : acceptée, en préparation, expédiée, livrée.',
        links: [{ label: 'Tout sur la livraison', to: '/livraison' }],
      },
      {
        q: 'Ma commande est arrivée abîmée ou incomplète',
        a: 'Notez une réserve sur le bon de livraison, prenez des photos, puis écrivez au fournisseur depuis la commande dans les 7 jours. Sans accord sous 48 h, contactez SoukPro avec le numéro de la commande.',
        links: [{ label: 'Retours & litiges', to: '/retours' }],
      },
    ],
  },
  {
    id: 'compte',
    title: 'Mon compte',
    questions: [
      {
        q: 'Comment créer un compte commerçant ?',
        a: 'Cliquez sur « Créer un compte commerçant » et renseignez votre nom, votre commerce, votre ville et votre téléphone. Votre compte est actif immédiatement.',
        links: [{ label: 'Créer un compte', to: '/inscription?profil=commercant' }],
      },
      {
        q: 'Comment changer mon adresse de livraison ou mon mot de passe ?',
        a: 'Dans votre espace, ouvrez « Paramètres ». L’adresse enregistrée est proposée à chaque commande, et vous pouvez aussi la changer au moment de commander.',
      },
      {
        q: 'J’ai oublié mon mot de passe',
        a: 'Sur la page de connexion, choisissez « Mot de passe oublié ? » et saisissez votre email : vous recevez un lien pour en choisir un nouveau.',
        links: [{ label: 'Mot de passe oublié', to: '/mot-de-passe-oublie' }],
      },
    ],
  },
  {
    id: 'fournisseurs',
    title: 'Vendre sur SoukPro',
    questions: [
      {
        q: 'Comment devenir fournisseur ?',
        a: 'Créez un compte fournisseur avec les informations de votre entreprise. SoukPro vérifie votre demande ; une fois validée, vous pouvez publier vos produits et recevoir des commandes.',
        links: [{ label: 'Devenir fournisseur', to: '/inscription?profil=fournisseur' }],
      },
      {
        q: 'Pourquoi mon produit n’est-il pas encore visible ?',
        a: 'Chaque nouveau produit est vérifié par SoukPro avant d’être publié. Une modification du nom, de la marque, de la catégorie, de l’unité, de la photo ou de la description d’un produit publié le renvoie aussi en vérification ; le prix, le minimum et le stock changent tout de suite. En cas de refus, le motif est indiqué dans « Mes produits ».',
      },
      {
        q: 'Combien coûte SoukPro ?',
        a: 'L’inscription est gratuite, pour les commerçants comme pour les fournisseurs.',
      },
    ],
  },
];
