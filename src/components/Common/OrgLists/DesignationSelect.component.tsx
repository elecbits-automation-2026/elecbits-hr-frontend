import SelectField from '@components/Common/Form/SelectField.component';
import { useDesignations } from '@hooks/Common/OrgLists/query/useDesignations.hook';

/**
 * A designation picker fed by the HR-managed list (GET /designations). The value
 * is the designation id; '' is the empty choice (`emptyLabel`).
 */
const DesignationSelect = ({
  value,
  onChange,
  className,
  emptyLabel = 'No designation',
  id,
}: {
  value: string;
  onChange: (id: string) => void;
  className: string;
  emptyLabel?: string;
  id?: string;
}) => {
  const { designations: data } = useDesignations();
  return (
    <SelectField
      id={id}
      aria-label='Designation'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      selectClassName={className}
      placeholder={emptyLabel}
      options={(data ?? []).map((d) => ({ value: d.id, label: d.name }))}
    />
  );
};

export default DesignationSelect;
