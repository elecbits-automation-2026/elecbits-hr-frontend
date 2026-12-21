import { useState } from 'react';

import type { AccessSelection } from '@typeDefs/services/api/access.api.service.type';
import type { RoleEditorProps } from '@typeDefs/components/Admin/Access/RoleEditor.component.type';
import AccessTree from '@components/Admin/Access/AccessTree.component';
import { PrimaryButton, SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { EMPTY_SELECTION } from '@constants/Admin/access.constants';
import { useSaveRole } from '@hooks/Admin/Access/mutation/useSaveRole.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Role editor: a name and what it gives, picked from the permission tree. */
const RoleEditor = ({ tree, role, copyOf, onClose }: RoleEditorProps) => {
  const from = role ?? copyOf;
  const [name, setName] = useState(role?.name ?? (copyOf ? `${copyOf.name} (copy)` : ''));
  const [description, setDescription] = useState(from?.description ?? '');
  const [selection, setSelection] = useState<AccessSelection>(
    from ? { groupIds: from.groupIds, permissionIds: from.permissionIds } : EMPTY_SELECTION,
  );

  const { saveRole, isSavingRole, saveRoleError } = useSaveRole(role, { onSuccess: onClose });

  const empty = selection.groupIds.length === 0 && selection.permissionIds.length === 0;
  return (
    <div className='rounded-xl border border-brand-200 bg-white p-5'>
      <h2 className='text-lg font-semibold text-slate-800'>
        {role ? `Edit ${role.name}` : 'New role'}
      </h2>
      <div className='mt-3 grid gap-2 sm:grid-cols-2'>
        <InputField
          aria-label='Role name'
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='Role name (e.g. HR, leave only)'
        />
        <InputField
          aria-label='Who it’s for (optional)'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder='Who it’s for (optional)'
        />
      </div>
      <div className='mt-4'>
        <AccessTree groups={tree} value={selection} onChange={setSelection} />
      </div>
      {saveRoleError && (
        <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(saveRoleError)}</p>
      )}
      <div className='mt-4 flex flex-wrap items-center gap-2'>
        <PrimaryButton
          disabled={!name.trim() || empty}
          loading={isSavingRole}
          loadingLabel='Saving…'
          onClick={() =>
            saveRole({ name: name.trim(), description: description.trim() || null, ...selection })
          }
        >
          {role ? 'Save changes' : 'Create role'}
        </PrimaryButton>
        <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
        {role && role.holderCount > 0 && (
          <span className='text-xs text-slate-500'>
            Applies to all {role.holderCount} holder{role.holderCount === 1 ? '' : 's'} on their
            next request.
          </span>
        )}
      </div>
    </div>
  );
};

export default RoleEditor;
