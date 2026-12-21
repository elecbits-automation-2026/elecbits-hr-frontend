import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as pipApi from '@services/api/pip.api.service';

/** HR: the PIPs of everyone they reach. */
export const usePipQueue = () => {
  const q = useQuery({ queryKey: queryKeys.pips('queue'), queryFn: () => pipApi.list() });
  return { pipQueue: q.data, pipQueueError: q.error };
};
