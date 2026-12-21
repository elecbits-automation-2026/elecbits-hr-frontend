import { useCallback, useState, type FormEvent } from 'react';

import { apiErrorMessage } from '@utils/apiError';
import { holds } from '@utils/sections';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import {
  DangerLinkButton,
  LinkButton,
  SubtleLinkButton,
  PrimaryButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { useCreateDesignation } from '@hooks/Hrbp/Designations/mutation/useCreateDesignation.hook';
import { useRemoveDesignation } from '@hooks/Hrbp/Designations/mutation/useRemoveDesignation.hook';
import { useRenameDesignation } from '@hooks/Hrbp/Designations/mutation/useRenameDesignation.hook';
import { useDesignations } from '@hooks/Hrbp/Designations/query/useDesignations.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';

const inputClass = 'rounded-md border border-slate-300 px-3 py-2 text-sm';

/**
 * Designations (HR): the list of job titles an employee record picks from. A
 * rename shows on every holder at once; a designation someone holds cannot be
 * deleted. Add / rename / delete follow designation:create, designation:update
 * and designation:delete.
 */
const DesignationsPage = () => {
  const { me } = useMe(60_000);
  const { designations, designationsError } = useDesignations();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  // The rename box takes focus when it opens (a stable ref callback runs once per mount).
  const focusOnMount = useCallback((el: HTMLInputElement | null) => el?.focus(), []);

  const can = (key: Parameters<typeof holds>[1]) => (me ? holds(me, key) : false);

  const { createDesignation, isCreatingDesignation, createDesignationError } =
    useCreateDesignation();
  const {
    renameDesignation,
    isRenamingDesignation,
    renameDesignationError,
    resetRenameDesignation,
  } = useRenameDesignation();
  const {
    removeDesignation,
    isRemovingDesignation,
    removeDesignationError,
    resetRemoveDesignation,
  } = useRemoveDesignation();

  const shown = (designations ?? []).filter((d) =>
    d.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const error = createDesignationError ?? renameDesignationError ?? removeDesignationError;

  return (
    <div className='w-full max-w-3xl space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>Designations</h1>
        <p className='text-sm text-slate-500'>
          The job titles an employee record picks from. Renaming one updates everyone who holds it;
          one that anyone holds can&rsquo;t be deleted.
        </p>
      </div>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <div className='mb-4 flex flex-wrap items-center gap-2'>
          {can(PERMISSIONS.DESIGNATION.CREATE) && (
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                createDesignation(name.trim(), { onSuccess: () => setName('') });
              }}
              className='flex flex-1 gap-2'
            >
              <InputField
                aria-label='New designation'
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='New designation, e.g. Hardware Engineer'
                className='flex-1'
              />
              <PrimaryButton type='submit' disabled={!name.trim()} loading={isCreatingDesignation}>
                Add
              </PrimaryButton>
            </form>
          )}
          <InputField
            aria-label='Search designations'
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder='Search…'
            className='w-48'
          />
        </div>

        <QueryError error={designationsError} />
        {Boolean(error) && <p className='mb-2 text-sm text-red-600'>{apiErrorMessage(error)}</p>}
        {designations && shown.length === 0 && (
          <p className='text-sm text-slate-500'>
            {designations.length === 0 ? 'No designations yet.' : 'Nothing matches.'}
          </p>
        )}

        {shown.map((d) => (
          <div
            key={d.id}
            className='flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-b-0'
          >
            {editing?.id === d.id ? (
              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  renameDesignation(
                    { id: d.id, name: editing.name.trim() },
                    { onSuccess: () => setEditing(null) },
                  );
                }}
                className='flex flex-1 items-center gap-2'
              >
                <InputField
                  aria-label={`Rename ${d.name}`}
                  required
                  ref={focusOnMount}
                  maxLength={120}
                  value={editing.name}
                  onChange={(e) => setEditing({ id: d.id, name: e.target.value })}
                  className='flex-1'
                  inputClassName={`${inputClass} py-1`}
                />
                <LinkButton
                  type='submit'
                  loading={isRenamingDesignation}
                  className='text-xs font-medium'
                >
                  Save
                </LinkButton>
                <SubtleLinkButton
                  onClick={() => setEditing(null)}
                  className='text-xs hover:text-slate-600'
                >
                  Cancel
                </SubtleLinkButton>
              </form>
            ) : (
              <>
                <span>
                  <span className='font-medium text-slate-800'>{d.name}</span>
                  <span className='ml-2 text-xs text-slate-500'>
                    {d.people} {d.people === 1 ? 'person' : 'people'}
                  </span>
                </span>
                <span className='flex items-center gap-3 text-xs'>
                  {can(PERMISSIONS.DESIGNATION.UPDATE) && (
                    <LinkButton
                      onClick={() => {
                        resetRenameDesignation();
                        setEditing({ id: d.id, name: d.name });
                      }}
                      className='text-xs font-medium'
                    >
                      Rename
                    </LinkButton>
                  )}
                  {can(PERMISSIONS.DESIGNATION.DELETE) &&
                    (confirming === d.id ? (
                      <span className='flex items-center gap-2'>
                        <span className='text-slate-500'>Delete?</span>
                        <DangerLinkButton
                          loading={isRemovingDesignation}
                          onClick={() =>
                            removeDesignation(d.id, { onSettled: () => setConfirming(null) })
                          }
                          className='text-xs font-medium hover:text-red-700'
                        >
                          Yes, delete
                        </DangerLinkButton>
                        <SubtleLinkButton
                          onClick={() => setConfirming(null)}
                          className='text-xs hover:text-slate-600'
                        >
                          Keep
                        </SubtleLinkButton>
                      </span>
                    ) : (
                      <SubtleLinkButton
                        onClick={() => {
                          resetRemoveDesignation();
                          setConfirming(d.id);
                        }}
                        className='text-xs hover:text-red-600'
                      >
                        Delete
                      </SubtleLinkButton>
                    ))}
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DesignationsPage;
