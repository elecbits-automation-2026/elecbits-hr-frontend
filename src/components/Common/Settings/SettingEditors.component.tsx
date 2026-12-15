import { useState, type FormEvent, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

import type { AwardCatalogEntry } from '@app-types/api.types';
import { LOCATIONS_QUERY_KEY, locationsApi } from '@services/api/locations.api';
import { concernsApi } from '@services/api/concerns.api';
import { departmentsApi, homeUnits } from '@services/api/departments.api';

import { FIELD_LABELS, LEAVE_TYPE_LABELS, SATURDAY_LABELS } from './settingLabels';

/*
 * One editor per setting VALUE SHAPE. Each keeps a string draft, converts on
 * submit and calls onSave; `children` is the card's Save button, rendered
 * inside the form. The backend registry is the real validation.
 */

const inputClass = 'rounded-md border border-slate-300 px-3 py-2 text-sm';

export type Save = (value: unknown) => void;

interface EditorProps<T> {
  value: T;
  onSave: Save;
  children: ReactNode;
}

const CADENCES: AwardCatalogEntry['cadence'][] = ['any', 'monthly', 'quarterly'];

export const NumberEditor = ({ value, onSave, children }: EditorProps<number>) => {
  const [draft, setDraft] = useState(String(value));
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave(Number(draft));
      }}
      className='flex flex-wrap items-end gap-2'
    >
      <input
        aria-label='Value'
        required
        type='number'
        min={0}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className={`${inputClass} w-32`}
      />
      {children}
    </form>
  );
};

/** Several numbers; with `nullable`, a blank field saves as null ("not set"). */
export const NumberFieldsEditor = ({
  value,
  onSave,
  children,
  nullable = false,
  decimals = false,
}: EditorProps<Record<string, number | null>> & { nullable?: boolean; decimals?: boolean }) => {
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(Object.entries(value).map(([k, v]) => [k, v === null ? '' : String(v)])),
  );
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave(
          Object.fromEntries(
            Object.entries(draft).map(([k, v]) => [
              k,
              nullable && v.trim() === '' ? null : Number(v),
            ]),
          ),
        );
      }}
      className='flex flex-wrap items-end gap-2'
    >
      {Object.keys(draft).map((field) => (
        <label key={field} className='text-xs text-slate-500'>
          {FIELD_LABELS[field] ?? field}
          <input
            required={!nullable}
            type='number'
            min={0}
            step={decimals ? 'any' : undefined}
            value={draft[field]}
            placeholder={nullable ? 'not set' : undefined}
            onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
            className={`${inputClass} mt-1 block w-36`}
          />
        </label>
      ))}
      {children}
    </form>
  );
};

export const WorkWeekEditor = ({
  value,
  onSave,
  children,
}: EditorProps<{ saturdays: string; effectiveFrom?: string }>) => {
  const [saturdays, setSaturdays] = useState(value.saturdays);
  const [effectiveFrom, setEffectiveFrom] = useState(value.effectiveFrom ?? '');
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({ saturdays, effectiveFrom });
      }}
      className='flex flex-wrap items-end gap-2'
    >
      <select
        aria-label='Working Saturdays'
        value={saturdays}
        onChange={(e) => setSaturdays(e.target.value)}
        className={inputClass}
      >
        {Object.entries(SATURDAY_LABELS).map(([k, label]) => (
          <option key={k} value={k}>
            {label}
          </option>
        ))}
      </select>
      <label className='text-xs text-slate-500'>
        Applies from
        <input
          required
          type='date'
          value={effectiveFrom}
          onChange={(e) => setEffectiveFrom(e.target.value)}
          className={`${inputClass} mt-1 block`}
        />
      </label>
      {children}
    </form>
  );
};

export const WorkHoursEditor = ({
  value,
  onSave,
  children,
}: EditorProps<{ workStart: string; workEnd: string; graceMinutes: number }>) => {
  const [workStart, setWorkStart] = useState(value.workStart);
  const [workEnd, setWorkEnd] = useState(value.workEnd);
  const [grace, setGrace] = useState(String(value.graceMinutes));
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({ workStart, workEnd, graceMinutes: Number(grace) });
      }}
      className='flex flex-wrap items-end gap-2'
    >
      <label className='text-xs text-slate-500'>
        Starts
        <input
          required
          type='time'
          value={workStart}
          onChange={(e) => setWorkStart(e.target.value)}
          className={`${inputClass} mt-1 block`}
        />
      </label>
      <label className='text-xs text-slate-500'>
        Ends
        <input
          required
          type='time'
          value={workEnd}
          onChange={(e) => setWorkEnd(e.target.value)}
          className={`${inputClass} mt-1 block`}
        />
      </label>
      <label className='text-xs text-slate-500'>
        Grace (minutes)
        <input
          required
          type='number'
          min={0}
          max={120}
          value={grace}
          onChange={(e) => setGrace(e.target.value)}
          className={`${inputClass} mt-1 block w-28`}
        />
      </label>
      {children}
    </form>
  );
};

/** Hour rules: the half-day and short-day limits and the date they apply from. */
export const HourRulesEditor = ({
  value,
  onSave,
  children,
}: EditorProps<{
  halfDayBelowHours: number;
  shortDayBelowHours: number;
  effectiveFrom: string;
}>) => {
  const [half, setHalf] = useState(String(value.halfDayBelowHours));
  const [short, setShort] = useState(String(value.shortDayBelowHours));
  const [effectiveFrom, setEffectiveFrom] = useState(value.effectiveFrom);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({
          halfDayBelowHours: Number(half),
          shortDayBelowHours: Number(short),
          effectiveFrom,
        });
      }}
      className='flex flex-wrap items-end gap-2'
    >
      <label className='text-xs text-slate-500'>
        Half day below (hours)
        <input
          required
          type='number'
          min={0}
          max={12}
          step={0.5}
          value={half}
          onChange={(e) => setHalf(e.target.value)}
          className={`${inputClass} mt-1 block w-32`}
        />
      </label>
      <label className='text-xs text-slate-500'>
        Notify below (hours)
        <input
          required
          type='number'
          min={0}
          max={16}
          step={0.5}
          value={short}
          onChange={(e) => setShort(e.target.value)}
          className={`${inputClass} mt-1 block w-32`}
        />
      </label>
      <label className='text-xs text-slate-500'>
        Applies from
        <input
          required
          type='date'
          value={effectiveFrom}
          onChange={(e) => setEffectiveFrom(e.target.value)}
          className={`${inputClass} mt-1 block`}
        />
      </label>
      {children}
    </form>
  );
};

/** Free-text fields for an object of strings (e.g. the payslip header). */
export const TextFieldsEditor = ({
  value,
  onSave,
  children,
}: EditorProps<Record<string, string>>) => {
  const [draft, setDraft] = useState(value);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()])));
      }}
      className='flex flex-wrap items-end gap-2'
    >
      {Object.keys(draft).map((field) => (
        <label key={field} className='min-w-[16rem] flex-1 text-xs text-slate-500'>
          {FIELD_LABELS[field] ?? field}
          <input
            type='text'
            value={draft[field]}
            onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
            className={`${inputClass} mt-1 block w-full`}
          />
        </label>
      ))}
      {children}
    </form>
  );
};

/** On/off switches for an object of booleans; `labels` overrides FIELD_LABELS per key. */
export const ToggleFieldsEditor = ({
  value,
  onSave,
  children,
  labels = {},
}: EditorProps<Record<string, boolean>> & { labels?: Record<string, string> }) => {
  const [draft, setDraft] = useState(value);
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave(draft);
      }}
      className='flex flex-wrap items-center gap-4'
    >
      {Object.keys(draft).map((field) => (
        <label key={field} className='flex items-center gap-2 text-sm text-slate-600'>
          <input
            type='checkbox'
            checked={draft[field]}
            onChange={(e) => setDraft({ ...draft, [field]: e.target.checked })}
            className='h-4 w-4'
          />
          {labels[field] ?? FIELD_LABELS[field] ?? field}
        </label>
      ))}
      {children}
    </form>
  );
};

/** An ordered subset of leave types: checked ones are used, top first. */
export const OrderedLeaveTypesEditor = ({ value, onSave, children }: EditorProps<string[]>) => {
  const all = Object.keys(LEAVE_TYPE_LABELS);
  const [order, setOrder] = useState(() => [...value, ...all.filter((t) => !value.includes(t))]);
  const [on, setOn] = useState(() => new Set(value));

  const move = (i: number, by: -1 | 1) => {
    const next = [...order];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    setOrder(next);
  };
  const chosen = order.filter((t) => on.has(t));

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave(chosen);
      }}
      className='space-y-2'
    >
      <ol className='space-y-1'>
        {order.map((t, i) => (
          <li key={t} className='flex items-center gap-2 text-sm text-slate-600'>
            <input
              aria-label={LEAVE_TYPE_LABELS[t]}
              type='checkbox'
              checked={on.has(t)}
              onChange={(e) => {
                const next = new Set(on);
                if (e.target.checked) next.add(t);
                else next.delete(t);
                setOn(next);
              }}
              className='h-4 w-4'
            />
            <span className='w-28'>{LEAVE_TYPE_LABELS[t]}</span>
            <button
              type='button'
              disabled={i === 0}
              onClick={() => move(i, -1)}
              className='text-xs text-slate-500 hover:text-slate-700 disabled:opacity-30'
            >
              ↑
            </button>
            <button
              type='button'
              disabled={i === order.length - 1}
              onClick={() => move(i, 1)}
              className='text-xs text-slate-500 hover:text-slate-700 disabled:opacity-30'
            >
              ↓
            </button>
          </li>
        ))}
      </ol>
      <div className='flex flex-wrap items-center gap-3'>
        <span className='text-xs text-slate-500'>
          {chosen.length === 0
            ? 'Nothing selected — every unmarked absent day becomes LOP.'
            : `Absence is covered from ${chosen.map((t) => LEAVE_TYPE_LABELS[t]).join(', then ')}; the rest is LOP.`}
        </span>
        {children}
      </div>
    </form>
  );
};

type PtSlab = { fromMonthly: number; amount: number; februaryAmount: number | null };
type PtState = { state: string; zoneNames: string[]; slabs: PtSlab[] };

/**
 * Professional tax by state: each state applies to the locations whose own state
 * matches it; a location without a matching state falls back to the name
 * matchers. A live preview shows which locations land in each state (the same
 * rule payroll runs), next to the monthly slab table.
 */
export const PtStatesEditor = ({ value, onSave, children }: EditorProps<{ states: PtState[] }>) => {
  const [states, setStates] = useState<PtState[]>(value.states);
  const locations = useQuery({ queryKey: LOCATIONS_QUERY_KEY, queryFn: locationsApi.list });
  const setState = (i: number, patch: Partial<PtState>) =>
    setStates(states.map((st, idx) => (idx === i ? { ...st, ...patch } : st)));
  const setSlab = (i: number, j: number, patch: Partial<PtSlab>) =>
    setState(i, { slabs: states[i]!.slabs.map((sl, k) => (k === j ? { ...sl, ...patch } : sl)) });
  // Mirrors the backend's ptStateFor: the location's state first, else its name.
  const ptStateOf = (l: { name: string; state: string | null }): string | null => {
    const state = (l.state ?? '').trim().toLowerCase();
    const byState = state ? states.find((st) => st.state.trim().toLowerCase() === state) : null;
    if (byState) return byState.state;
    const name = l.name.toLowerCase();
    return (
      states.find((st) =>
        st.zoneNames.some((n) => n.trim() && name.includes(n.trim().toLowerCase())),
      )?.state ?? null
    );
  };
  const matchedLocations = (st: PtState) =>
    (locations.data ?? []).filter((l) => ptStateOf(l) === st.state).map((l) => l.name);

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({
          states: states.map((st) => ({
            state: st.state.trim(),
            zoneNames: st.zoneNames.map((z) => z.trim()).filter((z) => z.length >= 2),
            slabs: st.slabs,
          })),
        });
      }}
      className='space-y-3'
    >
      {states.length === 0 && (
        <p className='text-xs text-slate-500'>No states — nobody pays professional tax.</p>
      )}
      {states.map((st, i) => {
        const matched = matchedLocations(st);
        return (
          <div key={i} className='space-y-2 rounded-lg border border-slate-200 p-3'>
            <div className='flex flex-wrap items-end gap-2'>
              <label className='text-xs text-slate-500'>
                State
                <input
                  value={st.state}
                  onChange={(e) => setState(i, { state: e.target.value })}
                  className={`${inputClass} mt-1 block w-44`}
                />
              </label>
              <label className='min-w-[14rem] flex-1 text-xs text-slate-500'>
                Also locations named (for ones with no state — comma separated)
                <input
                  value={st.zoneNames.join(', ')}
                  onChange={(e) =>
                    setState(i, { zoneNames: e.target.value.split(',').map((z) => z.trimStart()) })
                  }
                  className={`${inputClass} mt-1 block w-full`}
                />
              </label>
              <button
                type='button'
                onClick={() => setStates(states.filter((_, idx) => idx !== i))}
                className='pb-2 text-xs text-red-600 hover:text-red-700'
              >
                Remove state
              </button>
            </div>
            <p className='text-xs text-slate-500'>
              {matched.length > 0
                ? `Matches: ${matched.join(', ')}`
                : 'Matches no location yet — nobody is taxed here.'}
            </p>
            <div className='overflow-x-auto'>
              <table className='text-xs'>
                <thead>
                  <tr className='text-slate-500'>
                    <th className='pr-2 text-left font-medium'>From salary (₹/mo)</th>
                    <th className='pr-2 text-left font-medium'>PT (₹/mo)</th>
                    <th className='pr-2 text-left font-medium'>February (blank = same)</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {st.slabs.map((sl, j) => (
                    <tr key={j}>
                      {(['fromMonthly', 'amount'] as const).map((k) => (
                        <td key={k} className='pr-2 py-0.5'>
                          <input
                            aria-label={k === 'fromMonthly' ? 'From salary (₹/mo)' : 'PT (₹/mo)'}
                            type='number'
                            min={0}
                            value={sl[k]}
                            onChange={(e) => setSlab(i, j, { [k]: Number(e.target.value) })}
                            className={`${inputClass} w-28`}
                          />
                        </td>
                      ))}
                      <td className='pr-2 py-0.5'>
                        <input
                          aria-label='February PT (₹/mo)'
                          type='number'
                          min={0}
                          value={sl.februaryAmount ?? ''}
                          onChange={(e) =>
                            setSlab(i, j, {
                              februaryAmount: e.target.value === '' ? null : Number(e.target.value),
                            })
                          }
                          className={`${inputClass} w-28`}
                        />
                      </td>
                      <td>
                        {st.slabs.length > 1 && (
                          <button
                            type='button'
                            onClick={() =>
                              setState(i, { slabs: st.slabs.filter((_, k) => k !== j) })
                            }
                            className='text-slate-500 hover:text-red-600'
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type='button'
              onClick={() =>
                setState(i, {
                  slabs: [...st.slabs, { fromMonthly: 0, amount: 0, februaryAmount: null }],
                })
              }
              className='text-xs text-brand-600 hover:underline'
            >
              + slab
            </button>
          </div>
        );
      })}
      <div className='flex flex-wrap items-center gap-3'>
        <button
          type='button'
          onClick={() =>
            setStates([
              ...states,
              {
                state: '',
                zoneNames: [],
                slabs: [{ fromMonthly: 0, amount: 0, februaryAmount: null }],
              },
            ])
          }
          className='rounded-md border border-dashed border-slate-300 px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-50'
        >
          + state
        </button>
        {children}
      </div>
    </form>
  );
};

interface AwardRow {
  code: string;
  name: string;
  cadence: AwardCatalogEntry['cadence'];
  valueInr: string;
  team: boolean;
  /** Existing codes are fixed — nominations reference them. */
  isNew: boolean;
}

export const AwardCatalogEditor = ({
  value,
  onSave,
  children,
}: EditorProps<Record<string, AwardCatalogEntry>>) => {
  const [rows, setRows] = useState<AwardRow[]>(() =>
    Object.entries(value).map(([code, a]) => ({
      ...a,
      code,
      valueInr: String(a.valueInr),
      team: a.team ?? false,
      isNew: false,
    })),
  );
  const [localError, setLocalError] = useState<string | null>(null);
  const patch = (i: number, p: Partial<AwardRow>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const codes = rows.map((r) => r.code.trim());
    if (new Set(codes).size !== codes.length) {
      setLocalError('Two awards share a code — codes must be unique.');
      return;
    }
    setLocalError(null);
    onSave(
      Object.fromEntries(
        rows.map((r) => [
          r.code.trim(),
          {
            name: r.name.trim(),
            cadence: r.cadence,
            valueInr: Number(r.valueInr),
            team: r.team,
          },
        ]),
      ),
    );
  };

  return (
    <form onSubmit={submit} className='space-y-2'>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='text-left text-xs text-slate-500'>
              <th className='pb-1 font-normal'>Code</th>
              <th className='pb-1 font-normal'>Name</th>
              <th className='pb-1 font-normal'>Cadence</th>
              <th className='pb-1 font-normal'>Value (₹)</th>
              <th
                className='pb-1 font-normal'
                title='Can go to several people; the value is split equally'
              >
                Team
              </th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className='py-1 pr-2'>
                  {r.isNew ? (
                    <input
                      aria-label='Award code'
                      required
                      pattern='[a-z][a-z0-9_]{1,30}'
                      title='lowercase letters, digits and _ (e.g. spot_award)'
                      value={r.code}
                      onChange={(e) => patch(i, { code: e.target.value })}
                      placeholder='spot_award'
                      className={`${inputClass} w-36 font-mono`}
                    />
                  ) : (
                    <span className='font-mono text-xs text-slate-500'>{r.code}</span>
                  )}
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='Award name'
                    required
                    minLength={2}
                    maxLength={60}
                    value={r.name}
                    onChange={(e) => patch(i, { name: e.target.value })}
                    className={`${inputClass} w-full min-w-40`}
                  />
                </td>
                <td className='py-1 pr-2'>
                  <select
                    aria-label='Cadence'
                    value={r.cadence}
                    onChange={(e) => patch(i, { cadence: e.target.value as AwardRow['cadence'] })}
                    className={inputClass}
                  >
                    {CADENCES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </td>
                <td className='py-1 pr-2'>
                  <input
                    aria-label='Value (₹)'
                    required
                    type='number'
                    min={0}
                    value={r.valueInr}
                    onChange={(e) => patch(i, { valueInr: e.target.value })}
                    className={`${inputClass} w-32`}
                  />
                </td>
                <td className='py-1 pr-2 text-center'>
                  <input
                    type='checkbox'
                    aria-label='Team award'
                    checked={r.team}
                    onChange={(e) => patch(i, { team: e.target.checked })}
                    className='h-4 w-4'
                  />
                </td>
                <td className='py-1 text-right'>
                  <button
                    type='button'
                    onClick={() => setRows(rows.filter((_, j) => j !== i))}
                    className='text-xs text-slate-500 hover:text-red-600'
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        <button
          type='button'
          onClick={() =>
            setRows([
              ...rows,
              { code: '', name: '', cadence: 'any', valueInr: '0', team: false, isNew: true },
            ])
          }
          className='rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50'
        >
          + Add award
        </button>
        {children}
      </div>
      {localError && <p className='text-sm text-red-600'>{localError}</p>}
    </form>
  );
};

/** A list of people (e.g. the Management Review Committee), picked by name. */
export const PeopleListEditor = ({
  value,
  onSave,
  children,
}: EditorProps<{ employeeIds: string[] }>) => {
  const [ids, setIds] = useState(value.employeeIds);
  const [pick, setPick] = useState('');
  const directory = useQuery({
    queryKey: ['concern-people'],
    queryFn: concernsApi.people,
    staleTime: 5 * 60_000,
  });
  const people = directory.data ?? [];
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? 'Unknown person';
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({ employeeIds: ids });
      }}
      className='space-y-2'
    >
      {ids.length === 0 && <p className='text-xs text-slate-500'>Nobody yet.</p>}
      <ul className='flex flex-wrap gap-2'>
        {ids.map((id) => (
          <li
            key={id}
            className='flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700'
          >
            {nameOf(id)}
            <button
              type='button'
              onClick={() => setIds(ids.filter((x) => x !== id))}
              className='text-slate-500 hover:text-red-600'
              aria-label={`Remove ${nameOf(id)}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className='flex flex-wrap items-end gap-2'>
        <select
          aria-label='Add a person'
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          className={`${inputClass} min-w-[16rem]`}
        >
          <option value=''>Add a person…</option>
          {people
            .filter((p) => !ids.includes(p.id))
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.employeeCode}
              </option>
            ))}
        </select>
        <button
          type='button'
          disabled={!pick}
          onClick={() => {
            setIds([...ids, pick]);
            setPick('');
          }}
          className='rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40'
        >
          Add
        </button>
        {children}
      </div>
    </form>
  );
};

/** One department, or none (`hiring.hrDepartment`). */
export const DepartmentEditor = ({
  value,
  onSave,
  children,
}: EditorProps<{ departmentId: string | null }>) => {
  const [id, setId] = useState(value.departmentId ?? '');
  const departments = useQuery({ queryKey: ['departments'], queryFn: departmentsApi.list });
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({ departmentId: id || null });
      }}
      className='flex flex-wrap items-end gap-2'
    >
      <select
        aria-label='Department'
        value={id}
        onChange={(e) => setId(e.target.value)}
        className={`${inputClass} min-w-[16rem]`}
      >
        <option value=''>Not set</option>
        {homeUnits(departments.data).map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
      {children}
    </form>
  );
};

export type DepartmentTargets = {
  updatesOnTimePct: number;
  attainmentPct: number;
  departments: Array<{
    departmentId: string;
    kpi: string;
    updatesOnTimePct: number | null;
    attainmentPct: number | null;
  }>;
};

const pctOrNull = (s: string): number | null => (s.trim() === '' ? null : Number(s));

/**
 * Department KPI targets (`performance.departmentTargets`): the company
 * targets, then one optional row per department — its KPI line and its own
 * targets (blank = the company's).
 */
export const DepartmentTargetsEditor = ({
  value,
  onSave,
  children,
}: EditorProps<DepartmentTargets>) => {
  const departments = useQuery({ queryKey: ['departments'], queryFn: departmentsApi.list });
  const [updates, setUpdates] = useState(String(value.updatesOnTimePct));
  const [attainment, setAttainment] = useState(String(value.attainmentPct));
  const [rows, setRows] = useState(
    value.departments.map((d) => ({
      departmentId: d.departmentId,
      kpi: d.kpi,
      updates: d.updatesOnTimePct === null ? '' : String(d.updatesOnTimePct),
      attainment: d.attainmentPct === null ? '' : String(d.attainmentPct),
    })),
  );
  const [adding, setAdding] = useState('');
  const units = homeUnits(departments.data);
  const nameOf = (id: string) => units.find((d) => d.id === id)?.name ?? 'Removed department';
  const free = units.filter((d) => !rows.some((r) => r.departmentId === d.id));
  const setRow = (i: number, patch: Partial<(typeof rows)[number]>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({
          updatesOnTimePct: Number(updates),
          attainmentPct: Number(attainment),
          departments: rows.map((r) => ({
            departmentId: r.departmentId,
            kpi: r.kpi.trim(),
            updatesOnTimePct: pctOrNull(r.updates),
            attainmentPct: pctOrNull(r.attainment),
          })),
        });
      }}
      className='space-y-3'
    >
      <div className='flex flex-wrap gap-4'>
        <label className='space-y-1 text-xs text-slate-600'>
          <span className='block'>Company: updates on time (%)</span>
          <input
            type='number'
            min={0}
            max={100}
            required
            value={updates}
            onChange={(e) => setUpdates(e.target.value)}
            className={`${inputClass} w-28`}
          />
        </label>
        <label className='space-y-1 text-xs text-slate-600'>
          <span className='block'>Company: goal attainment (%)</span>
          <input
            type='number'
            min={0}
            max={100}
            required
            value={attainment}
            onChange={(e) => setAttainment(e.target.value)}
            className={`${inputClass} w-28`}
          />
        </label>
      </div>
      {rows.length > 0 && (
        <div className='space-y-2'>
          {rows.map((r, i) => (
            <div
              key={r.departmentId}
              className='grid gap-2 rounded-md border border-slate-200 p-2 md:grid-cols-[10rem_1fr_6rem_6rem_auto]'
            >
              <span className='self-center text-sm font-medium text-slate-700'>
                {nameOf(r.departmentId)}
              </span>
              <input
                aria-label='What this department is measured on'
                value={r.kpi}
                maxLength={300}
                onChange={(e) => setRow(i, { kpi: e.target.value })}
                placeholder='What this department is measured on'
                className={inputClass}
              />
              <input
                aria-label='Updates %'
                type='number'
                min={0}
                max={100}
                value={r.updates}
                onChange={(e) => setRow(i, { updates: e.target.value })}
                placeholder='Updates %'
                title='Updates on time % (blank = company)'
                className={inputClass}
              />
              <input
                aria-label='Goals %'
                type='number'
                min={0}
                max={100}
                value={r.attainment}
                onChange={(e) => setRow(i, { attainment: e.target.value })}
                placeholder='Goals %'
                title='Goal attainment % (blank = company)'
                className={inputClass}
              />
              <button
                type='button'
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
                className='text-xs text-red-600 hover:underline'
              >
                Remove
              </button>
            </div>
          ))}
          <p className='text-xs text-slate-500'>A blank target uses the company target.</p>
        </div>
      )}
      <div className='flex flex-wrap items-center gap-2'>
        <select
          aria-label='Add a department'
          value={adding}
          onChange={(e) => setAdding(e.target.value)}
          className={`${inputClass} min-w-[14rem]`}
        >
          <option value=''>Add a department…</option>
          {free.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <button
          type='button'
          disabled={!adding}
          onClick={() => {
            setRows([...rows, { departmentId: adding, kpi: '', updates: '', attainment: '' }]);
            setAdding('');
          }}
          className='rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50'
        >
          Add
        </button>
        {children}
      </div>
    </form>
  );
};

/** Same cap as the backend registry (LOGO_MAX_BYTES). */
const LOGO_MAX_BYTES = 60 * 1024;

type PayslipHeader = { companyName: string; address: string; logo: string | null };

/**
 * Payslip header: company name, address and an optional logo (PNG / JPEG up
 * to 60 KB), kept as a data URL in the setting. The backend re-checks the
 * real file type and size.
 */
export const PayslipHeaderEditor = ({ value, onSave, children }: EditorProps<PayslipHeader>) => {
  const [draft, setDraft] = useState<PayslipHeader>({ ...value, logo: value.logo ?? null });
  const [logoError, setLogoError] = useState<string | null>(null);

  const pickLogo = (file: File | undefined) => {
    setLogoError(null);
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setLogoError('Choose a PNG or JPEG image.');
      return;
    }
    if (file.size > LOGO_MAX_BYTES) {
      setLogoError(
        `The logo must be under ${LOGO_MAX_BYTES / 1024} KB — this one is ${Math.ceil(file.size / 1024)} KB.`,
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setDraft((d) => ({ ...d, logo: String(reader.result) }));
    reader.onerror = () => setLogoError('Could not read that file.');
    reader.readAsDataURL(file);
  };

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSave({
          companyName: draft.companyName.trim(),
          address: draft.address.trim(),
          logo: draft.logo,
        });
      }}
      className='space-y-3'
    >
      <div className='flex flex-wrap gap-2'>
        <label className='min-w-[16rem] flex-1 text-xs text-slate-500'>
          {FIELD_LABELS.companyName ?? 'Company name'}
          <input
            type='text'
            value={draft.companyName}
            onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
            className={`${inputClass} mt-1 block w-full`}
          />
        </label>
        <label className='min-w-[16rem] flex-1 text-xs text-slate-500'>
          {FIELD_LABELS.address ?? 'Address'}
          <input
            type='text'
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className={`${inputClass} mt-1 block w-full`}
          />
        </label>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <span className='text-xs text-slate-500'>Logo</span>
        {draft.logo ? (
          <img
            src={draft.logo}
            alt='Payslip logo'
            className='h-12 w-12 rounded-md border border-slate-200 bg-white object-contain p-1'
          />
        ) : (
          <span className='text-xs text-slate-500'>None</span>
        )}
        <label className='cursor-pointer rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50'>
          {draft.logo ? 'Replace' : 'Upload'}
          <input
            type='file'
            accept='image/png,image/jpeg'
            className='hidden'
            onChange={(e) => {
              pickLogo(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        {draft.logo && (
          <button
            type='button'
            onClick={() => setDraft({ ...draft, logo: null })}
            className='text-xs text-slate-500 hover:text-red-600'
          >
            Remove
          </button>
        )}
        <span className='text-xs text-slate-500'>
          PNG or JPEG, up to 60 KB; a square logo looks best.
        </span>
      </div>
      {logoError && <p className='text-xs text-red-600'>{logoError}</p>}
      {children}
    </form>
  );
};
