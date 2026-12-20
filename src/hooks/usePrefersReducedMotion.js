import { REDUCED_MOTION_QUERY } from 'utils/motion';
import { useMediaQuery } from './useMediaQuery';

/** True while the user asks for reduced motion (OS setting); follows live changes. */
export function usePrefersReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}
