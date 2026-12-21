import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import type { Category, Draft } from '@typeDefs/pages/Ops/Setup/OpsSetup.page.type';

/** Add a category, or save `cat`; the answer is the new setup, and the form options reload. */
export const useSaveCategory = (
  cat: Category | undefined,
  options: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (d: Draft) => (cat ? opsApi.updateCategory(cat.id, d) : opsApi.createCategory(d)),
    onSuccess: (s) => {
      queryClient.setQueryData(queryKeys.opsSetup(), s);
      queryClient.invalidateQueries({ queryKey: queryKeys.opsOptions() });
      options.onSuccess?.();
    },
  });
  return { saveCategory: m.mutate, isSavingCategory: m.isPending, saveCategoryError: m.error };
};
