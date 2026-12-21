/** onboardingDetails endpoints, relative to API_BASE_URL (`/api/v1`). */
export const ONBOARDING_DETAILS_ENDPOINTS = {
  onboardingDetails: '/onboarding-details',
  /** One record: `me`, or an employee id. */
  record: (target: string) =>
    `/onboarding-details/${target === 'me' ? 'me' : encodeURIComponent(target)}`,
} as const;
