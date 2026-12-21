import { useState } from 'react';

import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { GOAL_CATEGORY_LABELS } from '@constants/Common/quarter.constants';
import { useDeleteGoal } from '@hooks/Employee/Performance/mutation/useDeleteGoal.hook';
import { useUpdateGoal } from '@hooks/Employee/Performance/mutation/useUpdateGoal.hook';
import type { ManageGoalRowProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import type { GoalCategory } from '@typeDefs/services/api/performance.api.service.type';
import { apiErrorMessage } from '@utils/apiError';

const inputClass = 'focus:border-brand-500 focus:outline-none';

/** One goal: read view, or an inline edit form. Delete needs a second click. */
const ManageGoalRow = ({ goal, personId }: ManageGoalRowProps) => {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [title, setTitle] = useState(goal.title);
  const [metric, setMetric] = useState(goal.metric ?? '');
  const [target, setTarget] = useState(goal.target ?? '');
  const [weight, setWeight] = useState(String(goal.weight));
  const [category, setCategory] = useState<GoalCategory>(goal.category);
  const [dueOn, setDueOn] = useState(goal.dueOn);

  const { updateGoal, isUpdatingGoal, updateGoalError } = useUpdateGoal(goal.id, personId);
  const { deleteGoal, isDeletingGoal, deleteGoalError } = useDeleteGoal(goal.id, personId);

  const save = () =>
    updateGoal(
      {
        title: title.trim(),
        metric: metric.trim() || null,
        target: target.trim() || null,
        weight: Number(weight),
        category,
        dueOn,
      },
      { onSuccess: () => setEditing(false) },
    );

  if (!editing) {
    return (
      <li className='rounded-lg border border-slate-100 bg-slate-50 p-3'>
        <div className='flex flex-wrap items-baseline justify-between gap-2'>
          <span className='font-medium text-slate-800'>{goal.title}</span>
          <span className='text-sm tabular-nums text-slate-600'>{goal.progress}%</span>
        </div>
        <p className='mt-0.5 text-xs text-slate-500'>
          {goal.metric && (
            <>
              {goal.metric}
              {goal.target ? ` → ${goal.target}` : ''} ·{' '}
            </>
          )}
          {GOAL_CATEGORY_LABELS[goal.category].label} · weight {goal.weight} · due {goal.dueOn}
        </p>
        {goal.positionId ? (
          <p className='mt-2 text-xs text-slate-500'>
            Hiring goal, reassigned and progressed from Hiring, not here.
          </p>
        ) : (
          <div className='mt-2 flex gap-3'>
            <LinkButton
              onClick={() => setEditing(true)}
              className='text-xs hover:text-brand-600 hover:underline'
            >
              Edit
            </LinkButton>
            <SubtleLinkButton
              disabled={isDeletingGoal}
              onClick={() => (confirmDelete ? deleteGoal() : setConfirmDelete(true))}
              className={`text-xs hover:underline ${confirmDelete ? 'font-medium text-red-600 hover:text-red-600' : 'hover:text-slate-500'}`}
            >
              {confirmDelete ? 'Click again to delete' : 'Delete'}
            </SubtleLinkButton>
          </div>
        )}
        {deleteGoalError && (
          <p className='mt-1 text-xs text-red-600'>{apiErrorMessage(deleteGoalError)}</p>
        )}
      </li>
    );
  }

  return (
    <li className='space-y-2 rounded-lg border border-brand-100 bg-white p-3'>
      <InputField
        aria-label='Goal title'
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        inputClassName={inputClass}
      />
      <div className='grid grid-cols-2 gap-2'>
        <InputField
          aria-label='Metric'
          placeholder='Metric (optional)'
          value={metric}
          onChange={(e) => setMetric(e.target.value)}
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Target'
          placeholder='Target (optional)'
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          inputClassName={inputClass}
        />
      </div>
      <SelectField
        label='Category'
        value={category}
        onChange={(e) => setCategory(e.target.value as GoalCategory)}
      >
        {(Object.keys(GOAL_CATEGORY_LABELS) as GoalCategory[]).map((c) => (
          <option key={c} value={c}>
            {GOAL_CATEGORY_LABELS[c].label}, {GOAL_CATEGORY_LABELS[c].share}%
          </option>
        ))}
      </SelectField>
      <div className='grid grid-cols-2 gap-2'>
        <InputField
          label='Weight'
          type='number'
          min={0.5}
          max={100}
          step={0.5}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
        <InputField
          label='Due on'
          type='date'
          value={dueOn}
          onChange={(e) => setDueOn(e.target.value)}
        />
      </div>
      {updateGoalError && (
        <p className='text-xs text-red-600'>{apiErrorMessage(updateGoalError)}</p>
      )}
      <div className='flex justify-end gap-2'>
        <SecondaryButton size='sm' className='py-1.5' onClick={() => setEditing(false)}>
          Cancel
        </SecondaryButton>
        <PrimaryButton
          size='sm'
          className='py-1.5'
          loading={isUpdatingGoal}
          disabled={title.trim().length < 3}
          onClick={save}
        >
          Save
        </PrimaryButton>
      </div>
    </li>
  );
};

export default ManageGoalRow;
