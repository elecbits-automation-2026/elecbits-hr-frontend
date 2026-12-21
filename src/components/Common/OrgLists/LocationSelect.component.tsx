import SelectField from '@components/Common/Form/SelectField.component';
import { useLocations } from '@hooks/Common/OrgLists/query/useLocations.hook';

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
  const { locations: data } = useLocations();
  return (
    <SelectField
      id={id}
      aria-label='Location'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      selectClassName={className}
      placeholder={emptyLabel}
    >
      {(data ?? []).map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
          {l.city ? `, ${l.city}` : ''}
          {l.workStart ? ` (${l.workStart}–${l.workEnd})` : ''}
        </option>
      ))}
    </SelectField>
  );
};

export default LocationSelect;
