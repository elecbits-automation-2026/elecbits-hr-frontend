import { useEffect, useMemo, useState } from 'react';

import type { UpdateEmployeeSalaryInput } from '@typeDefs/services/api/employees.api.service.type';
import type { AnnexureInput } from '@typeDefs/services/api/payroll.api.service.type';
import AnnexurePanel from '@components/Pr/AnnexurePanel.component';
import CompensationBreakup from '@components/Pr/CompensationBreakup.component';
import CompensationFields from '@components/Pr/CompensationFields.component';
import CompensationPeopleList from '@components/Pr/CompensationPeopleList.component';
import { EMPTY_DRAFT } from '@components/Pr/CompensationPanel.data';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import { FormSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { usePtStates } from '@hooks/Common/usePtStates.hook';
import { useEmployeeSalary } from '@hooks/Pr/Payroll/query/useEmployeeSalary.hook';
import { usePayrollPeople } from '@hooks/Pr/Payroll/query/usePayrollPeople.hook';
import { useSalaryAnnexure } from '@hooks/Pr/Payroll/query/useSalaryAnnexure.hook';
import { useTdsEstimates } from '@hooks/Pr/Payroll/query/useTdsEstimates.hook';
import { useSaveEmployeeSalary } from '@hooks/Pr/Payroll/mutation/useSaveEmployeeSalary.hook';
import { apiErrorMessage } from '@utils/apiError';
import type { Draft } from '@typeDefs/components/Pr/CompensationPanel.component.type';

/**
 * Where PR puts someone ON payroll: set the CTC (which is what makes payslip
 * generation include them) plus the recurring entries and bank details. PF,
 * PT and the salary structure are computed by the sheet engine, nothing to
 * type here. The people list is the whole org (invited joiners included, so
 * salary is ready before day one); opening a record goes through the
 * pr.payroll.compensation door.
 */
const CompensationPanel = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);

  const { people: directory, isLoadingPeople, peopleError } = usePayrollPeople();
  // Who already has a CTC, the TDS list only contains people on payroll.
  const { tdsEstimates: onPayroll } = useTdsEstimates();
  const { salary: record, isLoadingSalary, salaryError } = useEmployeeSalary(selectedId);

  const payrollIds = useMemo(
    () => new Set((onPayroll ?? []).map((r) => r.employee.id)),
    [onPayroll],
  );

  // Hydrate the form whenever a fresh salary record arrives.
  const hydrated = useMemo<Draft | null>(() => {
    if (!record) return null;
    return {
      ctc: record.ctc ?? '',
      basicPercent: record.basicPercent ?? '',
      hraPercent: record.hraPercent ?? '',
      tdsAmount: record.tdsAmount ?? '',
      otherDeductionAmount: record.otherDeductionAmount ?? '',
      cnpsPercent: record.cnpsPercent ?? '',
      variablePay: record.variablePay ?? '',
      salaryMode: record.salaryMode ?? 'Bank',
      panNumber: record.panNumber ?? '',
      uanNumber: record.uanNumber ?? '',
      esicIpNumber: record.esicIpNumber ?? '',
      providentFundAccount: record.providentFundAccount ?? '',
      payrollCostCenter: record.payrollCostCenter ?? '',
      bankName: record.bankName ?? '',
      bankAccountNo: record.bankAccountNo ?? '',
      ifscCode: record.ifscCode ?? '',
    };
  }, [record]);
  const form = draft ?? hydrated ?? EMPTY_DRAFT;
  // Without pr.payroll.bank_details the server hides the bank fields; never
  // send them back (it would refuse the whole save).
  const bankHidden = record?.bankDetailsHidden === true;
  const set = <K extends keyof Draft>(key: K, value: string) => setDraft({ ...form, [key]: value });

  const { saveSalary, isSavingSalary, saveSalaryError } = useSaveEmployeeSalary({
    onSuccess: () => setDraft(null),
  });
  const save = () => {
    const v = (s: string): string | null => (s.trim() === '' ? null : s.trim());
    const input: UpdateEmployeeSalaryInput = {
      ctc: v(form.ctc),
      basicPercent: v(form.basicPercent),
      hraPercent: v(form.hraPercent),
      tdsAmount: v(form.tdsAmount),
      otherDeductionAmount: v(form.otherDeductionAmount),
      cnpsPercent: v(form.cnpsPercent),
      variablePay: v(form.variablePay),
      salaryMode: v(form.salaryMode),
      panNumber: v(form.panNumber),
      uanNumber: v(form.uanNumber.replace(/\s/g, '')),
      esicIpNumber: v(form.esicIpNumber.replace(/\s/g, '')),
      providentFundAccount: v(form.providentFundAccount),
      payrollCostCenter: v(form.payrollCostCenter),
      ...(bankHidden
        ? {}
        : {
            bankName: v(form.bankName),
            bankAccountNo: v(form.bankAccountNo),
            ifscCode: v(form.ifscCode),
          }),
    };
    saveSalary({ employeeId: selectedId!, input });
  };

  const people = (directory ?? []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  // ── Live breakup: the annexure for whatever CTC/CNPS is in the form, so PR
  // sees exactly what month one pays BEFORE saving. Debounced while typing;
  // PT eligibility and health insurance are preview-only knobs (the real PT
  // comes from the base zone at run time, health insurance is per payslip).
  const ptStates = usePtStates();
  const [ptState, setPtState] = useState<string | null>(null);
  const effectiveState = ptState ?? ptStates[0] ?? '';
  const [healthIns, setHealthIns] = useState('541');
  const [preview, setPreview] = useState<AnnexureInput | null>(null);
  const ctcNum = Number(form.ctc);
  const cnpsNum = Number(form.cnpsPercent) || 0;
  const variableNum = Number(form.variablePay) || 0;
  const basicNum = Number(form.basicPercent) || 50;
  const hraNum = form.hraPercent.trim() === '' ? 25 : Number(form.hraPercent) || 0;
  useEffect(() => {
    if (!selectedId || !ctcNum || ctcNum <= 0) {
      setPreview(null);
      return;
    }
    const timer = setTimeout(
      () =>
        setPreview({
          ctc: ctcNum,
          ...(effectiveState ? { ptState: effectiveState } : {}),
          variablePay: variableNum,
          healthInsurance: Number(healthIns) || 0,
          cnpsPercent: cnpsNum,
          basicPercent: basicNum,
          hraPercent: hraNum,
        }),
      400,
    );
    return () => clearTimeout(timer);
  }, [selectedId, ctcNum, cnpsNum, variableNum, basicNum, hraNum, effectiveState, healthIns]);
  const { annexure: breakup, annexureError: breakupError } = useSalaryAnnexure(preview, {
    keepPrevious: true,
  });

  return (
    <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
      <CompensationPeopleList
        people={people}
        isLoading={isLoadingPeople}
        error={peopleError}
        search={search}
        onSearch={setSearch}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          setDraft(null);
        }}
        payrollIds={payrollIds}
      />

      {!selectedId ? (
        <div className='space-y-4 lg:col-span-2'>
          <div className='rounded-xl border border-slate-200 bg-white p-5'>
            <p className='text-sm text-slate-500'>
              Pick a person. Setting a CTC is what puts them on payroll, the next run generation
              includes them; clearing it moves them to the run's "skipped" list.
            </p>
          </div>
          <AnnexurePanel />
        </div>
      ) : (
        <div className='rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2'>
          {selectedId && isLoadingSalary && <FormSkeleton fields={6} label='Loading salary' />}
          {selectedId && salaryError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(salaryError)}</p>
          )}
          {selectedId && record && (
            <div className='space-y-4'>
              <p className='text-xs text-slate-500'>
                The payslip engine computes PF (both sides), PT and the Basic 50 / HRA 25 / LTA 10
                structure from the CTC, only the entries below are typed in. Monthly TDS usually
                comes from the TDS calculator's Apply button.
              </p>
              <CompensationFields form={form} set={set} bankHidden={bankHidden} />
              <CompensationBreakup
                ptStates={ptStates}
                ptState={effectiveState}
                onPtState={setPtState}
                healthIns={healthIns}
                onHealthIns={setHealthIns}
                ctcNum={ctcNum}
                breakup={breakup}
                breakupError={breakupError}
                tdsAmount={form.tdsAmount}
                onUseTds={(value) => set('tdsAmount', value)}
              />
              {saveSalaryError && (
                <p className='text-sm text-red-600'>{apiErrorMessage(saveSalaryError)}</p>
              )}
              <div className='flex justify-end gap-2'>
                {draft && (
                  <SecondaryButton onClick={() => setDraft(null)}>Discard changes</SecondaryButton>
                )}
                <PrimaryButton
                  disabled={!draft}
                  loading={isSavingSalary}
                  loadingLabel='Saving…'
                  onClick={save}
                >
                  Save compensation
                </PrimaryButton>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompensationPanel;
