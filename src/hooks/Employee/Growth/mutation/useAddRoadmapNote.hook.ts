import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as careerApi from '@services/api/career.api.service';

/** Add a note to a report's open roadmap; refreshes that person's career card. */
export const useAddRoadmapNote = (trackId: string | undefined, employeeId: string | undefined) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (body: string) => careerApi.addNote(trackId!, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.personCareer(employeeId) });
    },
  });
  return { addNote: m.mutate, isAddingNote: m.isPending, addNoteError: m.error };
};
