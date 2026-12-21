import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as notificationsApi from '@services/api/notifications.api.service';

/** The unread badge count, polled every minute. */
export const useUnreadNotificationCount = () => {
  const q = useQuery({
    queryKey: queryKeys.notifications('count'),
    queryFn: notificationsApi.unreadCount,
    refetchInterval: 60_000,
  });
  return { unreadCount: q.data };
};

/** The latest 20 notifications, loaded only while the panel is open. */
export const useNotificationList = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.notifications('list'),
    queryFn: () => notificationsApi.list(20),
    enabled,
  });
  return {
    notifications: q.data,
    isLoadingNotifications: q.isLoading,
    notificationsError: q.error,
  };
};
