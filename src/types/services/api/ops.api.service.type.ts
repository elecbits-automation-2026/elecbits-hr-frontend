/** Wire types for the ops API (mirrors the backend Zod schemas field for field). */

import type { NamedRef } from '@typeDefs/services/api/common.api.service.type';

export type AssetStatus =
  'assigned' | 'idle' | 'in_use_shared' | 'needs_repair' | 'scrapped' | 'gifted' | 'lost';

export type AssetCondition = 'new' | 'good' | 'fair' | 'damaged';

export type AssetRequestType = 'new' | 'upgrade' | 'replacement' | 'repair' | 'return';

export type AssetRequestStatus = 'open' | 'in_progress' | 'fulfilled' | 'declined';

export type GatePassStatus = 'requested' | 'approved' | 'declined' | 'returned';

export type AssetIncidentKind = 'damage' | 'loss' | 'theft';

export type StockMovementKind = 'in' | 'issue' | 'transfer_out' | 'transfer_in' | 'adjust';

export interface AssetCategory {
  id: string;
  name: string;
  codePrefix: string;
  /** `lab` = lent with a due date. */
  kind: 'equipment' | 'lab';
  /** Only these may leave a zone on a gate pass. */
  requiresGatePass: boolean;
}

/** GET /assets, a register entry: always a zone, plus a holder when assigned. */
export interface Asset {
  id: string;
  assetCode: string;
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  zone: NamedRef;
  holder: NamedRef | null;
  loanDueOn: string | null;
  loanOverdue: boolean;
  make: string | null;
  model: string | null;
  serialNo: string | null;
  purchasedOn: string | null;
  purchaseCost: number | null;
  vendor: string | null;
  warrantyUntil: string | null;
  condition: AssetCondition;
  notes: string | null;
  giftedTo: NamedRef | null;
  disposedOn: string | null;
  disposeReason: string | null;
  /** The live gate pass, "off premises" is this, not a status. */
  openPass: {
    id: string;
    status: 'requested' | 'approved';
    holder: NamedRef;
    returnOn: string;
    overdue: boolean;
  } | null;
  createdAt: string;
}

export interface AssetEvent {
  id: string;
  kind: string;
  employee: NamedRef | null;
  zone: NamedRef | null;
  status: AssetStatus | null;
  condition: AssetCondition | null;
  dueOn: string | null;
  prevDueOn: string | null;
  note: string | null;
  by: NamedRef | null;
  at: string;
}

export interface AssetIncident {
  id: string;
  asset: { id: string; assetCode: string; name: string };
  employee: NamedRef | null;
  kind: AssetIncidentKind;
  description: string;
  reportedBy: NamedRef;
  status: 'open' | 'closed';
  outcome: string | null;
  closedBy: NamedRef | null;
  closedAt: string | null;
  createdAt: string;
}

export interface AssetDetail extends Asset {
  events: AssetEvent[];
  incidents: AssetIncident[];
  passes: {
    id: string;
    holder: NamedRef;
    purpose: string;
    destination: string;
    status: GatePassStatus;
    returnOn: string;
    createdAt: string;
  }[];
}

export interface AssetOptions {
  categories: AssetCategory[];
  zones: NamedRef[];
  people: (NamedRef & { designation: string | null; locationId: string | null })[];
}

export interface AssetInput {
  assetCode?: string;
  name: string;
  categoryId: string;
  zoneId: string;
  status?: 'idle' | 'in_use_shared' | 'needs_repair';
  holderId?: string;
  loanDueOn?: string;
  make?: string | null;
  model?: string | null;
  serialNo?: string | null;
  purchasedOn?: string | null;
  purchaseCost?: number | null;
  vendor?: string | null;
  warrantyUntil?: string | null;
  condition?: AssetCondition;
  notes?: string | null;
}

/** One CSV row as typed, names, not ids; the server resolves and checks them. */
export interface ImportAssetRow {
  assetCode?: string;
  name?: string;
  category?: string;
  zone?: string;
  status?: string;
  holderEmail?: string;
  loanDueOn?: string;
  make?: string;
  model?: string;
  serialNo?: string;
  purchasedOn?: string;
  purchaseCost?: string;
  vendor?: string;
  warrantyUntil?: string;
  condition?: string;
  notes?: string;
}

export interface ImportAssetsResult {
  ok: boolean;
  created: number;
  errors: { row: number; message: string }[];
}

export interface AssetSetup {
  categories: (AssetCategory & { assetCount: number })[];
}

export interface AssetRequest {
  id: string;
  requestedBy: NamedRef;
  type: AssetRequestType;
  asset: { id: string; assetCode: string; name: string } | null;
  category: NamedRef | null;
  note: string | null;
  status: AssetRequestStatus;
  handledBy: NamedRef | null;
  handlerNote: string | null;
  fulfilledAsset: { id: string; assetCode: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface GatePass {
  id: string;
  asset: { id: string; assetCode: string; name: string; zone: NamedRef };
  /** The requester, answerable for the item until it is back. */
  holder: NamedRef;
  purpose: string;
  destination: string;
  returnOn: string;
  originalReturnOn: string;
  disclaimerAcceptedAt: string;
  status: GatePassStatus;
  overdue: boolean;
  decidedBy: NamedRef | null;
  decidedAt: string | null;
  declineReason: string | null;
  returnedAt: string | null;
  returnedConfirmedBy: NamedRef | null;
  createdAt: string;
}

export interface StockItem {
  id: string;
  sku: string;
  name: string;
  category: string | null;
  unit: string;
  active: boolean;
  total: number;
}

export interface StockOverview {
  items: StockItem[];
  zones: NamedRef[];
  levels: { itemId: string; zoneId: string; qty: number }[];
}

export interface StockMovement {
  id: string;
  item: { id: string; sku: string; name: string; unit: string };
  zone: NamedRef;
  kind: StockMovementKind;
  qty: number;
  employee: NamedRef | null;
  note: string | null;
  by: NamedRef;
  createdAt: string;
}

export interface StockMoveInput {
  kind: 'in' | 'issue' | 'transfer' | 'adjust';
  itemId: string;
  zoneId: string;
  qty: number;
  toZoneId?: string;
  employeeId?: string;
  note?: string;
}

/** GET /my-assets, the caller's own view. */
export interface MyAssetsOverview {
  held: Asset[];
  passes: GatePass[];
  requests: AssetRequest[];
  stock: StockMovement[];
  categories: AssetCategory[];
  passable: {
    id: string;
    assetCode: string;
    name: string;
    category: string;
    zone: string;
    mine: boolean;
  }[];
  disclaimer: string;
}

export type ReturnTo = 'idle' | 'in_use_shared' | 'needs_repair';
