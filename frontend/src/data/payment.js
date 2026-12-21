// How a merchant pays an order (decided with the user: no online payment
// for now). The supplier collects the payment; SoukPro records the choice.
export const PAYMENT_METHODS = {
  ON_DELIVERY: { label: 'Paiement à la livraison', description: 'En espèces ou par chèque, à la réception de la marchandise.' },
  TRANSFER: { label: 'Virement bancaire', description: 'Le fournisseur vous envoie ses coordonnées bancaires après avoir accepté la commande.' },
};

export const PAYMENT_METHOD_ORDER = ['ON_DELIVERY', 'TRANSFER'];
export const DEFAULT_PAYMENT_METHOD = 'ON_DELIVERY';
