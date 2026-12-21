import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  CreatePolicyInput,
  UpdatePolicyInput,
} from '@typeDefs/services/api/policies.api.service.type';
import type { SavePolicyInput } from '@typeDefs/hooks/Hrbp/Policies/useSavePolicy.hook.type';
import * as policiesApi from '@services/api/policies.api.service';
import { invalidatePolicies } from '@hooks/Hrbp/Policies/mutation/invalidatePolicies';

/** Creates or updates a policy, then stores its PDF when one was chosen. */
export const useSavePolicy = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ existing, draft, file }: SavePolicyInput) => {
      const common = {
        title: draft.title.trim(),
        category: draft.category,
        version: draft.version.trim(),
        ackRequired: draft.ackRequired,
      };
      if (existing) {
        const input: UpdatePolicyInput = {
          ...common,
          summary: draft.summary.trim() || null,
          docUrl: draft.docUrl.trim() || null,
          effectiveFrom: draft.effectiveFrom || null,
        };
        const updated = await policiesApi.update(existing.id, input);
        // Storing a PDF clears any external link server-side, our DB is
        // where the document lives from then on.
        return file ? policiesApi.uploadDocument(existing.id, file) : updated;
      }
      const input: CreatePolicyInput = {
        code: draft.code.trim(),
        ...common,
        ...(draft.summary.trim() ? { summary: draft.summary.trim() } : {}),
        ...(draft.docUrl.trim() ? { docUrl: draft.docUrl.trim() } : {}),
        ...(draft.effectiveFrom ? { effectiveFrom: draft.effectiveFrom } : {}),
      };
      const created = await policiesApi.create(input);
      return file ? policiesApi.uploadDocument(created.id, file) : created;
    },
    onSuccess: () => invalidatePolicies(queryClient),
  });
  return { savePolicy: m.mutate, isSavingPolicy: m.isPending, savePolicyError: m.error };
};
