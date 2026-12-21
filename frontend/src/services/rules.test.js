import {
  canApplySupplierAction,
  cleanProductValues,
  canDeleteCategory,
  computeRevenue,
  isProductPublic,
  needsReview,
  nextOrderStatus,
  nextSupplierStatus,
  orderActionsFor,
  orderTotal,
  summarizeOrders,
  suspensionBlockReason,
  validateCategoryName,
} from './rules';

describe('supplier status transitions', () => {
  test.each([
    ['PENDING', 'approve', 'APPROVED'],
    ['PENDING', 'reject', 'REJECTED'],
    ['APPROVED', 'suspend', 'SUSPENDED'],
    ['SUSPENDED', 'reactivate', 'APPROVED'],
  ])('%s + %s → %s', (from, action, to) => {
    expect(nextSupplierStatus(from, action, { reason: 'Documents manquants' })).toBe(to);
  });

  test.each([
    ['APPROVED', 'approve'],
    ['REJECTED', 'approve'],
    ['PENDING', 'suspend'],
    ['REJECTED', 'reactivate'],
    ['SUSPENDED', 'reject'],
  ])('refuses %s + %s', (from, action) => {
    expect(canApplySupplierAction(from, action)).toBe(false);
    expect(() => nextSupplierStatus(from, action, { reason: 'x' })).toThrow(expect.objectContaining({ code: 'invalid_transition' }));
  });

  test('a rejection needs a reason', () => {
    expect(() => nextSupplierStatus('PENDING', 'reject', { reason: '   ' })).toThrow(expect.objectContaining({ code: 'validation' }));
  });
});

test('only published products of approved suppliers are public', () => {
  const product = { status: 'PUBLISHED' };
  expect(isProductPublic(product, { status: 'APPROVED' })).toBe(true);
  ['PENDING', 'REJECTED', 'SUSPENDED'].forEach((status) => expect(isProductPublic(product, { status })).toBe(false));
  expect(isProductPublic({ status: 'DRAFT' }, { status: 'APPROVED' })).toBe(false);
  expect(isProductPublic(product, undefined)).toBe(false);
});

describe('revenue', () => {
  const orders = ['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'DELIVERED', 'REFUSED', 'CANCELLED'].map(
    (status, index) => ({ status, total: 100 * (index + 1) })
  );

  test('counts delivered orders only', () => {
    expect(computeRevenue(orders)).toBe(500 + 600);
  });

  test('groups orders by business status', () => {
    expect(summarizeOrders(orders)).toEqual({ total: 8, pending: 1, inProgress: 3, delivered: 2, closed: 2, revenue: 1100 });
  });

  test('an order total is the sum of its lines', () => {
    expect(orderTotal([{ quantity: 3, unitPrice: 19.99 }, { quantity: 10, unitPrice: 4.5 }])).toBe(104.97);
  });
});

describe('category rules', () => {
  const categories = [
    { id: 'epices', name: 'Épices & Conserves' },
    { id: 'boissons', name: 'Boissons' },
  ];

  test('names are unique, ignoring case, accents and spaces', () => {
    expect(validateCategoryName('  epices   &  conserves ', categories)).toBe('Une catégorie porte déjà ce nom.');
    expect(validateCategoryName('BOISSONS', categories)).not.toBe('');
    expect(validateCategoryName('Boissons', categories, 'boissons')).toBe('');
    expect(validateCategoryName('Surgelés', categories)).toBe('');
    expect(validateCategoryName('x', categories)).not.toBe('');
  });

  test('a category with products cannot be deleted', () => {
    const products = [{ category: 'epices' }];
    expect(canDeleteCategory('epices', products)).toBe(false);
    expect(canDeleteCategory('boissons', products)).toBe(true);
  });
});

describe('account suspension', () => {
  const admin = { id: 'a1', role: 'admin' };

  test('an admin cannot suspend themself or another admin', () => {
    expect(suspensionBlockReason(admin, admin)).toMatch(/propre compte/);
    expect(suspensionBlockReason(admin, { id: 'a2', role: 'admin' })).toMatch(/administrateur/);
  });

  test('an admin can suspend a merchant; nobody else can', () => {
    const merchant = { id: 'm1', role: 'commercant' };
    expect(suspensionBlockReason(admin, merchant)).toBe('');
    expect(suspensionBlockReason({ id: 'm2', role: 'commercant' }, merchant)).not.toBe('');
  });
});

describe('product moderation', () => {
  const { nextProductStatus, isProductPublic } = require('./rules');
  const approved = { status: 'APPROVED' };

  test('a pending product is approved or rejected with a reason', () => {
    expect(nextProductStatus('PENDING', 'approve')).toBe('PUBLISHED');
    expect(nextProductStatus('PENDING', 'reject', { reason: 'Photo floue' })).toBe('REJECTED');
    expect(() => nextProductStatus('PENDING', 'reject', { reason: '  ' })).toThrow('Indiquez le motif du refus.');
    expect(() => nextProductStatus('PUBLISHED', 'reject', { reason: 'x' })).toThrow('Ce produit a déjà été traité.');
  });

  test('only published products appear on the site', () => {
    expect(isProductPublic({ status: 'PENDING' }, approved)).toBe(false);
    expect(isProductPublic({ status: 'REJECTED' }, approved)).toBe(false);
    expect(isProductPublic({ status: 'PUBLISHED' }, approved)).toBe(true);
  });
});

describe('supplier order actions', () => {
  test.each([
    ['PENDING', 'accept', 'ACCEPTED'],
    ['PENDING', 'refuse', 'REFUSED'],
    ['ACCEPTED', 'prepare', 'PREPARING'],
    ['PREPARING', 'ship', 'SHIPPED'],
    ['SHIPPED', 'deliver', 'DELIVERED'],
    ['ACCEPTED', 'cancel', 'CANCELLED'],
    ['PREPARING', 'cancel', 'CANCELLED'],
  ])('%s + %s → %s', (from, action, to) => {
    expect(nextOrderStatus(from, action, { reason: 'Rupture de stock' })).toBe(to);
  });

  test('no skipping steps, no going back, no cancelling a shipped order', () => {
    expect(() => nextOrderStatus('PENDING', 'ship')).toThrow(expect.objectContaining({ code: 'invalid_transition' }));
    expect(() => nextOrderStatus('DELIVERED', 'prepare')).toThrow(expect.objectContaining({ code: 'invalid_transition' }));
    expect(() => nextOrderStatus('SHIPPED', 'cancel', { reason: 'Trop tard' })).toThrow(expect.objectContaining({ code: 'invalid_transition' }));
    expect(orderActionsFor('PENDING')).toEqual(['accept', 'refuse']);
    expect(orderActionsFor('CANCELLED')).toEqual([]);
  });

  test('refusing or cancelling needs a reason', () => {
    expect(() => nextOrderStatus('PENDING', 'refuse', { reason: ' ' })).toThrow(expect.objectContaining({ code: 'validation' }));
  });
});

describe('supplier product edits', () => {
  const product = { name: 'Thé vert', category: 'the', brand: 'Atay', unit: 'kg', price: 90, minQuantity: 10, stock: 'in_stock', photo: 'p', alt: 'Thé' };

  test('price, minimum and stock do not need a new validation', () => {
    expect(needsReview(product, { ...product, price: 95, minQuantity: 20, stock: 'low' })).toBe(false);
  });

  test('name, category or photo do', () => {
    expect(needsReview(product, { ...product, name: 'Thé vert bio' })).toBe(true);
    expect(needsReview(product, { ...product, category: 'epices' })).toBe(true);
    expect(needsReview(product, { ...product, photo: 'q' })).toBe(true);
  });
});

test('cleaning a product keeps the non-breaking spaces of its name', () => {
  const name = 'Huile d’olive\u00a0– bidon 5\u00a0L';
  const clean = cleanProductValues(
    { name: `  ${name} `, category: 'huiles', unit: 'bidon', price: '289', minQuantity: '10', stock: 'in_stock', photo: 'p' },
    [{ id: 'huiles' }]
  );
  expect(clean).toMatchObject({ name, price: 289, minQuantity: 10, alt: name });
});

test('an uploaded photo must be a light image', () => {
  const base = { name: 'Thé vert', category: 'the', unit: 'kg', price: 90, minQuantity: 10, stock: 'in_stock' };
  const categories = [{ id: 'the' }];
  expect(cleanProductValues({ ...base, photo: 'data:image/jpeg;base64,AAAA' }, categories).photo).toBe('data:image/jpeg;base64,AAAA');
  expect(() => cleanProductValues({ ...base, photo: 'data:text/html;base64,AAAA' }, categories)).toThrow(expect.objectContaining({ code: 'validation' }));
  expect(() => cleanProductValues({ ...base, photo: `data:image/jpeg;base64,${'A'.repeat(700000)}` }, categories)).toThrow(/trop lourde/);
});
