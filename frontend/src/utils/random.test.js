import { createRandom } from './random';

test('the same seed gives the same sequence', () => {
  const a = createRandom(42);
  const b = createRandom(42);
  expect([a.next(), a.int(1, 6), a.pick(['x', 'y', 'z'])]).toEqual([b.next(), b.int(1, 6), b.pick(['x', 'y', 'z'])]);
});

test('int stays within bounds and sample has no duplicates', () => {
  const random = createRandom(7);
  for (let i = 0; i < 200; i += 1) {
    const value = random.int(3, 5);
    expect(value).toBeGreaterThanOrEqual(3);
    expect(value).toBeLessThanOrEqual(5);
  }
  const picked = random.sample([1, 2, 3, 4, 5], 3);
  expect(new Set(picked).size).toBe(3);
});
