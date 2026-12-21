import { useEffect, useState } from 'react';

import type { Policy } from '@typeDefs/services/api/policies.api.service.type';
import { LinkButton, SubtleLinkButton } from '@components/Common/Buttons/Buttons.component';
import { useRetirePolicy } from '@hooks/Hrbp/Policies/mutation/useRetirePolicy.hook';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Retire / Restore for one row. Retiring takes a second click within a few
 * seconds (the viewer has no confirm dialog to lean on, and this hides the
 * policy from everyone).
 */
const RetireButton = ({ policy }: { policy: Policy }) => {
  const [armed, setArmed] = useState(false);
  const { toggleRetired, isTogglingRetired, toggleRetiredError } = useRetirePolicy(policy);
  const change = () => toggleRetired(undefined, { onSuccess: () => setArmed(false) });
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  if (policy.retiredAt) {
    return (
      <LinkButton disabled={isTogglingRetired} onClick={change} className='text-xs hover:underline'>
        Restore
      </LinkButton>
    );
  }
  return (
    <SubtleLinkButton
      disabled={isTogglingRetired}
      onClick={() => (armed ? change() : setArmed(true))}
      title={toggleRetiredError ? apiErrorMessage(toggleRetiredError) : undefined}
      className={`text-xs hover:underline ${armed ? 'font-medium text-red-600 hover:text-red-600' : 'hover:text-slate-500'}`}
    >
      {armed ? 'Click again to retire' : 'Retire'}
    </SubtleLinkButton>
  );
};

export default RetireButton;
