import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { Payslip, UpdatePayslipInput } from '@typeDefs/services/api/payroll.api.service.type';
import CompensationPanel from '@components/Pr/CompensationPanel.component';
import CorrectionModal from '@components/Pr/CorrectionModal.component';
import CorrectionsPanel from '@components/Pr/CorrectionsPanel.component';
import TdsCalculator from '@components/Pr/TdsCalculator.component';
import LoansPanel from '@components/Pr/LoansPanel.component';
import PayrollTrend from '@components/Pr/PayrollTrend.component';
import StatutoryPanel from '@components/Pr/StatutoryPanel.component';
import ReimbursementDesk from '@components/Common/Reimbursements/ReimbursementDesk.component';
import { PrimaryButton, TabButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import PayslipTable from '@pages/Pr/Payroll/PayslipTable.component';
import RunActions from '@pages/Pr/Payroll/RunActions.component';
import RunsTable from '@pages/Pr/Payroll/RunsTable.component';
import StatusBadge from '@pages/Pr/Payroll/StatusBadge.component';
import { currentMonth } from '@pages/Pr/Payroll/Payroll.data';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { usePayrollRun } from '@hooks/Pr/Payroll/query/usePayrollRun.hook';
import { usePayrollRuns } from '@hooks/Pr/Payroll/query/usePayrollRuns.hook';
import { useCreatePayrollRun } from '@hooks/Pr/Payroll/mutation/useCreatePayrollRun.hook';
import { useDeletePayrollRun } from '@hooks/Pr/Payroll/mutation/useDeletePayrollRun.hook';
import { useFinalizePayrollRun } from '@hooks/Pr/Payroll/mutation/useFinalizePayrollRun.hook';
import { useMarkPayrollRunPaid } from '@hooks/Pr/Payroll/mutation/useMarkPayrollRunPaid.hook';
import { useRegeneratePayrollRun } from '@hooks/Pr/Payroll/mutation/useRegeneratePayrollRun.hook';
import { useUpdatePayslip } from '@hooks/Pr/Payroll/mutation/useUpdatePayslip.hook';
import { apiErrorMessage } from '@utils/apiError';
import { tabsFor } from '@utils/sections';
import type { PayrollTab } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';

/*
 * Which tabs show comes from the server (`me.navigation`, backend `me.navigation.ts`): each
 * tab opens with the permission its API checks (BUG-002), so a role with only Salaries + Bank
 * details sees Compensation / TDS / Loans, never the run-based tabs that would answer
 * "no access". Visibility only: the server still checks every call.
 */

const PayrollPage = () => {
  // ?tab=reimbursements opens a tab directly (the monthly reimbursement bell).
  const [params] = useSearchParams();
  const asked = params.get('tab');
  const { me } = useMe();
  const navTabs = tabsFor(me, 'hr-payroll');
  const tabs = navTabs.map((t) => t.key as PayrollTab);
  const tabLabel = (key: PayrollTab) => navTabs.find((t) => t.key === key)?.label ?? key;
  const canRuns = tabs.includes('runs');
  const [picked, setView] = useState<PayrollTab | null>(
    // Kept as asked: `view` below drops it if it isn't one of this person's tabs.
    asked as PayrollTab | null,
  );
  // The asked/clicked tab when this role can use it, else the first one it can.
  const view: PayrollTab | null = picked && tabs.includes(picked) ? picked : (tabs[0] ?? null);
  const [month, setMonth] = useState(currentMonth());
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [skipped, setSkipped] = useState<Array<{ id: string; name: string }>>([]);
  // Cells with an uncommitted draft, Finalize/Re-pull/Delete wait for zero so
  // a blur-commit PATCH can never race those actions (review finding M12).
  const [dirtyCells, setDirtyCells] = useState(0);
  const cellDirty = (dirty: boolean) => setDirtyCells((c) => Math.max(0, c + (dirty ? 1 : -1)));

  const { runs, isLoadingRuns, runsError } = usePayrollRuns({ enabled: canRuns });
  const payslipTotal = (runs ?? []).reduce((n, r) => n + r.payslipCount, 0);
  const { runDetail } = usePayrollRun(selectedRunId);

  const { createRun, isCreatingRun, createRunError } = useCreatePayrollRun({
    onSuccess: (result) => {
      setSelectedRunId(result.run.id);
      setSkipped(result.skipped);
    },
  });
  const { regenerateRun, isRegeneratingRun, regenerateRunError } = useRegeneratePayrollRun({
    onSuccess: (result) => setSkipped(result.skipped),
  });
  const { updatePayslip, isUpdatingPayslip, updatePayslipError } = useUpdatePayslip();
  // Deleting a draft is two-step (user decision): first click arms the inline
  // confirmation, only "Yes" fires the mutation.
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [correcting, setCorrecting] = useState<Payslip | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  // Finalizing before the month is over locks LOP early: ask once, inline.
  const [confirmingEarly, setConfirmingEarly] = useState(false);
  const { finalizeRun, isFinalizingRun, finalizeRunError } = useFinalizePayrollRun({
    onSettled: () => setConfirmingEarly(false),
  });
  const { markRunPaid, isMarkingRunPaid, markRunPaidError } = useMarkPayrollRunPaid();
  const { deleteRun, isDeletingRun, deleteRunError } = useDeletePayrollRun({
    onSettled: () => setConfirmingDelete(false),
    onSuccess: () => setSelectedRunId(null),
  });

  const run = runDetail?.run;
  const isDraft = run?.status === 'draft';
  const mutationError =
    createRunError ??
    regenerateRunError ??
    updatePayslipError ??
    finalizeRunError ??
    markRunPaidError ??
    deleteRunError;

  const patch = (slip: Payslip, input: UpdatePayslipInput) => {
    if (!selectedRunId) return;
    updatePayslip({ runId: selectedRunId, payslipId: slip.id, input });
  };

  // Hold run-level actions while a cell edit is unsaved or its PATCH in flight.
  const editsSettling = dirtyCells > 0 || isUpdatingPayslip;
  const settleTitle = editsSettling ? 'Waiting for cell edits to save…' : undefined;

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-baseline gap-3'>
          <h1 className='text-2xl font-semibold text-slate-800'>Payroll</h1>
          {runs && runs.length > 0 && (
            <span className='whitespace-nowrap text-sm text-slate-500'>
              <b className='text-slate-700'>{runs.length}</b> month
              {runs.length === 1 ? '' : 's'} · <b className='text-slate-700'>{payslipTotal}</b>{' '}
              payslip{payslipTotal === 1 ? '' : 's'}
            </span>
          )}
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          {tabs.map((v) => (
            <TabButton
              key={v}
              active={view === v}
              onClick={() => setView(v)}
              className='px-3 py-1.5'
            >
              {tabLabel(v)}
            </TabButton>
          ))}
          {view === 'runs' && (
            <>
              <InputField
                aria-label='Payroll month'
                type='month'
                value={month}
                max={currentMonth()}
                onChange={(e) => setMonth(e.target.value || currentMonth())}
                inputClassName='w-auto'
              />
              <PrimaryButton
                loading={isCreatingRun}
                loadingLabel='Generating…'
                onClick={() => createRun(month)}
              >
                Generate run
              </PrimaryButton>
            </>
          )}
        </div>
      </div>

      {me && tabs.length === 0 && (
        <p className='text-sm text-slate-500'>
          Your role has no payroll tabs. Ask Admin if you need payroll access.
        </p>
      )}
      {view === 'tds' && <TdsCalculator />}
      {view === 'compensation' && <CompensationPanel />}
      {view === 'reimbursements' && <ReimbursementDesk role='pr' />}
      {view === 'loans' && <LoansPanel />}
      {view === 'statutory' && (
        <>
          <StatutoryPanel />
        </>
      )}
      {view === 'runs' && runs && <PayrollTrend runs={runs} />}

      <div className={view === 'runs' ? 'space-y-4' : 'hidden'}>
        {mutationError && <p className='text-sm text-red-600'>{apiErrorMessage(mutationError)}</p>}
        {skipped.length > 0 && (
          <p className='rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800'>
            Skipped (no CTC set): {skipped.map((s) => s.name).join(', ')}, set their compensation
            via People, then Regenerate.
          </p>
        )}

        <RunsTable
          runs={runs}
          isLoading={isLoadingRuns}
          error={runsError}
          selectedRunId={selectedRunId}
          onToggle={(id) => {
            setSelectedRunId(id === selectedRunId ? null : id);
            setSkipped([]);
            setConfirmingDelete(false);
          }}
        />

        <CorrectionsPanel />

        {selectedRunId && runDetail && run && (
          <div className='rounded-xl border border-slate-200 bg-white p-5'>
            <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
              <div className='flex items-center gap-2'>
                <h2 className='text-lg font-semibold text-slate-800'>{run.month}</h2>
                <StatusBadge status={run.status} />
              </div>
              <RunActions
                run={run}
                editsSettling={editsSettling}
                settleTitle={settleTitle}
                confirmingDelete={confirmingDelete}
                onConfirmingDelete={setConfirmingDelete}
                confirmingEarly={confirmingEarly}
                onConfirmingEarly={setConfirmingEarly}
                isRegenerating={isRegeneratingRun}
                onRegenerate={() => regenerateRun(run.id)}
                isDeleting={isDeletingRun}
                onDelete={() => deleteRun(run.id)}
                isFinalizing={isFinalizingRun}
                onFinalize={(early) =>
                  finalizeRun(early ? { id: run.id, early: true } : { id: run.id })
                }
                isMarkingPaid={isMarkingRunPaid}
                onMarkPaid={() => markRunPaid(run.id)}
              />
            </div>

            {isDraft && (
              <p className='mb-3 text-xs text-slate-500'>
                The engine follows the ERP sheet: PF and ESIC (both sides) and PT compute themselves
                from the prorated salary, the editable columns are what a human types on the sheet
                (LOP, TDS, loan/other, insurance, CNPS and the earnings-side adjustments). Change a
                value and press Enter to recompute. “Re-pull from attendance” rebuilds all payslips
                and <b>discards manual edits</b>. Finalizing locks everything and publishes
                payslips.
              </p>
            )}

            {pdfError && <p className='mb-2 text-sm text-red-600'>{pdfError}</p>}
            <PayslipTable
              slips={runDetail.payslips}
              runId={run.id}
              isDraft={isDraft}
              onDirtyChange={cellDirty}
              onPatch={patch}
              onPdfError={setPdfError}
              onCorrect={setCorrecting}
            />
          </div>
        )}
        {correcting && run && (
          <CorrectionModal
            slip={correcting}
            month={run.month}
            onClose={() => setCorrecting(null)}
          />
        )}
      </div>
    </div>
  );
};

export default PayrollPage;
