import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  ReturnAnswer,
  ReturnTarget,
} from '@typeDefs/hooks/Employee/Assets/useAnswerReturn.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as opsApi from '@services/api/ops.api.service';

/**
 * "Is it back?" for one lent item or gate pass: back, or still out with a new date and why.
 * Refreshes my assets either way.
 */
export const useAnswerReturn = (target: ReturnTarget) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (v: ReturnAnswer): Promise<unknown> => {
      if (v.what === 'back') {
        return target.kind === 'loan' ? opsApi.loanBack(target.id) : opsApi.passBack(target.id);
      }
      return target.kind === 'loan'
        ? opsApi.loanExtend(target.id, v.input)
        : opsApi.passExtend(target.id, v.input);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myAssets() }),
  });
  return {
    answerReturn: m.mutate,
    isAnsweringReturn: m.isPending,
    answerReturnError: m.error,
  };
};
