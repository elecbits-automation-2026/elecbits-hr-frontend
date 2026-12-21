import { useMutation } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import type { ClaimInfo } from '@typeDefs/services/api/employees.api.service.type';

/** Issues a new claim link for an unclaimed record; the old link stops working. */
export const useIssueClaimLink = ({
  onSuccess,
}: { onSuccess?: (claim: ClaimInfo, employeeId: string) => void } = {}) => {
  const m = useMutation({
    mutationFn: employeesApi.issueClaimLink,
    onSuccess: (claim, employeeId) => onSuccess?.(claim, employeeId),
  });
  return {
    issueClaimLink: m.mutate,
    isIssuingClaimLink: m.isPending,
    issueClaimLinkError: m.error,
  };
};
