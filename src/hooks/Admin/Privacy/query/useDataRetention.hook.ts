import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as privacyApi from '@services/api/privacy.api.service';

/** The retention periods in force and what the purge would remove today. */
export const useDataRetention = () => {
  const q = useQuery({
    queryKey: queryKeys.adminPrivacyRetention(),
    queryFn: privacyApi.retention,
  });
  return { retention: q.data, retentionError: q.error };
};
