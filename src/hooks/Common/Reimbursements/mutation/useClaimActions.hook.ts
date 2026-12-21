import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import type {
  ClaimInvalidate,
  DecideClaimVars,
} from '@typeDefs/hooks/Common/Reimbursements/useClaimActions.hook.type';
import { openFile } from '@utils/download';

/**
 * One claim's actions: decide (approve / decline with a reason), withdraw, upload a receipt,
 * open the receipt. Every change refreshes the `invalidate` keys the caller passes.
 */
export const useClaimActions = (claimId: string, invalidate: ClaimInvalidate) => {
  const queryClient = useQueryClient();
  const refresh = () => invalidate.forEach((k) => queryClient.invalidateQueries({ queryKey: k }));

  const decide = useMutation({
    mutationFn: ({ decision, reason }: DecideClaimVars) =>
      reimbursementsApi.decide(claimId, {
        decision,
        ...(decision === 'decline' ? { reason } : {}),
      }),
    onSuccess: refresh,
  });
  const cancel = useMutation({
    mutationFn: () => reimbursementsApi.cancel(claimId),
    onSuccess: refresh,
  });
  const upload = useMutation({
    mutationFn: (f: File) => reimbursementsApi.uploadReceipt(claimId, f),
    onSuccess: refresh,
  });
  const openReceipt = useMutation({
    mutationFn: () => reimbursementsApi.receiptFile(claimId).then(openFile),
  });

  return {
    decideClaim: decide.mutate,
    isDecidingClaim: decide.isPending,
    decideClaimError: decide.error,
    withdrawClaim: cancel.mutate,
    isWithdrawingClaim: cancel.isPending,
    withdrawClaimError: cancel.error,
    uploadReceipt: upload.mutate,
    isUploadingReceipt: upload.isPending,
    uploadReceiptError: upload.error,
    openReceipt: openReceipt.mutate,
    openReceiptError: openReceipt.error,
  };
};
