import {
  canApplySupplierAction,
  canDeleteCategory,
  computeRevenue,
  isProductPublic,
  nextSupplierStatus,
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
