import BarList from '@components/Common/Charts/BarList.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import type { BarListRow } from '@typeDefs/components/Common/Charts/BarList.component.type';
import type { PolicyTrackerPanelProps } from '@typeDefs/pages/Hrbp/Policies/PolicyTrackerPanel.component.type';
import { CELL, countsFor } from '@pages/Hrbp/Policies/Policies.data';

/**
 * The Acknowledgements tab: coverage totals, per-policy bars and the person-by-policy grid.
 * The filters live on the page, so they survive a switch to Manage and back.
 */
const PolicyTrackerPanel = ({
  tracker,
  department,
  onDepartment,
  missingOnly,
  onMissingOnly,
}: PolicyTrackerPanelProps) => {
  const departments = [
    ...new Set(tracker.rows.map((r) => r.employee.department ?? 'No department')),
  ].sort();
  const inDepartment = tracker.rows.filter(
    (r) => !department || (r.employee.department ?? 'No department') === department,
  );
  const shownRows = missingOnly
    ? inDepartment.filter((r) => r.cells.some((c) => c.state !== 'ok'))
    : inDepartment;

  // Totals follow the department filter, never the "missing only" view.
  const cells = inDepartment.flatMap((r) => r.cells);
  const okCount = cells.filter((c) => c.state === 'ok').length;
  const staleCount = cells.filter((c) => c.state === 'stale').length;
  const coverage = cells.length > 0 ? Math.round((okCount / cells.length) * 100) : null;
  const fullyCovered = inDepartment.filter((r) => r.cells.every((c) => c.state === 'ok')).length;

  const policyBars: BarListRow[] = tracker.policies.map((p) => {
    const n = countsFor(p.id, inDepartment);
    return {
      key: p.id,
      label: p.title,
      value: n.total > 0 ? Math.round((n.ok / n.total) * 100) : 0,
      hint: `${n.ok} current · ${n.stale} old version · ${n.none} never signed`,
    };
  });

  return (
    <>
      <div className='mb-4 flex flex-wrap items-center gap-3 text-sm'>
        <SelectField
          aria-label='Department'
          value={department}
          onChange={(e) => onDepartment(e.target.value)}
          selectClassName='px-2 py-1'
          placeholder='All departments'
          options={departments.map((d) => ({ value: d, label: d }))}
        />
        <CheckboxField
          label='Only people with something missing'
          checked={missingOnly}
          onChange={(e) => onMissingOnly(e.target.checked)}
          className='items-center gap-1.5'
        />
      </div>
      <div className='mb-4 flex flex-wrap gap-4 text-sm'>
        <span
          className={`font-medium ${
            (coverage ?? 0) >= 90
              ? 'text-green-700'
              : (coverage ?? 0) >= 60
                ? 'text-amber-700'
                : 'text-red-600'
          }`}
        >
          {coverage}% acknowledged
        </span>
        <span className='text-slate-500'>
          {fullyCovered}/{inDepartment.length} people fully covered
        </span>
        {staleCount > 0 && (
          <span className='text-amber-700'>
            {staleCount} signatures on an old version, those people need to sign again
          </span>
        )}
      </div>
      <div className='mb-4'>
        <BarList
          title='Signed the current version, by policy'
          rows={policyBars}
          format={(n) => `${n}%`}
          max={100}
          empty='Nobody in this view.'
        />
      </div>
      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>
          <thead>
            <tr className='text-left text-xs uppercase tracking-wide text-slate-500'>
              <th className='sticky left-0 bg-white py-2 pr-4'>Person</th>
              <th className='px-2 py-2 text-center font-medium'>Signed</th>
              {tracker.policies.map((p) => (
                <th key={p.id} className='px-2 py-2 text-center font-medium'>
                  {p.title}
                  <span className='block text-xs normal-case text-slate-500'>v{p.version}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.length === 0 && (
              <tr>
                <td
                  colSpan={tracker.policies.length + 2}
                  className='py-4 text-center text-sm text-slate-500'
                >
                  {missingOnly ? 'Everyone in this view is up to date.' : 'Nobody in this view.'}
                </td>
              </tr>
            )}
            {shownRows.map((r) => {
              const signed = r.cells.filter((c) => c.state === 'ok').length;
              return (
                <tr key={r.employee.id} className='border-t border-slate-100'>
                  <td className='sticky left-0 bg-white py-2 pr-4'>
                    <span className='font-medium text-slate-700'>{r.employee.name}</span>
                    <span className='ml-2 text-xs text-slate-500'>{r.employee.employeeCode}</span>
                  </td>
                  <td
                    className={`px-2 py-2 text-center text-xs tabular-nums ${
                      signed === r.cells.length ? 'text-green-700' : 'text-slate-600'
                    }`}
                  >
                    {signed}/{r.cells.length}
                  </td>
                  {r.cells.map((c) => (
                    <td key={c.policyId} className='px-2 py-2 text-center'>
                      <span
                        title={c.ackedVersion ? `signed v${c.ackedVersion}` : 'never acknowledged'}
                        className={`inline-block min-w-8 rounded-full px-2 py-0.5 text-xs ${CELL[c.state].cls}`}
                      >
                        {CELL[c.state].label}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default PolicyTrackerPanel;
