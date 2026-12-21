// Mock data: accounts for the demo marketplace (admins, merchants, the
// people behind each supplier, and supplier registration requests).
// Every person, company, phone number and email below is invented
// ("Données de démonstration"). Seeded into the mock store by
// services/mock/seed.js; components never import this file.
//
// Dates are offsets in days before the first load (`daysAgo`), so the demo
// always looks current.

/** Password of every seeded account except the admins (demo only). */
export const DEMO_PASSWORD = 'Demo2026!';

export const ROLE_KEYS = { admin: 'admin', merchant: 'commercant', supplier: 'fournisseur' };

export const admins = [
  {
    id: 'u-admin',
    name: 'Salma Idrissi',
    email: 'admin@soukpro.ma',
    username: 'admin',
    password: 'Admin2026!',
    phone: '05 22 00 00 01',
    city: 'Casablanca',
    daysAgo: 420,
  },
  {
    id: 'u-admin-2',
    name: 'Karim Benjelloun',
    email: 'karim.admin@soukpro.ma',
    password: 'Admin2026!',
    phone: '05 22 00 00 02',
    city: 'Rabat',
    daysAgo: 300,
  },
];

// [id, name, businessName, businessType, city, phone, daysAgo]
const merchantRows = [
  ['u-m-01', 'Yassine Alaoui', 'Épicerie Al Baraka', 'Épicerie', 'Casablanca', '06 12 34 56 78', 240],
  ['u-m-02', 'Fatima Zahra Bennani', 'Supérette Nour', 'Supérette / Mini-market', 'Rabat', '06 21 43 65 87', 228],
  ['u-m-03', 'Hicham Tazi', 'Café Al Andalous', 'Café / Restaurant', 'Fès', '06 61 22 33 44', 215],
  ['u-m-04', 'Nadia El Fassi', 'Papeterie Al Mouna', 'Papeterie / Librairie', 'Marrakech', '06 70 11 22 33', 201],
  ['u-m-05', 'Omar Chraibi', 'Droguerie Essalam', 'Droguerie / Quincaillerie', 'Tanger', '06 55 66 77 88', 190],
  ['u-m-06', 'Imane Berrada', 'Boulangerie Dar Lkhobz', 'Boulangerie / Pâtisserie', 'Meknès', '06 44 55 66 11', 176],
  ['u-m-07', 'Rachid Amrani', 'Épicerie Atlas', 'Épicerie', 'Agadir', '06 33 22 11 00', 160],
  ['u-m-08', 'Khadija Ouazzani', 'Parapharmacie Chifa', 'Parapharmacie', 'Kénitra', '06 98 76 54 32', 151],
  ['u-m-09', 'Mehdi Lahlou', 'Mini-market Al Wafa', 'Supérette / Mini-market', 'Salé', '06 87 65 43 21', 139],
  ['u-m-10', 'Zineb Kettani', 'Café Riad Zitoun', 'Café / Restaurant', 'Marrakech', '06 76 54 32 10', 122],
  ['u-m-11', 'Anas Bouzidi', 'Épicerie Bab Doukkala', 'Épicerie', 'Oujda', '06 65 43 21 09', 104],
  ['u-m-12', 'Sara Mansouri', 'Supérette Al Amal', 'Supérette / Mini-market', 'Mohammedia', '06 54 32 10 98', 92],
  ['u-m-13', 'Youssef Haddad', 'Librairie Ibn Khaldoun', 'Papeterie / Librairie', 'Tétouan', '06 43 21 09 87', 77],
  ['u-m-14', 'Laila Sebti', 'Pâtisserie Les Délices', 'Boulangerie / Pâtisserie', 'Casablanca', '06 32 10 98 76', 63],
  ['u-m-15', 'Ayoub Naciri', 'Droguerie Al Fath', 'Droguerie / Quincaillerie', 'El Jadida', '06 21 09 87 65', 51],
  ['u-m-16', 'Hajar Belkadi', 'Épicerie Dar Salam', 'Épicerie', 'Safi', '06 10 98 76 54', 38],
  ['u-m-17', 'Hamza Ziani', 'Café Al Bahia', 'Café / Restaurant', 'Nador', '06 09 87 65 43', 26],
  ['u-m-18', 'Meryem Alami', 'Supérette Al Firdaws', 'Supérette / Mini-market', 'Laâyoune', '06 98 12 34 56', 17],
  ['u-m-19', 'Soufiane Rami', 'Épicerie Assafa', 'Épicerie', 'Fès', '06 87 23 45 67', 9],
  ['u-m-20', 'Ghita Benmoussa', 'Parapharmacie Al Yasmine', 'Parapharmacie', 'Rabat', '06 76 34 56 78', 4],
];

export const merchants = merchantRows.map(([id, name, businessName, businessType, city, phone, daysAgo]) => ({
  id,
  name,
  businessName,
  businessType,
  city,
  phone,
  daysAgo,
  // The first merchant is the public demo account (services/authService).
  email: id === 'u-m-01' ? 'demo@soukpro.ma' : `${id.replace('u-m-', 'commercant')}@demo.soukpro.ma`,
  username: id === 'u-m-01' ? 'demo' : undefined,
}));

/** Merchants suspended in the seed (e.g. unpaid invoices). */
export const SUSPENDED_MERCHANTS = ['u-m-15'];

/**
 * The person and company details behind each supplier of the catalogue
 * (data/suppliers.js), and its registration status on the platform.
 * `daysAgo`: registration; `decidedDaysAgo`: approval; `suspendedDaysAgo`.
 */
export const supplierAccounts = {
  'huilerie-zitoun': { contactName: 'Abdelali Zitouni', phone: '05 35 51 20 10', address: 'Route d’Agourai, km 4', daysAgo: 410, decidedDaysAgo: 408 },
  'comptoir-atay': { contactName: 'Mounia Benkirane', phone: '05 22 30 41 52', address: '12, rue de Dixmude, Derb Omar', daysAgo: 400, decidedDaysAgo: 399 },
  'epices-bab-ftouh': { contactName: 'Driss Fassi Fihri', phone: '05 35 63 74 85', address: 'Souk Bab Ftouh, local 27', daysAgo: 380, decidedDaysAgo: 377 },
  'nadafa-distribution': { contactName: 'Samira Akhannouch', phone: '05 39 94 05 16', address: 'Zone franche Gzenaya, lot 8', daysAgo: 350, decidedDaysAgo: 348 },
  'papeterie-al-qalam': { contactName: 'Hassan Ouali', phone: '05 37 72 83 94', address: '45, avenue Hassan II, Agdal', daysAgo: 330, decidedDaysAgo: 327 },
  'souss-agro-negoce': { contactName: 'Brahim Aït Lahcen', phone: '05 28 82 93 04', address: 'Parc industriel Tassila, lot 112', daysAgo: 300, decidedDaysAgo: 298 },
  'minoterie-du-gharb': { contactName: 'Nabil Skalli', phone: '05 37 37 48 59', address: 'Zone industrielle Bir Rami, lot 3', daysAgo: 270, decidedDaysAgo: 266 },
  'laiterie-atlas': { contactName: 'Aïcha Bennis', phone: '05 24 43 54 65', address: 'Route de Ouarzazate, km 7', daysAgo: 230, decidedDaysAgo: 228 },
  'oasis-boissons': { contactName: 'Reda Lamrani', phone: '05 22 66 77 88', address: 'Zone industrielle Sidi Bernoussi, lot 40', daysAgo: 180, decidedDaysAgo: 177 },
  'argania-cosmetiques': { contactName: 'Latifa Oubaha', phone: '05 28 21 32 43', address: 'Coopérative Tamount, quartier industriel', daysAgo: 140, decidedDaysAgo: 136 },
  // Suspended three weeks ago: its products leave the public catalogue.
  'karton-pro': { contactName: 'Jamal Berrechid', phone: '05 36 50 61 72', address: 'Technopole de l’Oriental, lot 15', daysAgo: 110, decidedDaysAgo: 105, suspendedDaysAgo: 21 },
  'derb-omar-distribution': { contactName: 'Mustapha Kabbaj', phone: '05 22 44 55 66', address: '87, rue Ibn Batouta, Derb Omar', daysAgo: 95, decidedDaysAgo: 93 },
};

/**
 * Registration requests that are not (yet) approved: full supplier
 * profiles, without products. Two pending, one rejected.
 */
export const supplierRequests = [
  {
    id: 'confiserie-dar-hilal',
    name: 'Confiserie Dar Hilal',
    city: 'Tétouan',
    region: 'Tanger-Tétouan-Al Hoceïma',
    since: 2016,
    logoColor: 'accent',
    description: 'Confiseries traditionnelles, fruits secs et pâtes de dattes en cartons pour épiceries et pâtisseries.',
    businessCategory: 'epices-conserves',
    contactName: 'Rim Tahiri',
    phone: '05 39 71 82 93',
    address: '9, avenue Mohammed V',
    status: 'PENDING',
    daysAgo: 2,
  },
  {
    id: 'nour-hygiene-pro',
    name: 'Nour Hygiène Pro',
    city: 'Salé',
    region: 'Rabat-Salé-Kénitra',
    since: 2019,
    logoColor: 'info',
    description: 'Produits d’entretien professionnels, essuie-mains et distributeurs pour commerces et cafés.',
    businessCategory: 'entretien-hygiene',
    contactName: 'Adil Chafik',
    phone: '05 37 84 95 06',
    address: 'Zone industrielle Hay Rahma, lot 21',
    status: 'PENDING',
    daysAgo: 0,
  },
  {
    id: 'bazar-express-import',
    name: 'Bazar Express Import',
    city: 'Nador',
    region: 'Oriental',
    since: 2022,
    logoColor: 'danger',
    description: 'Articles ménagers importés, vendus au carton.',
    businessCategory: 'emballages-jetables',
    contactName: 'Said Ouchen',
    phone: '05 36 33 44 55',
    address: 'Boulevard des FAR, local 4',
    status: 'REJECTED',
    rejectionReason: 'Registre de commerce illisible : merci de renvoyer un justificatif valide.',
    daysAgo: 34,
    decidedDaysAgo: 31,
  },
];

/**
 * Requests the "Simuler une nouvelle demande fournisseur" button sends, in
 * turn, to show the notification flow (Paramètres page).
 */
export const simulatedRequests = [
  {
    name: 'Huilerie Al Wadi',
    city: 'Béni Mellal',
    region: 'Béni Mellal-Khénifra',
    contactName: 'Othmane Raji',
    phone: '05 23 48 59 60',
    address: 'Zone industrielle, lot 7',
    businessCategory: 'huiles-condiments',
    description: 'Huile d’olive de la région de Béni Mellal, en bidons de 5 et 20 litres.',
  },
  {
    name: 'Papeterie Ibn Sina',
    city: 'Settat',
    region: 'Casablanca-Settat',
    contactName: 'Houda Lamarti',
    phone: '05 23 40 51 62',
    address: '18, boulevard Hassan II',
    businessCategory: 'fournitures-scolaires',
    description: 'Fournitures scolaires et de bureau en lots pour librairies.',
  },
  {
    name: 'Laiterie Ifrane',
    city: 'Ifrane',
    region: 'Fès-Meknès',
    contactName: 'Younes Bakkali',
    phone: '05 35 56 67 78',
    address: 'Route de Michlifen, km 2',
    businessCategory: 'produits-laitiers',
    description: 'Fromages frais, lben et beurre de montagne, livrés sous froid.',
  },
];
