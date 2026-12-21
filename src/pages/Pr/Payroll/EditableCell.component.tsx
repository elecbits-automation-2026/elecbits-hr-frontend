import { useEffect, useState } from 'react';

import type { EditableCellProps } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';
import InputField from '@components/Common/Form/InputField.component';
import { money } from '@pages/Pr/Payroll/Payroll.data';

/**
 * One editable number cell (draft runs only). Commits on blur/Enter AND after
 * a short pause, the pause covers the number input's spinner arrows, which
 * change the value without ever blurring the field.
 */
const EditableCell = ({ value, onCommit, onDirtyChange, disabled }: EditableCellProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  const pending = draft !== null && draft !== '' && Number(draft) !== value;

  useEffect(() => {
    onDirtyChange?.(pending);
    // Unmounting (or going clean) must release the hold it took.
    return () => {
      if (pending) onDirtyChange?.(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- report transitions only
  }, [pending]);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => onCommit(Number(draft)), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- commit on settled draft only
  }, [draft, value]);

  // Once the committed value comes back from the server, drop the local draft
  // so the cell tracks the cache again.
  useEffect(() => {
    if (draft !== null && Number(draft) === value) setDraft(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  if (disabled) return <>{money(value)}</>;
  return (
    <InputField
      aria-label='Amount (₹)'
      type='number'
      min={0}
      step='0.5'
      value={draft ?? String(value)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (pending) onCommit(Number(draft));
        setDraft(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
      }}
      className='inline-block'
      inputClassName={`w-20 px-1 py-0.5 text-right ${
        pending ? 'border-amber-400' : 'border-slate-200'
      }`}
    />
  );
};

export default EditableCell;
