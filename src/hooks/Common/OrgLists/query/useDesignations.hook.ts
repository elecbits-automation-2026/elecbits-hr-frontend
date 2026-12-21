import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as designationsApi from '@services/api/designations.api.service';

/** The HR-managed designations (GET /designations). */
export const useDesignations = () => {
  const q = useQuery({ queryKey: queryKeys.designations(), queryFn: designationsApi.list });
  return { designations: q.data };
};
