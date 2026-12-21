import { useMutation } from '@tanstack/react-query';

import * as probationApi from '@services/api/probation.api.service';
import { saveFile } from '@utils/download';

/** Downloads a review's confirmation letter. */
export const useProbationLetter = () => {
  const m = useMutation({
    mutationFn: (reviewId: string) => probationApi.letterPdf(reviewId).then(saveFile),
  });
  return {
    downloadLetter: m.mutate,
    isDownloadingLetter: m.isPending,
    downloadLetterError: m.error,
  };
};
