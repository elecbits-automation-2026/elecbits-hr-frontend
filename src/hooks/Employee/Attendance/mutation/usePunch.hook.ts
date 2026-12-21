import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';
import { bestPosition } from '@utils/geolocation';

/**
 * Where we are: the sharpest fresh fix within a few seconds (bestPosition).
 * Denied / unavailable / slow resolves to undefined, the punch is still
 * ATTEMPTED, but the server's geo policy rejects it (403 OUT_OF_OFFICE_RANGE,
 * naming the nearest zone and the distance) unless an approved remote
 * request covers the day. The accuracy goes too: a fix vaguer than the
 * org's limit comes back 422 LOCATION_TOO_VAGUE ("turn on GPS"). Phones
 * cold-starting GPS need a few seconds more, so the window is 8 s (it ends
 * early once the fix is within 30 m).
 */
const getPosition = async (): Promise<
  { lat: number; lng: number; accuracyM: number } | undefined
> => {
  const fix = await bestPosition(8000);
  return fix ? { lat: fix.lat, lng: fix.lng, accuracyM: fix.accuracyM } : undefined;
};

/** Check in and check out with the current position; both refresh my attendance. */
export const usePunch = () => {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.myAttendance() });
  };
  const checkIn = useMutation({
    mutationFn: async () => attendanceApi.checkIn(await getPosition()),
    onSuccess: refresh,
  });
  const checkOut = useMutation({
    mutationFn: async () => attendanceApi.checkOut(await getPosition()),
    onSuccess: refresh,
  });
  return {
    checkIn: checkIn.mutate,
    isCheckingIn: checkIn.isPending,
    checkInError: checkIn.error,
    checkOut: checkOut.mutate,
    isCheckingOut: checkOut.isPending,
    checkOutError: checkOut.error,
  };
};
