import type { TileProps } from '@typeDefs/pages/Employee/DailyKpi/DailyKpi.page.type';

/** One KPI tile; `bad` adds the red border and a warning mark. */
const KpiTile = ({ label, value, note, bad }: TileProps) => (
  <div className={`rounded-xl border bg-white p-4 ${bad ? 'border-red-300' : 'border-slate-200'}`}>
    <p className='text-xs font-medium uppercase tracking-wide text-slate-500'>
      {label}
      {bad && <span className='ml-1.5 text-red-600'>⚠</span>}
    </p>
    <p className='mt-1 text-lg font-semibold text-slate-800'>{value}</p>
    {note && <p className='text-xs text-slate-500'>{note}</p>}
  </div>
);

export default KpiTile;
