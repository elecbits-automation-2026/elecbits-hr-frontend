import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { GOAL_CATEGORY_LABELS } from '@constants/Common/quarter.constants';
import { useCreateGoal } from '@hooks/Employee/Performance/mutation/useCreateGoal.hook';
import { useTeamMemberGoals } from '@hooks/Employee/Performance/query/useTeamMemberGoals.hook';
import type { AddGoalModalProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import type { GoalCategory } from '@typeDefs/services/api/performance.api.service.type';
import { apiErrorMessage } from '@utils/apiError';

const INPUT_CLASS = 'focus:border-brand-500 focus:outline-none';

/**
 * RM (or a self-governed person for themselves): add one goal. The draft lives on the page so it
 * survives closing the dialog with Escape, as before.
 */
const AddGoalModal = ({
  person,
  isMe,
  myWeightTotal,
  draft: goalDraft,
  setDraft: setGoalDraft,
  onClose,
  onCancel,
  onCreated,
}: AddGoalModalProps) => {
  const { createGoal, isCreatingGoal, createGoalError } = useCreateGoal();
  // The person's current weight total, for the running total (their own goals come from
  // my-goals when it's the caller).
  const { memberGoals } = useTeamMemberGoals(person.id, !isMe);

  const totalHint = (() => {
    const before = isMe ? myWeightTotal : memberGoals?.weightTotal;
    if (before === undefined) return null;
    const total = Math.round((before + (goalDraft.weight || 0)) * 10) / 10;
    return (
      <span
        className={`mt-1 block ${total === 100 ? 'text-green-700' : total > 100 ? 'text-red-600' : 'text-amber-700'}`}
      >
        Total weight with this goal: {total} / 100
      </span>
    );
  })();

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-md rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>Goal for {person.name}</h2>
        <p className='mt-1 text-xs text-slate-500'>
          Weights should sum to 100 within the quarter; the score weighs categories 50 / 25 / 25.
          Due date defaults to the cycle end.
        </p>
        <div className='mt-4 space-y-3'>
          <InputField
            aria-label='Goal title (what done looks like)'
            value={goalDraft.title}
            onChange={(e) => setGoalDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder='Goal title (what done looks like)'
            inputClassName={INPUT_CLASS}
          />
          <div className='grid grid-cols-2 gap-3'>
            <InputField
              aria-label='Metric (optional)'
              value={goalDraft.metric ?? ''}
              onChange={(e) => setGoalDraft((d) => ({ ...d, metric: e.target.value || undefined }))}
              placeholder='Metric (optional)'
              inputClassName={INPUT_CLASS}
            />
            <InputField
              aria-label='Target (optional)'
              value={goalDraft.target ?? ''}
              onChange={(e) => setGoalDraft((d) => ({ ...d, target: e.target.value || undefined }))}
              placeholder='Target (optional)'
              inputClassName={INPUT_CLASS}
            />
          </div>
          <SelectField
            label='Category (share of the quarter score)'
            value={goalDraft.category ?? 'fundamental'}
            onChange={(e) =>
              setGoalDraft((d) => ({ ...d, category: e.target.value as GoalCategory }))
            }
          >
            {(Object.keys(GOAL_CATEGORY_LABELS) as GoalCategory[]).map((c) => (
              <option key={c} value={c}>
                {GOAL_CATEGORY_LABELS[c].label}, {GOAL_CATEGORY_LABELS[c].share}%
              </option>
            ))}
          </SelectField>
          <div className='grid grid-cols-2 gap-3'>
            <InputField
              label='Weight'
              type='number'
              min={0.5}
              max={100}
              step={0.5}
              value={goalDraft.weight}
              onChange={(e) => setGoalDraft((d) => ({ ...d, weight: Number(e.target.value) }))}
              hint={totalHint}
            />
            <InputField
              label='Due on (optional)'
              type='date'
              value={goalDraft.dueOn ?? ''}
              onChange={(e) => setGoalDraft((d) => ({ ...d, dueOn: e.target.value || undefined }))}
            />
          </div>
        </div>
        {createGoalError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(createGoalError)}</p>
        )}
        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
          <PrimaryButton
            loading={isCreatingGoal}
            loadingLabel='Adding…'
            disabled={goalDraft.title.trim().length < 3}
            onClick={() =>
              createGoal(
                { ...goalDraft, title: goalDraft.title.trim(), employeeId: person.id },
                { onSuccess: onCreated },
              )
            }
          >
            Add goal
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default AddGoalModal;
