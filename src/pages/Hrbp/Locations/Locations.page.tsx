import { useState, type FormEvent } from 'react';

import type { Location, LocationInput } from '@typeDefs/services/api/locations.api.service.type';
import { apiErrorMessage } from '@utils/apiError';
import { bestPosition } from '@utils/geolocation';
import { holds } from '@utils/sections';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import {
  DangerLinkButton,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { useCreateLocation } from '@hooks/Hrbp/Locations/mutation/useCreateLocation.hook';
import { useRemoveLocation } from '@hooks/Hrbp/Locations/mutation/useRemoveLocation.hook';
import { useUpdateLocation } from '@hooks/Hrbp/Locations/mutation/useUpdateLocation.hook';
import { useLocations } from '@hooks/Hrbp/Locations/query/useLocations.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import type { Draft } from '@typeDefs/pages/Hrbp/Locations/Locations.page.type';

const EMPTY: Draft = {
  name: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  lat: '',
  lng: '',
  radiusM: '250',
  workStart: '',
  workEnd: '',
};

const draftOf = (l: Location): Draft => ({
  name: l.name,
  address: l.address ?? '',
  city: l.city ?? '',
  state: l.state ?? '',
  country: l.country ?? '',
  pincode: l.pincode ?? '',
  lat: String(l.lat),
  lng: String(l.lng),
  radiusM: String(l.radiusM),
  workStart: l.workStart ?? '',
  workEnd: l.workEnd ?? '',
});

const inputOf = (d: Draft): LocationInput => ({
  name: d.name.trim(),
  address: d.address.trim() || null,
  city: d.city.trim(),
  state: d.state.trim(),
  country: d.country.trim(),
  pincode: d.pincode.trim(),
  lat: Number(d.lat),
  lng: Number(d.lng),
  radiusM: Number(d.radiusM) || 250,
  workStart: d.workStart || null,
  workEnd: d.workEnd || null,
});

/**
 * The add / edit form. "Use my current location" fills the punch-zone centre from
 * the device (typed coordinates were 1.3 km off in the 2026-10-22 test); 6
 * decimals = the column's precision.
 */
const LocationForm = ({
  initial,
  submitLabel,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial: Draft;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (input: LocationInput) => void;
  onCancel?: () => void;
}) => {
  const [d, setD] = useState<Draft>(initial);
  const set = (k: keyof Draft, v: string) => setD({ ...d, [k]: v });
  const [locating, setLocating] = useState(false);
  const [fixNote, setFixNote] = useState<string | null>(null);

  const fillFromMyLocation = async () => {
    setLocating(true);
    setFixNote(null);
    const fix = await bestPosition(8000);
    setLocating(false);
    if (!fix) {
      setFixNote('Location unavailable, allow it in the browser, or type the coordinates.');
      return;
    }
    setD({ ...d, lat: fix.lat.toFixed(6), lng: fix.lng.toFixed(6) });
    setFixNote(
      fix.accuracyM > 100
        ? `Accurate to about ${Math.round(fix.accuracyM)} m only, a phone gives a much better fix; or set a larger radius.`
        : `Accurate to about ${Math.round(fix.accuracyM)} m.`,
    );
  };

  const field = (
    k: keyof Draft,
    label: string,
    props: Record<string, unknown> = {},
    wide = false,
  ) => (
    <InputField
      className={wide ? 'col-span-2' : ''}
      label={label}
      value={d[k]}
      onChange={(e) => set(k, e.target.value)}
      {...props}
    />
  );

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSubmit(inputOf(d));
      }}
      className='space-y-4'
    >
      <div className='grid grid-cols-2 gap-3'>
        {field(
          'name',
          'Name',
          { required: true, maxLength: 100, placeholder: 'HQ, Warehouse' },
          true,
        )}
        {field('address', 'Address (optional)', { maxLength: 300 }, true)}
        {field('city', 'City', { required: true, maxLength: 100 })}
        {field('state', 'State', { required: true, maxLength: 100 })}
        {field('country', 'Country', { required: true, maxLength: 100 })}
        {field('pincode', 'Pincode', {
          required: true,
          pattern: '[A-Za-z0-9 \\-]{3,12}',
          title: '3 to 12 letters, digits, spaces or dashes',
        })}
      </div>

      <div>
        <p className='mb-2 text-xs font-medium tracking-wide text-slate-500 uppercase'>
          Punch zone
        </p>
        <div className='grid grid-cols-3 gap-3'>
          {field('lat', 'Latitude', {
            required: true,
            type: 'number',
            step: 'any',
            min: -90,
            max: 90,
          })}
          {field('lng', 'Longitude', {
            required: true,
            type: 'number',
            step: 'any',
            min: -180,
            max: 180,
          })}
          {field('radiusM', 'Radius (m)', { type: 'number', min: 1, max: 5000 })}
          {field('workStart', 'Hours from (optional)', { type: 'time' })}
          {field('workEnd', 'Hours to (optional)', { type: 'time' })}
          <div className='flex items-end'>
            <SecondaryButton
              className='w-full px-3'
              loading={locating}
              loadingLabel='Locating…'
              onClick={() => void fillFromMyLocation()}
            >
              Use my current location
            </SecondaryButton>
          </div>
        </div>
        {fixNote && <p className='mt-2 text-xs text-slate-500'>{fixNote}</p>}
      </div>

      {Boolean(error) && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
      <div className='flex gap-2'>
        <PrimaryButton type='submit' loading={pending}>
          {submitLabel}
        </PrimaryButton>
        {onCancel && <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>}
      </div>
    </form>
  );
};

/**
 * Locations (HR): the company's offices and sites, each with its address and its
 * punch zone. A punch inside ANY location's radius is a clean office punch (in at
 * one and out at another is fine); outside every one, punching needs an approved
 * remote-work request. Each employee is based at one location, which sets their
 * workday and the payroll PT state. Add / edit / delete follow location:create,
 * location:update and location:delete.
 */
const LocationsPage = () => {
  const { me } = useMe(60_000);
  const { locations, locationsError } = useLocations();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  // Deleting asks once: the location a row is waiting to be confirmed for.
  const [confirming, setConfirming] = useState<string | null>(null);

  const can = (key: Parameters<typeof holds>[1]) => (me ? holds(me, key) : false);

  const { createLocation, isCreatingLocation, createLocationError, resetCreateLocation } =
    useCreateLocation();
  const { updateLocation, isUpdatingLocation, updateLocationError, resetUpdateLocation } =
    useUpdateLocation();
  const { removeLocation, isRemovingLocation, removeLocationError, resetRemoveLocation } =
    useRemoveLocation();

  return (
    <div className='w-full max-w-4xl space-y-4'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-800'>Locations</h1>
          <p className='text-sm text-slate-500'>
            Offices and sites, each with its address and punch zone. Employees can check in/out from
            inside any location&rsquo;s radius; outside every one, punching needs an approved
            remote-work request. Each employee&rsquo;s own location sets their workday and PT state.
          </p>
        </div>
        {can(PERMISSIONS.LOCATION.CREATE) && !adding && (
          <PrimaryButton
            className='shrink-0'
            onClick={() => {
              resetCreateLocation();
              setAdding(true);
            }}
          >
            Add location
          </PrimaryButton>
        )}
      </div>

      {adding && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='mb-3 font-semibold text-slate-800'>New location</h2>
          <LocationForm
            initial={EMPTY}
            submitLabel='Add location'
            pending={isCreatingLocation}
            error={createLocationError}
            onSubmit={(input) => createLocation(input, { onSuccess: () => setAdding(false) })}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      <QueryError error={locationsError} />
      {removeLocationError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(removeLocationError)}</p>
      )}

      {locations && locations.length === 0 && (
        <p className='rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500'>
          No locations yet, punches fall back to the office configured in the backend .env.
        </p>
      )}

      {locations?.map((l) =>
        editing === l.id ? (
          <div key={l.id} className='rounded-xl border border-brand-200 bg-white p-5'>
            <h2 className='mb-3 font-semibold text-slate-800'>Edit {l.name}</h2>
            <LocationForm
              initial={draftOf(l)}
              submitLabel='Save'
              pending={isUpdatingLocation}
              error={updateLocationError}
              onSubmit={(input) =>
                updateLocation({ id: l.id, ...input }, { onSuccess: () => setEditing(null) })
              }
              onCancel={() => setEditing(null)}
            />
          </div>
        ) : (
          <div
            key={l.id}
            className='flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm'
          >
            <div className='min-w-0 space-y-1'>
              <p className='font-semibold text-slate-800'>
                {l.name}
                <span className='ml-2 text-xs font-normal text-slate-500'>
                  {l.people} {l.people === 1 ? 'person' : 'people'} based here
                </span>
              </p>
              <p className='text-slate-600'>
                {[l.address, l.city, l.state, l.pincode, l.country].filter(Boolean).join(', ') ||
                  'No address yet'}
              </p>
              <p className='font-mono text-xs text-slate-500'>
                {l.lat}, {l.lng} · {l.radiusM} m ·{' '}
                {l.workStart ? `${l.workStart}–${l.workEnd}` : 'default hours'}
              </p>
            </div>
            <div className='flex items-center gap-3 text-xs'>
              {can(PERMISSIONS.LOCATION.UPDATE) && (
                <LinkButton
                  onClick={() => {
                    resetUpdateLocation();
                    setEditing(l.id);
                  }}
                  className='text-xs font-medium'
                >
                  Edit
                </LinkButton>
              )}
              {can(PERMISSIONS.LOCATION.DELETE) &&
                (confirming === l.id ? (
                  <span className='flex items-center gap-2'>
                    <span className='text-slate-500'>Delete {l.name}?</span>
                    <DangerLinkButton
                      loading={isRemovingLocation}
                      onClick={() => removeLocation(l.id, { onSettled: () => setConfirming(null) })}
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
                      resetRemoveLocation();
                      setConfirming(l.id);
                    }}
                    className='text-xs hover:text-red-600'
                  >
                    Delete
                  </SubtleLinkButton>
                ))}
            </div>
          </div>
        ),
      )}
    </div>
  );
};

export default LocationsPage;
