/** Wire types for the notifications API (mirrors the backend Zod schemas field for field). */

/** One bell notification, always the caller's own. */
export interface AppNotification {
  id: string;
  /** Event key, e.g. 'policy.reack'. */
  type: string;
  title: string;
  body: string | null;
  /** In-app path to open on click. */
  link: string | null;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationList {
  items: AppNotification[];
  unreadCount: number;
}
