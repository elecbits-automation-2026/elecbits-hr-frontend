import type { AssetDetail } from '@typeDefs/services/api/ops.api.service.type';
import {
  ASSET_STATUS_LABELS,
  CONDITION_LABELS,
  EVENT_LABELS,
  INCIDENT_KIND_LABELS,
  PASS_STATUS_CLASS,
  PASS_STATUS_LABELS,
  chipClass,
  fmtDay,
  fmtWhen,
} from '@constants/Common/ops.constants';

import CloseIncident from './CloseIncident.component';

/** The drawer's lower half: incidents, gate passes and the full history. */
const AssetHistory = ({ assetId, a }: { assetId: string; a: AssetDetail }) => (
  <>
    {a.incidents.length > 0 && (
      <section className='space-y-2'>
        <h3 className='text-sm font-semibold text-slate-700'>Incidents</h3>
        {a.incidents.map((i) => (
          <div key={i.id} className='rounded-lg border border-slate-200 p-3 text-sm'>
            <p className='font-medium text-slate-700'>
              {INCIDENT_KIND_LABELS[i.kind]}
              {i.employee ? ` · with ${i.employee.name}` : ''}
              <span className='ml-2 text-xs font-normal text-slate-500'>
                {fmtWhen(i.createdAt)} · reported by {i.reportedBy.name}
              </span>
            </p>
            <p className='text-slate-600'>{i.description}</p>
            {i.status === 'closed' ? (
              <p className='mt-1 text-xs text-slate-500'>
                Closed by {i.closedBy?.name}: {i.outcome}
              </p>
            ) : (
              <CloseIncident incident={i} assetId={assetId} />
            )}
          </div>
        ))}
      </section>
    )}

    {a.passes.length > 0 && (
      <section className='space-y-2'>
        <h3 className='text-sm font-semibold text-slate-700'>Gate passes</h3>
        <ul className='space-y-1 text-sm'>
          {a.passes.map((p) => (
            <li key={p.id} className='flex flex-wrap items-center gap-2'>
              <span className={`${chipClass} ${PASS_STATUS_CLASS[p.status]}`}>
                {PASS_STATUS_LABELS[p.status]}
              </span>
              <span className='text-slate-700'>
                {p.holder.name} → {p.destination}
              </span>
              <span className='text-xs text-slate-500'>until {fmtDay(p.returnOn)}</span>
            </li>
          ))}
        </ul>
      </section>
    )}

    <section className='space-y-2'>
      <h3 className='text-sm font-semibold text-slate-700'>History</h3>
      <ol className='space-y-2 border-l border-slate-200 pl-4'>
        {a.events.map((e) => (
          <li key={e.id} className='text-sm'>
            <p className='text-slate-700'>
              {EVENT_LABELS[e.kind] ?? e.kind}
              {e.employee ? `, ${e.employee.name}` : ''}
              {e.status && e.kind === 'status_changed' ? ` → ${ASSET_STATUS_LABELS[e.status]}` : ''}
              {e.zone && (e.kind === 'zone_changed' || e.kind === 'issued')
                ? ` · ${e.zone.name}`
                : ''}
              {e.condition ? ` · ${CONDITION_LABELS[e.condition]}` : ''}
              {e.dueOn ? ` · due ${fmtDay(e.dueOn)}` : ''}
              {e.prevDueOn ? ` (was ${fmtDay(e.prevDueOn)})` : ''}
            </p>
            {e.note && <p className='text-xs text-slate-500'>{e.note}</p>}
            <p className='text-xs text-slate-500'>
              {fmtWhen(e.at)}
              {e.by ? ` · ${e.by.name}` : ''}
            </p>
          </li>
        ))}
      </ol>
    </section>
  </>
);

export default AssetHistory;
