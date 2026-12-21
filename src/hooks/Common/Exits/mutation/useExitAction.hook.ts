import { useMutation } from '@tanstack/react-query';

import type { Exit } from '@typeDefs/services/api/exits.api.service.type';

/** Runs one exit step (clear, accept, acknowledge, cancel) and hands back the updated exit. */
export const useExitAction = (onDone: (e: Exit) => void) => {
  const m = useMutation({
    mutationFn: (fn: () => Promise<Exit>) => fn(),
    onSuccess: onDone,
  });
  return {
    runExitAction: m.mutate,
    isRunningExitAction: m.isPending,
    exitActionError: m.error,
  };
};
