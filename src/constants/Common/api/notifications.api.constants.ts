/** notifications endpoints, relative to API_BASE_URL (`/api/v1`). */
export const NOTIFICATIONS_ENDPOINTS = {
  notifications: '/notifications',
  unreadCount: '/notifications/unread-count',
  read: (id: string | number) => `/notifications/${id}/read`,
  readAll: '/notifications/read-all',
} as const;
