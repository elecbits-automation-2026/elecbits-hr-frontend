import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as probationApi from '@services/api/probation.api.service';

/** Probation reviews the caller can see (RM on My team, HR on People). */
export const useProbationReviews = () => {
  const q = useQuery({ queryKey: queryKeys.probation(), queryFn: probationApi.list });
  return { probationReviews: q.data, probationReviewsError: q.error };
};
