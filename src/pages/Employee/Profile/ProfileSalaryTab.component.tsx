import type { EmployeeSalary } from '@typeDefs/services/api/employees.api.service.type';
import { DetailSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ProfileFact from '@pages/Employee/Profile/ProfileFact.component';
import ProfileGrid from '@pages/Employee/Profile/ProfileGrid.component';
import { dash } from '@pages/Employee/Profile/profile';
import { apiErrorMessage } from '@utils/apiError';

/** Salary & Bank: private to the caller, read-only (corrections go through Payroll). */
const ProfileSalaryTab = ({
  salary,
  isLoading,
  error,
}: {
  salary: EmployeeSalary | undefined;
  isLoading: boolean;
  error: Error | null;
}) => (
  <div className='space-y-4'>
    <p className='rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800'>
      Private to you. Only you, Payroll (PR) and the Owner can see this tab, other HR and your
      manager cannot.
    </p>
    {isLoading && <DetailSkeleton fields={8} label='Loading salary details' />}
    {error && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    {salary && (
      <>
        <ProfileGrid>
          <ProfileFact
            label='Cost to Company (CTC)'
            value={salary.ctc ? `${salary.salaryCurrency} ${salary.ctc}` : '-'}
          />
          <ProfileFact label='Payroll cost center' value={dash(salary.payrollCostCenter)} />
          <ProfileFact label='Salary currency' value={salary.salaryCurrency} />
          <ProfileFact label='Salary mode' value={dash(salary.salaryMode)} />
          <ProfileFact label='PAN number' value={dash(salary.panNumber)} />
          <ProfileFact label='UAN' value={dash(salary.uanNumber)} />
          <ProfileFact label='ESIC IP number' value={dash(salary.esicIpNumber)} />
          <ProfileFact label='Provident fund account' value={dash(salary.providentFundAccount)} />
          <ProfileFact
            label='Employee advance account'
            value={dash(salary.employeeAdvanceAccount)}
          />
          <ProfileFact
            label='Structure (basic / HRA %)'
            value={`${salary.basicPercent ?? '50'} / ${salary.hraPercent ?? '25'}`}
          />
          <ProfileFact label='Monthly PF' value={dash(salary.pfAmount)} />
          <ProfileFact label='Monthly TDS' value={dash(salary.tdsAmount)} />
          <ProfileFact label='Professional tax' value={dash(salary.professionalTaxAmount)} />
          <ProfileFact label='Other deduction' value={dash(salary.otherDeductionAmount)} />
          <ProfileFact label='CNPS (% of basic)' value={dash(salary.cnpsPercent)} />
        </ProfileGrid>
        <div>
          <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500'>
            Bank details
          </p>
          <ProfileGrid>
            <ProfileFact label='Bank name' value={dash(salary.bankName)} />
            <ProfileFact label='Bank A/C no.' value={dash(salary.bankAccountNo)} />
            <ProfileFact label='IFSC code' value={dash(salary.ifscCode)} />
          </ProfileGrid>
        </div>
        <p className='text-xs text-slate-500'>
          Corrections go through Payroll, these fields are not self-serve.
        </p>
      </>
    )}
  </div>
);

export default ProfileSalaryTab;
