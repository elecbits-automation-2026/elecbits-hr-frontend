import { useMutation } from '@tanstack/react-query';

import * as emailApi from '@services/api/email.api.service';

/** Sends a test email to the signed-in admin, even with the switch off. */
export const useSendTestEmail = () => {
  const m = useMutation({ mutationFn: emailApi.sendTest });
  return {
    sendTestEmail: m.mutate,
    isSendingTestEmail: m.isPending,
    testEmailResult: m.data,
    testEmailError: m.error,
  };
};
