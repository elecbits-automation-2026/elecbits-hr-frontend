/** me endpoints, relative to API_BASE_URL (`/api/v1`). */
export const ME_ENDPOINTS = {
  me: '/me',
  salary: '/me/salary',
  assets: '/me/assets',
  team: '/me/team',
  myTeam: '/me/my-team',
  exit: '/me/exit',
} as const;
