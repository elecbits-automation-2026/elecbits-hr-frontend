import { useQuery } from '@tanstack/react-query';

import { LOCATIONS_QUERY_KEY, locationsApi } from '@services/api/locations.api';

/**
 * A location picker fed by the HR-managed list (GET /locations). The value is the
 * location id; '' is the empty choice (`emptyLabel`). Each option shows the city
 * and the location's own working hours, when it has them.
 */
const LocationSelect = ({
  value,
  onChange,
  className,
  emptyLabel = 'No location',
  id,
}: {
  value: string;
  onChange: (id: string) => void;
  className: string;
  emptyLabel?: string;
  id?: string;
}) => {
  const { data } = useQuery({ queryKey: LOCATIONS_QUERY_KEY, queryFn: locationsApi.list });
  return (
    <select
      id={id}
      aria-label='Location'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value=''>{emptyLabel}</option>
      {(data ?? []).map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
          {l.city ? `, ${l.city}` : ''}
          {l.workStart ? ` (${l.workStart}–${l.workEnd})` : ''}
        </option>
      ))}
    </select>
  );
};

export default LocationSelect;
