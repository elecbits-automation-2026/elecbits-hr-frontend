import { useMutation } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';

/** Reissues an unclaimed record's single-use invite link (the old one stops working). */
export const useIssueClaimLink = () => {
  const m = useMutation({ mutationFn: employeesApi.issueClaimLink });
  return { issueClaimLink: m.mutate, isIssuingClaimLink: m.isPending, claimLinkError: m.error };
};
