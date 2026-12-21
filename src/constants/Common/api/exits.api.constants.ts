/** exits endpoints, relative to API_BASE_URL (`/api/v1`). */
export const EXITS_ENDPOINTS = {
  exits: '/exits',
  mine: '/exits/mine',
  team: '/exits/team',
  byId: (id: string | number) => `/exits/${id}`,
  resign: '/exits/resign',
  terminate: '/exits/terminate',
  withdraw: (id: string | number) => `/exits/${id}/withdraw`,
  acknowledge: (id: string | number) => `/exits/${id}/acknowledge`,
  accept: (id: string | number) => `/exits/${id}/accept`,
  cancel: (id: string | number) => `/exits/${id}/cancel`,
  clear: (id: string | number) => `/exits/${id}/clear`,
  interview: (id: string | number) => `/exits/${id}/interview`,
  lettersItem: (id: string | number, which: string | number) => `/exits/${id}/letters/${which}`,
  exitsStatement: (id: string | number) => `/payroll/exits/${id}/statement`,
  exitsRecoveries: (id: string | number) => `/payroll/exits/${id}/recoveries`,
  exitsRecoveriesItem: (id: string | number, recoveryId: string | number) =>
    `/payroll/exits/${id}/recoveries/${recoveryId}`,
} as const;
