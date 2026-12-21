import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as careerApi from '@services/api/career.api.service';

/**
 * The roadmap conversation: ask for one (me), open one for a report, or close it as met or
 * closed. Each refreshes my card and the team rows.
 */
export const useCareerTrack = () => {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.myCareer() });
    queryClient.invalidateQueries({ queryKey: queryKeys.careerTeam() });
  };
  const request = useMutation({ mutationFn: careerApi.request, onSettled: invalidate });
  const open = useMutation({
    mutationFn: (employeeId: string) => careerApi.openTrack({ employeeId }),
    onSettled: invalidate,
  });
  const close = useMutation({
    mutationFn: ({ id, outcome }: { id: string; outcome: 'met' | 'closed' }) =>
      careerApi.closeTrack(id, { outcome }),
    onSettled: invalidate,
  });
  return {
    requestRoadmap: request.mutate,
    isRequestingRoadmap: request.isPending,
    requestRoadmapError: request.error,
    openTrack: open.mutate,
    isOpeningTrack: open.isPending,
    openTrackError: open.error,
    closeTrack: close.mutate,
    isClosingTrack: close.isPending,
    closeTrackError: close.error,
  };
};
