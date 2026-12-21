/** email endpoints, relative to API_BASE_URL (`/api/v1`). */
export const EMAIL_ENDPOINTS = {
  email: '/admin/email',
  emailRetryFailed: '/admin/email/retry-failed',
  emailTest: '/admin/email/test',
} as const;
