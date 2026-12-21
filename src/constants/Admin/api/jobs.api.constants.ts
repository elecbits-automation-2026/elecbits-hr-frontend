/** jobs endpoints, relative to API_BASE_URL (`/api/v1`). */
export const JOBS_ENDPOINTS = {
  jobs: '/admin/jobs',
  jobsRun: (name: string | number) => `/admin/jobs/${name}/run`,
} as const;
