// Builds the demo database on first load: the public catalogue
// (data/products, data/suppliers, data/categories) plus accounts
// (data/accounts), 80 orders over the last six months, and a few fresh
// orders for the demo supplier so its space has work waiting.
// Deterministic for a given `now`, so tests can pin it.
import {
  admins,
  DEMO_PASSWORD,
  merchants,
  ROLE_KEYS,
  supplierAccounts,
  supplierRequests,
  SUSPENDED_MERCHANTS,
} from 'data/accounts';
import { categories } from 'data/categories';
import { products } from 'data/products';
import { productSubmissions } from 'data/productSubmissions';
import { suppliers } from 'data/suppliers';
import { createRandom } from 'utils/random';
import { pluralUnit, unitPriceFor } from 'utils/format';
import { orderTotal } from 'services/rules';

const DAY = 24 * 60 * 60 * 1000;
const ORDER_COUNT = 80;
const MONTHS = 6;

const slugEmail = (id) => `contact@${id}.demo.soukpro.ma`;

function buildSuppliers(at) {
  const catalogue = suppliers.map((supplier) => {
    const account = supplierAccounts[supplier.id];
    const history = [
      { status: 'PENDING', at: at(account.daysAgo) },
      { status: 'APPROVED', at: at(account.decidedDaysAgo) },
    ];
    if (account.suspendedDaysAgo !== undefined) {
      history.push({ status: 'SUSPENDED', at: at(account.suspendedDaysAgo) });
    }
    return {
      ...supplier,
      contactName: account.contactName,
      email: slugEmail(supplier.id),
      phone: account.phone,
      address: account.address,
      status: history[history.length - 1].status,
      rejectionReason: null,
      createdAt: at(account.daysAgo),
      history,
    };
  });

  const requests = supplierRequests.map(({ daysAgo, decidedDaysAgo, rejectionReason, ...request }) => ({
    ...request,
    email: slugEmail(request.id),
    verified: false,
    recommended: false,
    rating: 0,
    reviewCount: 0,
    responseTime: '< 24 h',
    rejectionReason: rejectionReason ?? null,
    createdAt: at(daysAgo),
    history: [
      { status: 'PENDING', at: at(daysAgo) },
      ...(request.status === 'REJECTED' ? [{ status: 'REJECTED', at: at(decidedDaysAgo), reason: rejectionReason }] : []),
    ],
  }));

  return [...catalogue, ...requests];
}

const MERCHANT_STREETS = [
  'boulevard Mohammed V',
  'rue Ibn Sina',
  'avenue Hassan II',
  'rue Allal Ben Abdellah',
  'boulevard Zerktouni',
  'rue de Fès',
  'avenue des FAR',
];

function buildUsers(at, supplierList) {
  const adminUsers = admins.map(({ daysAgo, ...admin }) => ({
    ...admin,
    role: ROLE_KEYS.admin,
    status: 'ACTIVE',
    createdAt: at(daysAgo),
    history: [],
  }));
  const merchantUsers = merchants.map(({ daysAgo, ...merchant }, index) => {
    const suspended = SUSPENDED_MERCHANTS.includes(merchant.id);
    return {
      ...merchant,
      // Where its orders are delivered (proposed again at each checkout).
      delivery: { address: `${12 + index * 7} ${MERCHANT_STREETS[index % MERCHANT_STREETS.length]}`, city: merchant.city, phone: merchant.phone },
      role: ROLE_KEYS.merchant,
      password: DEMO_PASSWORD,
      status: suspended ? 'SUSPENDED' : 'ACTIVE',
      createdAt: at(daysAgo),
      history: suspended ? [{ status: 'SUSPENDED', at: at(6) }] : [],
    };
  });
  // One account per supplier; its status follows the supplier's.
  const supplierUsers = supplierList.map((supplier) => ({
    id: `u-s-${supplier.id}`,
    role: ROLE_KEYS.supplier,
    supplierId: supplier.id,
    name: supplier.contactName,
    businessName: supplier.name,
    email: supplier.email,
    phone: supplier.phone,
    city: supplier.city,
    password: DEMO_PASSWORD,
    createdAt: supplier.createdAt,
    history: [],
  }));
  return [...adminUsers, ...merchantUsers, ...supplierUsers];
}

// Status path of an order by its age in days, and how long each step takes.
const STEP_DELAY_DAYS = { ACCEPTED: 0.4, PREPARING: 1, SHIPPED: 2, DELIVERED: 4, REFUSED: 0.5, CANCELLED: 1.5 };
const PATHS = {
  PENDING: ['PENDING'],
  ACCEPTED: ['PENDING', 'ACCEPTED'],
  PREPARING: ['PENDING', 'ACCEPTED', 'PREPARING'],
  SHIPPED: ['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED'],
  DELIVERED: ['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED', 'DELIVERED'],
  REFUSED: ['PENDING', 'REFUSED'],
  CANCELLED: ['PENDING', 'ACCEPTED', 'CANCELLED'],
};

function finalStatus(random, ageDays) {
  if (ageDays < 3) return random.weighted({ PENDING: 55, ACCEPTED: 25, PREPARING: 15, REFUSED: 5 });
  if (ageDays < 8) return random.weighted({ PENDING: 10, ACCEPTED: 15, PREPARING: 25, SHIPPED: 30, DELIVERED: 10, REFUSED: 5, CANCELLED: 5 });
  if (ageDays < 21) return random.weighted({ SHIPPED: 15, DELIVERED: 65, REFUSED: 10, CANCELLED: 10 });
  return random.weighted({ DELIVERED: 82, REFUSED: 9, CANCELLED: 9 });
}

function buildOrders({ random, now, start, supplierList, users, productList }) {
  const merchantUsers = users.filter((user) => user.role === ROLE_KEYS.merchant);
  const sellers = supplierList.filter((supplier) => productList.some((product) => product.supplierId === supplier.id));
  const span = now - start;

  const drafts = Array.from({ length: ORDER_COUNT }, () => {
    // More orders in recent months: the marketplace is growing.
    const createdAt = new Date(start + span * Math.pow(random.next(), 0.75)).getTime();
    const supplier = random.pick(
      sellers.filter((candidate) => {
        const suspended = candidate.history.find((step) => step.status === 'SUSPENDED');
        return Date.parse(candidate.createdAt) < createdAt && (!suspended || Date.parse(suspended.at) > createdAt);
      })
    );
    const buyers = merchantUsers.filter((merchant) => Date.parse(merchant.createdAt) < createdAt);
    const merchant = random.pick(buyers.length ? buyers : merchantUsers);
    const offers = productList.filter((product) => product.supplierId === supplier.id);
    const lines = random.sample(offers, random.int(1, Math.min(4, offers.length))).map((product) => {
      const quantity = product.minQuantity * random.weighted({ 1: 5, 2: 3, 3: 3, 5: 2, 10: 1 });
      const unitPrice = unitPriceFor(product, quantity);
      return {
        productId: product.id,
        productName: product.name,
        unit: product.unit,
        quantity,
        unitPrice,
        lineTotal: Math.round(quantity * unitPrice * 100) / 100,
      };
    });
    return { createdAt, supplier, merchant, lines };
  });

  drafts.sort((a, b) => a.createdAt - b.createdAt);

  return drafts.map(({ createdAt, supplier, merchant, lines }, index) => {
    const ageDays = (now - createdAt) / DAY;
    const status = finalStatus(random, ageDays);
    let at = createdAt;
    const history = PATHS[status].map((step) => {
      if (step !== 'PENDING') at = Math.min(createdAt + STEP_DELAY_DAYS[step] * DAY * (0.7 + random.next() * 0.6), now - 60000);
      return { status: step, at: new Date(at).toISOString() };
    });
    const date = new Date(createdAt);
    const yymm = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      id: `CMD-${yymm}-${String(index + 1).padStart(4, '0')}`,
      merchantId: merchant.id,
      supplierId: supplier.id,
      city: merchant.city,
      delivery: merchant.delivery,
      payment: index % 3 === 0 ? 'TRANSFER' : 'ON_DELIVERY',
      note: '',
      lines,
      total: orderTotal(lines),
      status,
      createdAt: date.toISOString(),
      history,
    };
  });
}

// The demo supplier (login screen) gets fresh orders to answer and to
// move forward: [hours ago, status, merchant, line count].
const SHOWCASE_SUPPLIER = 'derb-omar-distribution';
const SHOWCASE_ORDERS = [
  [3, 'PENDING', 'u-m-01', 2],
  [20, 'PENDING', 'u-m-04', 3],
  [30, 'ACCEPTED', 'u-m-07', 1],
];

function buildShowcaseOrders({ now, users, productList, firstIndex }) {
  const offers = productList.filter((product) => product.supplierId === SHOWCASE_SUPPLIER);
  return SHOWCASE_ORDERS.map(([hoursAgo, status, merchantId, lineCount], index) => {
    const merchant = users.find((user) => user.id === merchantId);
    const createdAt = new Date(now - hoursAgo * 60 * 60 * 1000);
    const lines = offers.slice(index * 2, index * 2 + lineCount).map((product) => {
      const quantity = product.minQuantity * 2;
      const unitPrice = unitPriceFor(product, quantity);
      return { productId: product.id, productName: product.name, unit: product.unit, quantity, unitPrice, lineTotal: Math.round(quantity * unitPrice * 100) / 100 };
    });
    const yymm = `${String(createdAt.getFullYear()).slice(2)}${String(createdAt.getMonth() + 1).padStart(2, '0')}`;
    const history = [{ status: 'PENDING', at: createdAt.toISOString() }];
    if (status === 'ACCEPTED') history.push({ status, at: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000).toISOString() });
    return {
      id: `CMD-${yymm}-${String(firstIndex + index + 1).padStart(4, '0')}`,
      merchantId: merchant.id,
      supplierId: SHOWCASE_SUPPLIER,
      city: merchant.city,
      delivery: merchant.delivery,
      payment: 'ON_DELIVERY',
      note: index === 0 ? 'Livraison le matin avant 11 h si possible.' : '',
      lines,
      total: orderTotal(lines),
      status,
      createdAt: createdAt.toISOString(),
      history,
    };
  });
}

// Demo conversations of the demo supplier: a question on a new order (not
// read yet), a finished exchange on the accepted order, and a merchant's
// question before buying. [from, hours ago, text]
function buildConversations({ now, orders, productList }) {
  const at = (hoursAgo) => new Date(now - hoursAgo * 60 * 60 * 1000).toISOString();
  const showcase = orders.filter((order) => order.supplierId === SHOWCASE_SUPPLIER).slice(-SHOWCASE_ORDERS.length);
  const [newOrder, , acceptedOrder] = showcase;
  const product = productList.find((item) => item.supplierId === SHOWCASE_SUPPLIER);
  const thread = (id, base, rows, readHoursAgo) => ({
    id,
    ...base,
    createdAt: at(rows[0][1]),
    messages: rows.map(([from, hoursAgo, body], index) => ({
      id: `${id}-m${index + 1}`,
      from,
      authorId: from === 'supplier' ? `u-s-${SHOWCASE_SUPPLIER}` : base.merchantId,
      body,
      at: at(hoursAgo),
    })),
    lastReadAt: { merchant: at(rows[rows.length - 1][1]), ...(readHoursAgo !== undefined && { supplier: at(readHoursAgo) }) },
  });
  return [
    thread(
      'conv-demo-order-new',
      { type: 'ORDER', orderId: newOrder.id, supplierId: SHOWCASE_SUPPLIER, merchantId: newOrder.merchantId },
      [['merchant', 2, 'Bonjour, pouvez-vous livrer avant jeudi ? Notre stock est presque vide. Merci !']]
    ),
    thread(
      'conv-demo-order-accepted',
      { type: 'ORDER', orderId: acceptedOrder.id, supplierId: SHOWCASE_SUPPLIER, merchantId: acceptedOrder.merchantId },
      [
        ['merchant', 27, 'Merci d’avoir accepté. La livraison est possible le matin ?'],
        ['supplier', 26, 'Oui, entre 8 h et 11 h. Le chauffeur vous appellera la veille.'],
        ['merchant', 25, 'Parfait, merci beaucoup.'],
      ],
      24
    ),
    thread(
      'conv-demo-inquiry',
      { type: 'INQUIRY', supplierId: SHOWCASE_SUPPLIER, merchantId: 'u-m-03', productId: product.id },
      [['merchant', 30, `Bonjour, quel serait votre meilleur prix pour 50 ${pluralUnit(product.unit)} ? Livrez-vous à Fès ?`]]
    ),
  ];
}

/** A fresh demo database. `now` pins the dates (tests). */
export function createSeed(now = new Date()) {
  const nowMs = now.getTime();
  const at = (daysAgo) => new Date(nowMs - daysAgo * DAY).toISOString();
  const random = createRandom(2026);

  const supplierList = buildSuppliers(at);
  const users = buildUsers(at, supplierList);
  const categoryList = categories.map(({ icon, photo, slug, ...category }) => ({ ...category, id: slug, slug, createdAt: at(420) }));
  const published = products.map((product) => ({
    ...product,
    status: 'PUBLISHED',
    rejectionReason: null,
    history: [{ status: 'PUBLISHED', at: new Date(product.createdAt).toISOString() }],
  }));
  const submitted = productSubmissions.map(({ daysAgo, decidedDaysAgo, rejectionReason, ...product }) => ({
    ...product,
    rating: 0,
    reviewCount: 0,
    sales: 0,
    featured: false,
    rejectionReason: rejectionReason ?? null,
    createdAt: at(daysAgo),
    history: [
      { status: 'PENDING', at: at(daysAgo) },
      ...(product.status === 'REJECTED' ? [{ status: 'REJECTED', at: at(decidedDaysAgo), reason: rejectionReason }] : []),
    ],
  }));
  const productList = [...published, ...submitted];

  const start = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1), 1).getTime();
  // Orders only contain products that were on sale.
  const randomOrders = buildOrders({ random, now: nowMs, start, supplierList, users, productList: published });
  const orders = [...randomOrders, ...buildShowcaseOrders({ now: nowMs, users, productList: published, firstIndex: randomOrders.length })];

  const notifications = supplierList
    .filter((supplier) => supplier.status === 'PENDING')
    .map((supplier) => ({
      id: `n-request-${supplier.id}`,
      recipient: 'admin',
      type: 'SUPPLIER_REQUEST',
      title: 'Nouvelle demande fournisseur',
      message: `${supplier.name} (${supplier.city}) demande à vendre sur SoukPro.`,
      supplierId: supplier.id,
      read: false,
      createdAt: supplier.createdAt,
    }))
    .concat(
      submitted
        .filter((product) => product.status === 'PENDING')
        .map((product) => ({
          id: `n-product-${product.id}`,
          recipient: 'admin',
          type: 'PRODUCT_REVIEW',
          title: 'Nouveau produit à valider',
          message: `${supplierList.find((supplier) => supplier.id === product.supplierId).name} propose « ${product.name} ».`,
          productId: product.id,
          read: false,
          createdAt: product.createdAt,
        }))
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const conversations = buildConversations({ now: nowMs, orders, productList: published });
  const messageNotifications = conversations
    .filter((conversation) => !conversation.lastReadAt.supplier)
    .map((conversation) => ({
      id: `n-${conversation.id}`,
      recipient: `u-s-${SHOWCASE_SUPPLIER}`,
      type: 'MESSAGE',
      title: `Message de ${users.find((user) => user.id === conversation.merchantId).businessName}`,
      message: conversation.messages[conversation.messages.length - 1].body,
      conversationId: conversation.id,
      ...(conversation.orderId && { orderId: conversation.orderId }),
      read: false,
      createdAt: conversation.messages[conversation.messages.length - 1].at,
    }));

  return {
    seededAt: now.toISOString(),
    users,
    suppliers: supplierList,
    categories: categoryList,
    products: productList,
    orders,
    conversations,
    notifications: [...messageNotifications, ...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}
