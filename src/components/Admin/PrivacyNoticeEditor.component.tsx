import { useState, type FormEvent, type ReactNode } from 'react';

import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import type { PrivacyNotice } from '@typeDefs/components/Admin/PrivacyNoticeEditor.component.type';

/**
 * Editor for the `privacy.notice` setting: the notice text and its version.
 * Changing the version asks everyone to accept again at their next visit, so
 * the editor says so when the text changed but the version did not.
 */
const PrivacyNoticeEditor = ({
  value,
  onSave,
  children,
}: {
  value: PrivacyNotice;
  onSave: (v: PrivacyNotice) => void;
  children?: ReactNode;
}) => {
  const [draft, setDraft] = useState(value);
  const textChanged = draft.text.trim() !== value.text.trim();
  const versionSame = draft.version.trim() === value.version.trim();

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({ version: draft.version.trim(), text: draft.text.trim() });
      }}
      className='space-y-3'
    >
      <InputField
        label='Version (change it to ask everyone to accept again)'
        type='text'
        value={draft.version}
        maxLength={40}
        onChange={(e) => setDraft({ ...draft, version: e.target.value })}
        inputClassName='block w-48'
      />
      <TextareaField
        label='Notice text'
        value={draft.text}
        rows={14}
        maxLength={20_000}
        onChange={(e) => setDraft({ ...draft, text: e.target.value })}
        textareaClassName='block font-mono text-xs leading-relaxed'
      />
      {textChanged && versionSame && (
        <p className='text-xs text-amber-700'>
          The text changed but the version did not, people who already accepted won&rsquo;t be asked
          to read it again.
        </p>
      )}
      {children}
    </form>
  );
};

export default PrivacyNoticeEditor;
