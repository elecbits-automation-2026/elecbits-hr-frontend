import type {
  Policy,
  PolicyCategory,
  PolicyTracker,
} from '@typeDefs/services/api/policies.api.service.type';
import type { Draft } from '@typeDefs/pages/Hrbp/Policies/Policies.page.type';

export const CATEGORIES: Array<{ value: PolicyCategory; label: string }> = [
  { value: 'conduct', label: 'Conduct' },
  { value: 'handbook', label: 'Handbook' },
  { value: 'performance', label: 'Performance' },
  { value: 'time', label: 'Time' },
  { value: 'culture', label: 'Culture' },
  { value: 'other', label: 'Other' },
];

export const emptyDraft = (): Draft => ({
  code: '',
  title: '',
  category: 'other',
  version: '2026.1',
  ackRequired: true,
  summary: '',
  docUrl: '',
  effectiveFrom: '',
});

export const draftOf = (p: Policy): Draft => ({
  code: p.code,
  title: p.title,
  category: p.category,
  version: p.version,
  ackRequired: p.ackRequired,
  summary: p.summary ?? '',
  docUrl: p.docUrl ?? '',
  effectiveFrom: p.effectiveFrom ?? '',
});

export const fmtDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const CELL = {
  ok: { label: '✓', cls: 'bg-green-50 text-green-700' },
  stale: { label: 'old', cls: 'bg-amber-50 text-amber-700' },
  none: { label: '✗', cls: 'bg-red-50 text-red-600' },
} as const;

/** Per policy: how many of the given tracker rows hold each state. */
export const countsFor = (policyId: string, rows: PolicyTracker['rows']) => {
  const states = rows.map((r) => r.cells.find((c) => c.policyId === policyId)?.state);
  return {
    ok: states.filter((s) => s === 'ok').length,
    stale: states.filter((s) => s === 'stale').length,
    none: states.filter((s) => s === 'none').length,
    total: rows.length,
  };
};
