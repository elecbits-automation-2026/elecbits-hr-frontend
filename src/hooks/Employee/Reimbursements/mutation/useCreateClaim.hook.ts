import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import { apiErrorMessage } from '@utils/apiError';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import type { CreateClaimVars } from '@typeDefs/hooks/Employee/Reimbursements/useCreateClaim.hook.type';

/**
 * Raises a claim, then uploads its receipt. A failed upload still leaves the
 * claim saved, so the list reloads either way. `onCreated` runs before that
 * reload, as the form reset always has.
 */
export const useCreateClaim = (onCreated?: () => void) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ input, receipt }: CreateClaimVars) => {
      const claim = await reimbursementsApi.create(input);
      try {
        await reimbursementsApi.uploadReceipt(claim.id, receipt);
      } catch (err) {
        throw new Error(
          `The claim was saved but the receipt didn't upload (${apiErrorMessage(err)}). Attach it from the claim below, it can't be approved without one.`,
        );
      }
      return claim;
    },
    onSuccess: () => onCreated?.(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.myReimbursements() }),
  });
  return { createClaim: m.mutate, isCreatingClaim: m.isPending, createClaimError: m.error };
};
