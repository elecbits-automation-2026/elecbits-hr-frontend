import type { NotificationList } from '@typeDefs/services/api/notifications.api.service.type';
import { NOTIFICATIONS_ENDPOINTS } from '@constants/Common/api/notifications.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * The bell, `me` scope only. Every mark-read call answers with the new unread
 * total so the badge updates without a second request.
 */

export const list = async (limit = 20): Promise<NotificationList> =>
  (await api.get<NotificationList>(NOTIFICATIONS_ENDPOINTS.notifications, { params: { limit } }))
    .data;

export const unreadCount = async (): Promise<number> =>
  (await api.get<{ unreadCount: number }>(NOTIFICATIONS_ENDPOINTS.unreadCount)).data.unreadCount;

export const markRead = async (id: string): Promise<number> =>
  (await api.post<{ unreadCount: number }>(NOTIFICATIONS_ENDPOINTS.read(id))).data.unreadCount;

export const markAllRead = async (): Promise<number> =>
  (await api.post<{ unreadCount: number }>(NOTIFICATIONS_ENDPOINTS.readAll)).data.unreadCount;
