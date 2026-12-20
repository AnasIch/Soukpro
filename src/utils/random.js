// Deterministic pseudo-random numbers (mulberry32), so generated demo data
// is the same on every first load and in tests.

export function createRandom(seed = 1) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const pick = (list) => list[Math.floor(next() * list.length)];
  /** `weights`: { value: weight }; returns one key, weighted. */
  const weighted = (weights) => {
    const entries = Object.entries(weights);
    let roll = next() * entries.reduce((sum, [, weight]) => sum + weight, 0);
    for (const [value, weight] of entries) {
      roll -= weight;
      if (roll < 0) return value;
    }
    return entries[entries.length - 1][0];
  };
  const sample = (list, count) => {
    const copy = [...list];
    const result = [];
    while (copy.length && result.length < count) result.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
    return result;
  };
  return { next, int, pick, weighted, sample };
}
