import type { CompensationPeopleListProps } from '@typeDefs/components/Pr/CompensationPanel.component.type';
import { RowButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { apiErrorMessage } from '@utils/apiError';

/** The Compensation tab's people picker: search, then one row per person with their payroll state. */
const CompensationPeopleList = ({
  people,
  isLoading,
  error,
  search,
  onSearch,
  selectedId,
  onSelect,
  payrollIds,
}: CompensationPeopleListProps) => (
  <div className='rounded-xl border border-slate-200 bg-white p-4'>
    <InputField
      aria-label='Search people'
      placeholder='Search people…'
      value={search}
      onChange={(e) => onSearch(e.target.value)}
      className='mb-3'
    />
    {isLoading && <ListSkeleton rows={6} label='Loading people' />}
    {!!error && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    <div className='max-h-[26rem] space-y-1 overflow-y-auto'>
      {people.map((p) => (
        <RowButton
          key={p.id}
          onClick={() => onSelect(p.id)}
          className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
            selectedId === p.id ? 'bg-brand-50 text-brand-700' : 'hover:bg-slate-50'
          }`}
        >
          <span className='truncate'>
            {p.name}
            <span className='ml-1 font-mono text-xs text-slate-500'>{p.employeeCode}</span>
          </span>
          {p.status === 'invited' ? (
            <span className='shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700'>
              joining
            </span>
          ) : payrollIds.has(p.id) ? (
            <span className='shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700'>
              on payroll
            </span>
          ) : (
            <span className='shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700'>
              no CTC
            </span>
          )}
        </RowButton>
      ))}
    </div>
  </div>
);

export default CompensationPeopleList;
