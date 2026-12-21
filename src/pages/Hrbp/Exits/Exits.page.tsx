import { useState } from 'react';

import type { Exit, ExitStatus } from '@typeDefs/services/api/exits.api.service.type';
import ExitCard from '@components/Common/Exits/ExitCard.component';
import {
  EXIT_STATUS_CLASS,
  EXIT_STATUS_LABELS,
  addDays,
  isoToday,
  longDay,
} from '@constants/Common/exits.constants';
import { apiErrorMessage } from '@utils/apiError';
import { holds } from '@utils/sections';
import {
  PrimaryButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import Drawer from '@components/Common/Drawer.component';
import InputField from '@components/Common/Form/InputField.component';
import RadioField from '@components/Common/Form/RadioField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import { DetailSkeleton, ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { useTerminateEmployee } from '@hooks/Hrbp/Exits/mutation/useTerminateEmployee.hook';
import { useExit } from '@hooks/Hrbp/Exits/query/useExit.hook';
import { useExits } from '@hooks/Hrbp/Exits/query/useExits.hook';
import { useRefreshExits } from '@hooks/Hrbp/Exits/query/useRefreshExits.hook';
import { useEmployees } from '@hooks/Hrbp/People/query/useEmployees.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import type { Tab } from '@typeDefs/pages/Hrbp/Exits/Exits.page.type';
const TAB_LABELS: Record<Tab, string> = {
  submitted: 'Waiting for HR',
  accepted: 'Serving notice',
  relieved: 'Left, F&F pending',
  closed: 'Closed',
};
const inTab = (t: Tab, s: ExitStatus) =>
  t === 'closed' ? !['submitted', 'accepted', 'relieved'].includes(s) : s === t;

/** The focus look this page's fields add on top of the shared field look. */
const input = 'focus:border-brand-500 focus:outline-none';
/** The compact button size this page uses. */
const compact = 'px-3 py-1.5 disabled:opacity-40';

/** HR ends someone's employment: serve the notice, or leave earlier with it paid in lieu. */
const TerminateModal = ({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (e: Exit) => void;
}) => {
  const { employees: people } = useEmployees();
  const [employeeId, setEmployeeId] = useState('');
  const [mode, setMode] = useState<'serve' | 'pay_in_lieu'>('serve');
  const [lastDay, setLastDay] = useState('');
  const [reason, setReason] = useState('');
  const person = people?.find((p) => p.id === employeeId);
  const notice = person?.noticeDays ?? 0;
  const { terminate, isTerminating, terminateError } = useTerminateEmployee();
  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-lg space-y-3 rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>Start a termination</h2>
        <SelectField
          aria-label='Employee'
          value={employeeId}
          onChange={(e) => {
            setEmployeeId(e.target.value);
            const p = people?.find((x) => x.id === e.target.value);
            setLastDay(addDays(isoToday(), p?.noticeDays ?? 0));
          }}
          selectClassName={input}
          placeholder='Who?'
        >
          {people
            ?.filter((p) => p.status === 'active')
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.employeeCode}
              </option>
            ))}
        </SelectField>
        {person && (
          <p className='text-xs text-slate-500'>
            Notice on record: {notice} days, serving it means a last day on or after{' '}
            {longDay(addDays(isoToday(), notice))}.
          </p>
        )}
        <div className='flex gap-4 text-sm text-slate-700'>
          <RadioField
            label='Serve the notice'
            checked={mode === 'serve'}
            onChange={() => setMode('serve')}
            className='items-center gap-1.5'
          />
          <RadioField
            label='Leave earlier, pay the notice in lieu'
            checked={mode === 'pay_in_lieu'}
            onChange={() => setMode('pay_in_lieu')}
            className='items-center gap-1.5'
          />
        </div>
        <InputField
          label='Last working day'
          type='date'
          min={isoToday()}
          value={lastDay}
          onChange={(e) => setLastDay(e.target.value)}
          inputClassName={`${input} max-w-xs`}
        />
        <TextareaField
          aria-label='Reason'
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder='Reason (they see this)'
          textareaClassName={input}
        />
        {terminateError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(terminateError)}</p>
        )}
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose} className={compact}>
            Cancel
          </SecondaryButton>
          <PrimaryButton
            disabled={!employeeId || !lastDay || reason.trim().length < 10}
            loading={isTerminating}
            onClick={() =>
              terminate(
                { employeeId, reason: reason.trim(), mode, lastWorkingDay: lastDay },
                { onSuccess: onDone },
              )
            }
            className={compact}
          >
            Start termination
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

/**
 * HR → Exits: every resignation and termination by stage. HR accepts and
 * clears; OPS clears assets on the last day; payroll adds recovery lines,
 * each sees the actions the server allows them in the drawer.
 */
const ExitsPage = () => {
  const [tab, setTab] = useState<Tab>('submitted');
  const [openId, setOpenId] = useState<string | null>(null);
  const [terminating, setTerminating] = useState(false);
  const { me } = useMe(60_000);
  const { exits, isLoadingExits, exitsError } = useExits();
  const { exit: openExit, isLoadingExit, exitError } = useExit(openId);
  const refresh = useRefreshExits(openId);
  const rows = (exits ?? []).filter((x) => inTab(tab, x.status));
  const isHr = !!me && holds(me, PERMISSIONS.EXIT.TERMINATE);

  return (
    <div className='w-full max-w-5xl space-y-4'>
      <div className='flex flex-wrap items-end justify-between gap-2'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-800'>Exits</h1>
          <p className='text-sm text-slate-500'>
            Resignations and terminations. HR accepts and fixes the last day; HR, the manager and
            OPS clear; the full & final rides the next monthly payroll run.
          </p>
        </div>
        {isHr && (
          <SecondaryButton onClick={() => setTerminating(true)} className={compact}>
            Start a termination
          </SecondaryButton>
        )}
      </div>
      <PageTabs
        tabs={(Object.keys(TAB_LABELS) as Tab[]).map((t) => ({
          key: t,
          label: TAB_LABELS[t],
          count:
            t === 'closed' ? undefined : (exits ?? []).filter((x) => inTab(t, x.status)).length,
        }))}
        active={tab}
        onChange={setTab}
      />
      {isLoadingExits && <ListSkeleton label='Loading exits' />}
      {exitsError && <p className='text-sm text-red-600'>{apiErrorMessage(exitsError)}</p>}
      {exits && rows.length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500'>
          Nothing here.
        </p>
      )}
      {rows.length > 0 && (
        <ul className='divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white'>
          {rows.map((x) => {
            const done = x.clearances.filter((c) => c.clearedAt).length;
            return (
              <li key={x.id}>
                <RowButton
                  onClick={() => setOpenId(x.id)}
                  className='flex w-full flex-wrap items-center justify-start gap-2 rounded-none px-4 py-3 text-left whitespace-normal hover:bg-slate-50'
                >
                  <span className='font-medium text-slate-800'>{x.employee.name}</span>
                  <span className='text-xs text-slate-500'>
                    {x.kind === 'resignation' ? 'Resignation' : 'Termination'}
                    {x.employee.department ? ` · ${x.employee.department}` : ''}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${EXIT_STATUS_CLASS[x.status]}`}
                  >
                    {EXIT_STATUS_LABELS[x.status]}
                  </span>
                  <span className='ml-auto text-xs text-slate-500'>
                    Last day{' '}
                    {longDay(x.status === 'submitted' ? x.proposedLastDay : x.lastWorkingDay)} ·{' '}
                    {done}/4 cleared
                    {x.can.clear.length > 0 ? ' · your clearance pending' : ''}
                  </span>
                </RowButton>
              </li>
            );
          })}
        </ul>
      )}

      {terminating && (
        <TerminateModal
          onClose={() => setTerminating(false)}
          onDone={(e) => {
            setTerminating(false);
            setTab('accepted');
            refresh(e);
            setOpenId(e.id);
          }}
        />
      )}
      {openId && (
        <Drawer title={openExit?.employee.name ?? 'Exit'} onClose={() => setOpenId(null)}>
          {isLoadingExit && <DetailSkeleton label='Loading exit' />}
          {exitError && <p className='text-sm text-red-600'>{apiErrorMessage(exitError)}</p>}
          {openExit && <ExitCard key={openExit.id} exit={openExit} onChanged={refresh} />}
        </Drawer>
      )}
    </div>
  );
};

export default ExitsPage;
