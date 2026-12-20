// Mock catalogue service: no backend yet. Functions return Promises shaped
// like the future API (Spring Boot) so callers will not change when real
// endpoints replace these mocks.
import { categoryFamilies } from 'data/selectors';

const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 450;

const respond = (value) =>
  LATENCY_MS ? new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS)) : Promise.resolve(value);

/** GET /categories?grouped=true → families with their categories and counts. */
export function fetchCategoryFamilies() {
  return respond(categoryFamilies);
}
