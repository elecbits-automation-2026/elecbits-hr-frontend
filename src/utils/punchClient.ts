/**
 * Which kind of client is punching (user decision 2026-12-10, like Keka):
 *  - 'app'            — the installed app (home-screen icon) on a phone: geofenced;
 *  - 'mobile_browser' — a phone's browser tab: punching is refused, use the app;
 *  - 'web'            — a laptop/desktop (browser or installed): no location,
 *                       needs a remote-work request for the day, flagged "Web".
 * The server re-checks the user agent; this is the browser's own claim.
 */
export type PunchClient = 'web' | 'app' | 'mobile_browser';

const isPhoneOrTablet = (): boolean => {
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (uaData?.mobile) return true;
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true;
  // iPadOS asks for desktop sites and reports itself as a Mac with touch.
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
};

/** Opened from the home-screen icon (Android and iOS), not a browser tab. */
const isInstalledApp = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const punchClient = (): PunchClient => {
  if (!isPhoneOrTablet()) return 'web';
  return isInstalledApp() ? 'app' : 'mobile_browser';
};

/** How to add the app to the home screen, for the phone-browser notice. */
export const installHint = (): string =>
  /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
    ? 'In Safari tap Share, then “Add to Home Screen”.'
    : 'In Chrome tap the ⋮ menu, then “Install app” or “Add to Home screen”.';
