import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { DESIGNATIONS_QUERY_KEY, designationsApi } from '@services/api/designations.api';
import { meApi } from '@services/api/me.api';
import { apiErrorMessage } from '@utils/apiError';
import { holds } from '@utils/sections';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import QueryError from '@components/Common/Utilities/QueryError.component';

const inputClass = 'rounded-md border border-slate-300 px-3 py-2 text-sm';

/**
 * Designations (HR): the list of job titles an employee record picks from. A
 * rename shows on every holder at once; a designation someone holds cannot be
 * deleted. Add / rename / delete follow designation:create, designation:update
 * and designation:delete.
 */
const DesignationsPage = () => {
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ['me'], queryFn: meApi.get, staleTime: 60_000 });
  const designations = useQuery({
    queryKey: DESIGNATIONS_QUERY_KEY,
    queryFn: designationsApi.list,
  });
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const can = (key: Parameters<typeof holds>[1]) => (me.data ? holds(me.data, key) : false);
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: DESIGNATIONS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ['employees'] });
  };

  const create = useMutation({
    mutationFn: designationsApi.create,
    onSuccess: () => {
      invalidate();
      setName('');
    },
  });
  const rename = useMutation({
    mutationFn: designationsApi.rename,
    onSuccess: () => {
      invalidate();
      setEditing(null);
    },
  });
  const remove = useMutation({ mutationFn: designationsApi.remove, onSuccess: invalidate });

  const shown = (designations.data ?? []).filter((d) =>
    d.name.toLowerCase().includes(filter.trim().toLowerCase()),
  );
  const error = create.error ?? rename.error ?? remove.error;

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
                create.mutate(name.trim());
              }}
              className='flex flex-1 gap-2'
            >
              <input
                aria-label='New designation'
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='New designation, e.g. Hardware Engineer'
                className={`${inputClass} flex-1`}
              />
              <button
                type='submit'
                disabled={create.isPending || !name.trim()}
                className='rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-50'
              >
                Add
              </button>
            </form>
          )}
          <input
            aria-label='Search designations'
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder='Search…'
            className={`${inputClass} w-48`}
          />
        </div>

        <QueryError error={designations.error} />
        {Boolean(error) && <p className='mb-2 text-sm text-red-600'>{apiErrorMessage(error)}</p>}
        {designations.data && shown.length === 0 && (
          <p className='text-sm text-slate-500'>
            {designations.data.length === 0 ? 'No designations yet.' : 'Nothing matches.'}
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
                  rename.mutate({ id: d.id, name: editing.name.trim() });
                }}
                className='flex flex-1 items-center gap-2'
              >
                <input
                  aria-label={`Rename ${d.name}`}
                  required
                  autoFocus
                  maxLength={120}
                  value={editing.name}
                  onChange={(e) => setEditing({ id: d.id, name: e.target.value })}
                  className={`${inputClass} flex-1 py-1`}
                />
                <button
                  type='submit'
                  disabled={rename.isPending}
                  className='text-xs font-medium text-brand-600 hover:text-brand-500 disabled:opacity-50'
                >
                  Save
                </button>
                <button
                  type='button'
                  onClick={() => setEditing(null)}
                  className='text-xs text-slate-500 hover:text-slate-600'
                >
                  Cancel
                </button>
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
                    <button
                      type='button'
                      onClick={() => {
                        rename.reset();
                        setEditing({ id: d.id, name: d.name });
                      }}
                      className='font-medium text-brand-600 hover:text-brand-500'
                    >
                      Rename
                    </button>
                  )}
                  {can(PERMISSIONS.DESIGNATION.DELETE) &&
                    (confirming === d.id ? (
                      <span className='flex items-center gap-2'>
                        <span className='text-slate-500'>Delete?</span>
                        <button
                          type='button'
                          disabled={remove.isPending}
                          onClick={() =>
                            remove.mutate(d.id, { onSettled: () => setConfirming(null) })
                          }
                          className='font-medium text-red-600 hover:text-red-700 disabled:opacity-50'
                        >
                          Yes, delete
                        </button>
                        <button
                          type='button'
                          onClick={() => setConfirming(null)}
                          className='text-slate-500 hover:text-slate-600'
                        >
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button
                        type='button'
                        onClick={() => {
                          remove.reset();
                          setConfirming(d.id);
                        }}
                        className='text-slate-500 hover:text-red-600'
                      >
                        Delete
                      </button>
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
