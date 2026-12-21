import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as emailApi from '@services/api/email.api.service';

/** The email switch, sender, queue counts and recent failures. */
export const useEmailStatus = () => {
  const q = useQuery({ queryKey: queryKeys.adminEmail(), queryFn: emailApi.status });
  return { emailStatus: q.data, emailStatusError: q.error };
};
