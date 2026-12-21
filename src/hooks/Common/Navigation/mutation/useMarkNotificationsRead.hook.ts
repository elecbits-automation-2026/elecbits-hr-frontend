import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as notificationsApi from '@services/api/notifications.api.service';

/** Mark one notification read, or all of them; both reset the badge and reload the list. */
export const useMarkNotificationsRead = () => {
  const queryClient = useQueryClient();
  const refresh = (unread: number) => {
    queryClient.setQueryData(queryKeys.notifications('count'), unread);
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications('list') });
  };
  const one = useMutation({ mutationFn: notificationsApi.markRead, onSuccess: refresh });
  const all = useMutation({ mutationFn: notificationsApi.markAllRead, onSuccess: refresh });
  return {
    markNotificationRead: one.mutate,
    markAllNotificationsRead: all.mutate,
    isMarkingAllRead: all.isPending,
  };
};
