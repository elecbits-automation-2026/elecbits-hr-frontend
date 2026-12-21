import { useQuery } from '@tanstack/react-query';

import * as feedbackApi from '@services/api/feedback.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Notes sent to one person. */
export const usePersonNotes = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.personNotes(employeeId),
    queryFn: () => feedbackApi.about(employeeId),
  });
  return { notes: q.data, notesError: q.error };
};
