import { useState } from 'react';

import { SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import PipCard from '@components/Common/Pip/PipCard.component';
import StartPip from '@components/Common/Pip/StartPip.component';
import { useMyPips } from '@hooks/Common/Pip/query/useMyPips.hook';
import { usePersonPips } from '@hooks/Common/Pip/query/usePersonPips.hook';
import { usePipQueue } from '@hooks/Common/Pip/query/usePipQueue.hook';
import { useMyStore } from '@store/store';
import { apiErrorMessage } from '@utils/apiError';

const OPEN = new Set(['pending_hr', 'active']);

/**
 * One person's PIPs on their sheet. Their RM (or HR, when they have no RM)
 * may open one when none is running, the server says who, always their own
 * decision, never suggested by a score.
 */
export const PersonPips = ({ employeeId }: { employeeId: string }) => {
  const { pips, pipsError, canStartPip: canStart } = usePersonPips(employeeId);
  const [starting, setStarting] = useState(false);
  if (pipsError) return <p className='text-sm text-slate-500'>{apiErrorMessage(pipsError)}</p>;
  const list = pips ?? [];
  const open = list.some((p) => OPEN.has(p.status));
  return (
    <div className='space-y-3'>
      {canStart && !open && !starting && (
        <SecondaryButton
          onClick={() => setStarting(true)}
          className='px-3 py-1.5 font-medium text-slate-700'
        >
          Start a PIP
        </SecondaryButton>
      )}
      {starting && <StartPip employeeId={employeeId} onDone={() => setStarting(false)} />}
      {list.length === 0 && !starting && <p className='text-sm text-slate-500'>No PIP.</p>}
      {list.map((p) => (
        <PipCard key={p.id} pip={p} />
      ))}
    </div>
  );
};

/** My performance: the employee's own plan, to read. */
export const MyPips = () => {
  const me = useMyStore((s) => s.user?.employeeId);
  const { myPips } = useMyPips(me);
  const mine = (myPips ?? []).filter((p) => p.employee.id === me && p.status !== 'cancelled');
  if (mine.length === 0) return null;
  return (
    <section className='space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-5'>
      <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
        Performance improvement plan
      </h2>
      {mine.map((p) => (
        <PipCard key={p.id} pip={p} />
      ))}
    </section>
  );
};

/** HR: the plans running for the people they reach (for information, RMs run them). */
export const PipQueue = () => {
  const { pipQueue, pipQueueError } = usePipQueue();
  const running = (pipQueue ?? []).filter((p) => p.status === 'active');
  return (
    <section className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'>
      <h2 className='text-sm font-semibold text-slate-700'>
        Running performance improvement plans
      </h2>
      {pipQueueError && <p className='text-sm text-red-600'>{apiErrorMessage(pipQueueError)}</p>}
      {pipQueue && running.length === 0 && (
        <p className='text-sm text-slate-500'>No PIP is running.</p>
      )}
      {running.map((p) => (
        <PipCard key={p.id} pip={p} showPerson />
      ))}
    </section>
  );
};
