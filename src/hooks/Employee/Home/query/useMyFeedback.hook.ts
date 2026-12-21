import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as feedbackApi from '@services/api/feedback.api.service';

/** Notes my manager has sent me. */
export const useMyFeedback = () => {
  const q = useQuery({ queryKey: queryKeys.feedbackMine(), queryFn: feedbackApi.mine });
  return { myFeedback: q.data };
};
