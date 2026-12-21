import { useState } from 'react';

import type { StockMoveInput, StockOverview } from '@typeDefs/services/api/ops.api.service.type';
import { STOCK_KIND_LABELS, fmtWhen, inputClass } from '@constants/Common/ops.constants';
import { apiErrorMessage } from '@utils/apiError';
import {
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import { useAssetOptions } from '@hooks/Ops/Assets/query/useAssetOptions.hook';
import { useStockOverview } from '@hooks/Ops/Stock/query/useStockOverview.hook';
import { useStockLedger } from '@hooks/Ops/Stock/query/useStockLedger.hook';
import { useArchiveStockItem } from '@hooks/Ops/Stock/mutation/useArchiveStockItem.hook';
import { useMoveStock } from '@hooks/Ops/Stock/mutation/useMoveStock.hook';
import { useCreateStockItem } from '@hooks/Ops/Stock/mutation/useCreateStockItem.hook';
import SelectField from '@components/Common/Form/SelectField.component';
import InputField from '@components/Common/Form/InputField.component';

const MOVE_LABELS: Record<StockMoveInput['kind'], string> = {
  in: 'Stock in',
  issue: 'Issue to a person',
  transfer: 'Transfer to another zone',
  adjust: 'Adjust after a count',
};

/** Record one stock move. */
const MoveForm = ({
  data,
  people,
}: {
  data: StockOverview;
  people: { id: string; name: string }[];
}) => {
  const active = data.items.filter((i) => i.active);
  const [f, setF] = useState({
    kind: 'in' as StockMoveInput['kind'],
    itemId: active[0]?.id ?? '',
    zoneId: data.zones[0]?.id ?? '',
    toZoneId: '',
    employeeId: '',
    qty: '',
    note: '',
  });
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const have = data.levels.find((l) => l.itemId === f.itemId && l.zoneId === f.zoneId)?.qty ?? 0;
  const unit = data.items.find((i) => i.id === f.itemId)?.unit ?? '';
  const { moveStock, isMovingStock, moveStockError } = useMoveStock({
    onSuccess: () => setF((p) => ({ ...p, qty: '', note: '' })),
  });
  const qty = Number(f.qty);
  const valid =
    !!f.itemId &&
    !!f.zoneId &&
    Number.isInteger(qty) &&
    (f.kind === 'adjust' ? qty !== 0 && !!f.note.trim() : qty > 0) &&
    (f.kind !== 'transfer' || (!!f.toZoneId && f.toZoneId !== f.zoneId)) &&
    (f.kind !== 'issue' || !!f.employeeId);

  return (
    <div className='space-y-3 rounded-xl border border-slate-200 bg-white p-4'>
      <h2 className='text-sm font-semibold text-slate-700'>Record a move</h2>
      <div className='grid gap-2 sm:grid-cols-3'>
        <SelectField
          aria-label='Movement kind'
          value={f.kind}
          onChange={(e) => set('kind')(e.target.value)}
          selectClassName={inputClass}
        >
          {Object.entries(MOVE_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </SelectField>
        <SelectField
          aria-label='Item'
          value={f.itemId}
          onChange={(e) => set('itemId')(e.target.value)}
          selectClassName={inputClass}
        >
          {active.map((i) => (
            <option key={i.id} value={i.id}>
              {i.sku} · {i.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          aria-label='Zone'
          value={f.zoneId}
          onChange={(e) => set('zoneId')(e.target.value)}
          selectClassName={inputClass}
        >
          {data.zones.map((z) => (
            <option key={z.id} value={z.id}>
              {f.kind === 'transfer' ? 'From ' : 'At '}
              {z.name}
            </option>
          ))}
        </SelectField>
        {f.kind === 'transfer' && (
          <SelectField
            aria-label='To zone'
            value={f.toZoneId}
            onChange={(e) => set('toZoneId')(e.target.value)}
            selectClassName={inputClass}
          >
            <option value=''>To zone…</option>
            {data.zones
              .filter((z) => z.id !== f.zoneId)
              .map((z) => (
                <option key={z.id} value={z.id}>
                  To {z.name}
                </option>
              ))}
          </SelectField>
        )}
        {f.kind === 'issue' && (
          <SelectField
            aria-label='Who takes it'
            value={f.employeeId}
            onChange={(e) => set('employeeId')(e.target.value)}
            selectClassName={inputClass}
          >
            <option value=''>Who takes it…</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        )}
        <InputField
          aria-label='Quantity'
          type='number'
          value={f.qty}
          onChange={(e) => set('qty')(e.target.value)}
          placeholder={f.kind === 'adjust' ? 'Change, e.g. -3 or 5' : `Quantity (${unit})`}
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Note'
          value={f.note}
          onChange={(e) => set('note')(e.target.value)}
          placeholder={f.kind === 'adjust' ? 'Why the count changed (required)' : 'Note (optional)'}
          inputClassName={inputClass}
          className='sm:col-span-2'
        />
      </div>
      <p className='text-xs text-slate-500'>
        {have} {unit} in this zone now.
      </p>
      {moveStockError && <p className='text-sm text-red-600'>{apiErrorMessage(moveStockError)}</p>}
      <div className='flex justify-end'>
        <PrimaryButton
          disabled={!valid}
          loading={isMovingStock}
          loadingLabel='Saving…'
          onClick={() =>
            moveStock({
              kind: f.kind,
              itemId: f.itemId,
              zoneId: f.zoneId,
              qty: Number(f.qty),
              ...(f.kind === 'transfer' ? { toZoneId: f.toZoneId } : {}),
              ...(f.kind === 'issue' ? { employeeId: f.employeeId } : {}),
              note: f.note.trim() || undefined,
            })
          }
          className='px-3 py-1.5'
        >
          Record
        </PrimaryButton>
      </div>
    </div>
  );
};

/** Add a stock item (SKU, name, unit). */
const NewItem = () => {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ sku: '', name: '', category: '', unit: 'pcs' });
  const { createStockItem, isCreatingStockItem, createStockItemError } = useCreateStockItem({
    onSuccess: () => {
      setOpen(false);
      setF({ sku: '', name: '', category: '', unit: 'pcs' });
    },
  });
  if (!open) {
    return (
      <SecondaryButton onClick={() => setOpen(true)} className='px-3 py-1.5'>
        Add item
      </SecondaryButton>
    );
  }
  return (
    <div className='w-full space-y-2 rounded-xl border border-slate-200 bg-white p-4'>
      <div className='grid gap-2 sm:grid-cols-4'>
        <InputField
          aria-label='SKU'
          value={f.sku}
          onChange={(e) => setF({ ...f, sku: e.target.value })}
          placeholder='SKU'
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Name'
          value={f.name}
          onChange={(e) => setF({ ...f, name: e.target.value })}
          placeholder='Name'
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Category (optional)'
          value={f.category}
          onChange={(e) => setF({ ...f, category: e.target.value })}
          placeholder='Category (optional)'
          inputClassName={inputClass}
        />
        <InputField
          aria-label='Unit (pcs, m, box)'
          value={f.unit}
          onChange={(e) => setF({ ...f, unit: e.target.value })}
          placeholder='Unit (pcs, m, box)'
          inputClassName={inputClass}
        />
      </div>
      {createStockItemError && (
        <p className='text-sm text-red-600'>{apiErrorMessage(createStockItemError)}</p>
      )}
      <div className='flex justify-end gap-2'>
        <SecondaryButton onClick={() => setOpen(false)} className='px-3 py-1.5'>
          Cancel
        </SecondaryButton>
        <PrimaryButton
          disabled={!f.sku.trim() || !f.name.trim()}
          loading={isCreatingStockItem}
          onClick={() =>
            createStockItem({
              sku: f.sku.trim(),
              name: f.name.trim(),
              category: f.category.trim() || undefined,
              unit: f.unit.trim() || 'pcs',
            })
          }
          className='px-3 py-1.5'
        >
          Add
        </PrimaryButton>
      </div>
    </div>
  );
};

/**
 * Consumable stock (components, cables, stationery), counted per zone. OPS
 * records stock in, issues to a person, transfers between zones and adjusts
 * after a count. No reordering or purchasing here.
 */
const StockPage = () => {
  const [itemFilter, setItemFilter] = useState('');
  const { stockOverview: data, stockError } = useStockOverview();
  const { assetOptions } = useAssetOptions();
  const { stockMoves } = useStockLedger(itemFilter);
  const { setStockItemActive } = useArchiveStockItem();
  const qty = (itemId: string, zoneId: string) =>
    data?.levels.find((l) => l.itemId === itemId && l.zoneId === zoneId)?.qty ?? 0;

  return (
    <div className='w-full max-w-6xl space-y-4'>
      <div className='flex flex-wrap items-end justify-between gap-2'>
        <div>
          <h1 className='text-2xl font-semibold text-slate-800'>Stock</h1>
          <p className='text-sm text-slate-500'>
            Consumables counted per zone. A zone can never go below zero; every move is kept.
          </p>
        </div>
        <NewItem />
      </div>
      {stockError && <p className='text-sm text-red-600'>{apiErrorMessage(stockError)}</p>}

      {data && (
        <div className='overflow-x-auto rounded-xl border border-slate-200 bg-white p-4'>
          {data.items.length === 0 ? (
            <p className='text-sm text-slate-500'>No stock items yet, add one.</p>
          ) : (
            <table className='w-full text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-200 text-xs text-slate-500'>
                  <th className='py-2 pr-3 font-medium'>Item</th>
                  {data.zones.map((z) => (
                    <th key={z.id} className='py-2 pr-3 text-right font-medium'>
                      {z.name}
                    </th>
                  ))}
                  <th className='py-2 pr-3 text-right font-medium'>Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.items.map((i) => (
                  <tr
                    key={i.id}
                    className={`border-b border-slate-100 ${i.active ? '' : 'opacity-50'}`}
                  >
                    <td className='py-2 pr-3'>
                      <span className='font-mono text-xs text-slate-500'>{i.sku}</span>{' '}
                      <span className='text-slate-800'>{i.name}</span>
                      {i.category && (
                        <span className='text-xs text-slate-500'> · {i.category}</span>
                      )}
                    </td>
                    {data.zones.map((z) => (
                      <td key={z.id} className='py-2 pr-3 text-right tabular-nums'>
                        {qty(i.id, z.id) || '-'}
                      </td>
                    ))}
                    <td className='py-2 pr-3 text-right font-medium tabular-nums'>
                      {i.total} <span className='text-xs font-normal text-slate-500'>{i.unit}</span>
                    </td>
                    <td className='py-2 text-right'>
                      <SubtleLinkButton
                        onClick={() => setStockItemActive({ id: i.id, active: !i.active })}
                        className='text-xs hover:text-slate-700'
                      >
                        {i.active ? 'Archive' : 'Restore'}
                      </SubtleLinkButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {data && data.items.some((i) => i.active) && (
        <MoveForm data={data} people={assetOptions?.people ?? []} />
      )}

      <div className='space-y-2 rounded-xl border border-slate-200 bg-white p-4'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h2 className='text-sm font-semibold text-slate-700'>Ledger</h2>
          <SelectField
            aria-label='Item'
            value={itemFilter}
            onChange={(e) => setItemFilter(e.target.value)}
            selectClassName='w-auto px-2 py-1'
          >
            <option value=''>All items</option>
            {data?.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.sku} · {i.name}
              </option>
            ))}
          </SelectField>
        </div>
        {stockMoves?.length === 0 && <p className='text-sm text-slate-500'>No moves yet.</p>}
        <ul className='divide-y divide-slate-100 text-sm'>
          {stockMoves?.map((m) => (
            <li key={m.id} className='flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2'>
              <span className='w-28 text-xs text-slate-500'>{fmtWhen(m.createdAt)}</span>
              <span className='w-28 text-slate-600'>{STOCK_KIND_LABELS[m.kind]}</span>
              <span
                className={`w-16 text-right tabular-nums ${m.qty < 0 ? 'text-red-700' : 'text-green-700'}`}
              >
                {m.qty > 0 ? `+${m.qty}` : m.qty}
              </span>
              <span className='text-slate-800'>{m.item.name}</span>
              <span className='text-xs text-slate-500'>
                {m.zone.name}
                {m.employee ? ` · to ${m.employee.name}` : ''} · by {m.by.name}
                {m.note ? ` · ${m.note}` : ''}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default StockPage;
