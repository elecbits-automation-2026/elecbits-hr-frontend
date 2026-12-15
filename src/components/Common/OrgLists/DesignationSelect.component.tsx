import { useQuery } from '@tanstack/react-query';

import { DESIGNATIONS_QUERY_KEY, designationsApi } from '@services/api/designations.api';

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
  const { data } = useQuery({ queryKey: DESIGNATIONS_QUERY_KEY, queryFn: designationsApi.list });
  return (
    <select
      id={id}
      aria-label='Designation'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value=''>{emptyLabel}</option>
      {(data ?? []).map((d) => (
        <option key={d.id} value={d.id}>
          {d.name}
        </option>
      ))}
    </select>
  );
};

export default DesignationSelect;
