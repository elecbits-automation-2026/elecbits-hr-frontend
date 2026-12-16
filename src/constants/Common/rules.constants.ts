/**
 * Fixed operating rules — the backend enforces the same numbers
 * (shared/constants: CITATION_*). They used to be org
 * settings; they are deliberately not tunable.
 */
/** Shortest / longest R&R nomination citation, in characters. */
export const CITATION_MIN_LENGTH = 50;
export const CITATION_MAX_LENGTH = 500;
