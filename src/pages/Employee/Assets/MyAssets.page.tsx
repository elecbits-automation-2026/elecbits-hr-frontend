import {
  ASSET_STATUS_CLASS,
  ASSET_STATUS_LABELS,
  PASS_STATUS_CLASS,
  PASS_STATUS_LABELS,
  REQUEST_STATUS_CLASS,
  REQUEST_STATUS_LABELS,
  REQUEST_TYPE_LABELS,
  chipClass,
  fmtDay,
  fmtWhen,
} from '@constants/Common/ops.constants';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useMyAssets } from '@hooks/Employee/Assets/query/useMyAssets.hook';
import PassForm from '@pages/Employee/Assets/PassForm.component';
import ReportProblem from '@pages/Employee/Assets/ReportProblem.component';
import RequestForm from '@pages/Employee/Assets/RequestForm.component';
import ReturnPrompt from '@pages/Employee/Assets/ReturnPrompt.component';
import { apiErrorMessage } from '@utils/apiError';

const card = 'space-y-3 rounded-xl border border-slate-200 bg-white p-5';

/**
 * My assets: what I hold (lent items with their due dates), gate passes I'm
 * answerable for, my requests to OPS and stock issued to me.
 */
const MyAssetsPage = () => {
  const { myAssets: data, isLoadingMyAssets, myAssetsError } = useMyAssets();
  const loans = (data?.held ?? []).filter((a) => a.loanDueOn);
  const outPasses = (data?.passes ?? []).filter((p) => p.status === 'approved');

  return (
    <div className='w-full max-w-4xl space-y-4'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-800'>My equipment</h1>
        <p className='text-sm text-slate-500'>
          Company property in your care, for business use only (Code of Conduct). Everything you
          hold is returned when you leave.
        </p>
      </div>
      {isLoadingMyAssets && <CardListSkeleton count={3} label='Loading your equipment' />}
      {myAssetsError && <p className='text-sm text-red-600'>{apiErrorMessage(myAssetsError)}</p>}

      {data && (loans.length > 0 || outPasses.length > 0) && (
        <section className={card}>
          <h2 className='text-sm font-semibold text-slate-700'>Due back</h2>
          <ul className='space-y-2'>
            {loans.map((a) => (
              <ReturnPrompt
                key={a.id}
                label={`${a.name} (${a.assetCode}), lent to you`}
                due={a.loanDueOn!}
                overdue={a.loanOverdue}
                zone={a.zone.name}
                target={{ kind: 'loan', id: a.id }}
              />
            ))}
            {outPasses.map((p) => (
              <ReturnPrompt
                key={p.id}
                label={`${p.asset.name} (${p.asset.assetCode}), out to ${p.destination}`}
                due={p.returnOn}
                overdue={p.overdue}
                zone={p.asset.zone.name}
                target={{ kind: 'pass', id: p.id }}
              />
            ))}
          </ul>
        </section>
      )}

      {data && (
        <section className={card}>
          <h2 className='text-sm font-semibold text-slate-700'>What you hold</h2>
          {data.held.length === 0 ? (
            <p className='text-sm text-slate-500'>Nothing is assigned to you.</p>
          ) : (
            <ul className='divide-y divide-slate-100'>
              {data.held.map((a) => (
                <li key={a.id} className='py-2.5'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='font-mono text-xs text-slate-500'>{a.assetCode}</span>
                    <span className='text-sm font-medium text-slate-800'>{a.name}</span>
                    <span className='text-xs text-slate-500'>
                      {a.category.name} · {a.zone.name}
                      {a.serialNo ? ` · S/N ${a.serialNo}` : ''}
                    </span>
                    <span className={`${chipClass} ${ASSET_STATUS_CLASS[a.status]} ml-auto`}>
                      {a.loanDueOn
                        ? `Lent until ${fmtDay(a.loanDueOn)}`
                        : ASSET_STATUS_LABELS[a.status]}
                    </span>
                  </div>
                  <ReportProblem assetId={a.id} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {data && (
        <section className={card}>
          <h2 className='text-sm font-semibold text-slate-700'>Ask OPS</h2>
          <p className='text-xs text-slate-500'>
            A new asset, an upgrade or replacement (OPS takes the old one back when they hand over
            the new one), a repair, or returning something.
          </p>
          <RequestForm data={data} />
          {data.requests.length > 0 && (
            <ul className='divide-y divide-slate-100 border-t border-slate-100 pt-2'>
              {data.requests.map((r) => (
                <li key={r.id} className='space-y-0.5 py-2 text-sm'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className={`${chipClass} ${REQUEST_STATUS_CLASS[r.status]}`}>
                      {REQUEST_STATUS_LABELS[r.status]}
                    </span>
                    <span className='text-slate-800'>{REQUEST_TYPE_LABELS[r.type]}</span>
                    {r.asset && <span className='text-xs text-slate-500'>{r.asset.assetCode}</span>}
                    {r.category && (
                      <span className='text-xs text-slate-500'>{r.category.name}</span>
                    )}
                    <span className='ml-auto text-xs text-slate-500'>{fmtWhen(r.createdAt)}</span>
                  </div>
                  {r.handlerNote && <p className='text-xs text-slate-500'>OPS: {r.handlerNote}</p>}
                  {r.fulfilledAsset && (
                    <p className='text-xs text-green-700'>
                      You got {r.fulfilledAsset.assetCode} {r.fulfilledAsset.name}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {data && (
        <section className={card}>
          <h2 className='text-sm font-semibold text-slate-700'>Take something out (gate pass)</h2>
          <PassForm data={data} />
          {data.passes.length > 0 && (
            <ul className='divide-y divide-slate-100 border-t border-slate-100 pt-2'>
              {data.passes.map((p) => (
                <li key={p.id} className='flex flex-wrap items-center gap-2 py-2 text-sm'>
                  <span
                    className={`${chipClass} ${p.overdue ? 'bg-red-50 text-red-700' : PASS_STATUS_CLASS[p.status]}`}
                  >
                    {p.overdue ? 'Overdue' : PASS_STATUS_LABELS[p.status]}
                  </span>
                  <span className='text-slate-800'>
                    {p.asset.name} → {p.destination}
                  </span>
                  <span className='text-xs text-slate-500'>back by {fmtDay(p.returnOn)}</span>
                  {p.declineReason && (
                    <span className='text-xs text-slate-500'>· {p.declineReason}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {data && data.stock.length > 0 && (
        <section className={card}>
          <h2 className='text-sm font-semibold text-slate-700'>Stock issued to you</h2>
          <ul className='divide-y divide-slate-100 text-sm'>
            {data.stock.map((m) => (
              <li key={m.id} className='flex flex-wrap gap-2 py-2'>
                <span className='text-slate-800'>
                  {Math.abs(m.qty)} {m.item.unit} · {m.item.name}
                </span>
                <span className='text-xs text-slate-500'>
                  {m.zone.name} · {fmtWhen(m.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default MyAssetsPage;
