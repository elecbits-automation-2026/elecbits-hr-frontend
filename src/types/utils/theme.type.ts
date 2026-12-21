/**
 * Light / dark theme (learner, 2026-11-16). The choice is per browser:
 * 'system' follows the OS setting (and keeps following it), 'light' and
 * 'dark' pin it. index.html applies it before the first paint so a dark page
 * never flashes white; index.css holds the colours.
 */
export type ThemeChoice = 'system' | 'light' | 'dark';
