/** privacy endpoints, relative to API_BASE_URL (`/api/v1`). */
export const PRIVACY_ENDPOINTS = {
  privacy: '/me/privacy',
  privacyAccept: '/me/privacy/accept',
  privacyRetention: '/admin/privacy/retention',
} as const;
