import { useMutation } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';

/** HR starts a termination; the caller refreshes the exits it shows. */
export const useTerminateEmployee = () => {
  const m = useMutation({ mutationFn: exitsApi.terminate });
  return { terminate: m.mutate, isTerminating: m.isPending, terminateError: m.error };
};
