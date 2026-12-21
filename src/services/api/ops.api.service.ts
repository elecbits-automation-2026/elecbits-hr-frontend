import type {
  Asset,
  AssetCondition,
  AssetDetail,
  AssetIncident,
  AssetIncidentKind,
  AssetInput,
  AssetOptions,
  AssetRequest,
  AssetRequestType,
  AssetSetup,
  GatePass,
  ImportAssetRow,
  ImportAssetsResult,
  MyAssetsOverview,
  StockMoveInput,
  StockMovement,
  StockOverview,
} from '@typeDefs/services/api/ops.api.service.type';
import { OPS_ENDPOINTS } from '@constants/Ops/api/ops.api.constants';
import { api } from '@utils/axiosInstance';
import type { ReturnTo } from '@typeDefs/services/api/ops.api.service.type';
/**
 * OPS asset manager. Every asset sits in a punch zone and may also be held by
 * one person; lab items are lent with a due date; only flagged categories go
 * out on gate passes. Stock is counted per zone.
 */

// ── Register ──
export const options = async (): Promise<AssetOptions> =>
  (await api.get<AssetOptions>(OPS_ENDPOINTS.options)).data;

export const listAssets = async (holderId?: string): Promise<Asset[]> =>
  (await api.get<Asset[]>(OPS_ENDPOINTS.assets, { params: holderId ? { holderId } : {} })).data;

export const getAsset = async (id: string): Promise<AssetDetail> =>
  (await api.get<AssetDetail>(OPS_ENDPOINTS.byId(id))).data;

export const createAsset = async (input: AssetInput): Promise<Asset> =>
  (await api.post<Asset>(OPS_ENDPOINTS.assets, input)).data;

export const updateAsset = async (id: string, input: Partial<AssetInput>): Promise<Asset> =>
  (await api.patch<Asset>(OPS_ENDPOINTS.byId(id), input)).data;

export const importAssets = async (input: {
  rows: ImportAssetRow[];
  dryRun?: boolean;
}): Promise<ImportAssetsResult> =>
  (await api.post<ImportAssetsResult>(OPS_ENDPOINTS.import, input)).data;

export const issue = async (
  id: string,
  input: { employeeId: string; zoneId?: string; dueOn?: string; note?: string },
): Promise<Asset> => (await api.post<Asset>(OPS_ENDPOINTS.issue(id), input)).data;

export const takeBack = async (
  id: string,
  input: { condition: AssetCondition; toStatus?: ReturnTo; note?: string },
): Promise<Asset> => (await api.post<Asset>(OPS_ENDPOINTS.return(id), input)).data;

export const transfer = async (
  id: string,
  input: {
    employeeId: string;
    zoneId?: string;
    dueOn?: string;
    condition?: AssetCondition;
    note?: string;
  },
): Promise<Asset> => (await api.post<Asset>(OPS_ENDPOINTS.transfer(id), input)).data;

export const move = async (id: string, input: { zoneId: string; note?: string }): Promise<Asset> =>
  (await api.post<Asset>(OPS_ENDPOINTS.move(id), input)).data;

export const setStatus = async (
  id: string,
  input: {
    status: ReturnTo | 'scrapped' | 'gifted';
    giftedTo?: string;
    note?: string;
  },
): Promise<Asset> => (await api.post<Asset>(OPS_ENDPOINTS.status(id), input)).data;

// ── Incidents ──
export const incidents = async (): Promise<AssetIncident[]> =>
  (await api.get<AssetIncident[]>(OPS_ENDPOINTS.incidents)).data;

export const reportIncident = async (
  assetId: string,
  input: { kind: AssetIncidentKind; description: string },
): Promise<AssetDetail> =>
  (await api.post<AssetDetail>(OPS_ENDPOINTS.incidents2(assetId), input)).data;

export const closeIncident = async (
  id: string,
  input: { outcome: string; assetLost?: boolean },
): Promise<AssetDetail> =>
  (await api.post<AssetDetail>(OPS_ENDPOINTS.incidentsClose(id), input)).data;

// ── Setup ──
export const setup = async (): Promise<AssetSetup> =>
  (await api.get<AssetSetup>(OPS_ENDPOINTS.assetSetup)).data;

export const createCategory = async (input: {
  name: string;
  codePrefix: string;
  kind: 'equipment' | 'lab';
  requiresGatePass: boolean;
}): Promise<AssetSetup> => (await api.post<AssetSetup>(OPS_ENDPOINTS.categories, input)).data;

export const updateCategory = async (
  id: string,
  input: Partial<{
    name: string;
    codePrefix: string;
    kind: 'equipment' | 'lab';
    requiresGatePass: boolean;
  }>,
): Promise<AssetSetup> =>
  (await api.patch<AssetSetup>(OPS_ENDPOINTS.categoriesItem(id), input)).data;

// ── Requests ──
export const requestQueue = async (): Promise<AssetRequest[]> =>
  (await api.get<AssetRequest[]>(OPS_ENDPOINTS.assetRequests)).data;

export const createRequest = async (input: {
  type: AssetRequestType;
  assetId?: string;
  categoryId?: string;
  note?: string;
}): Promise<AssetRequest> =>
  (await api.post<AssetRequest>(OPS_ENDPOINTS.assetRequests, input)).data;

export const handleRequest = async (
  id: string,
  input: { status: 'in_progress' | 'declined'; note?: string },
): Promise<AssetRequest> => (await api.patch<AssetRequest>(OPS_ENDPOINTS.byId2(id), input)).data;

export const fulfilRequest = async (
  id: string,
  input: {
    issueAssetId?: string;
    zoneId?: string;
    dueOn?: string;
    returnCondition?: AssetCondition;
    note?: string;
  },
): Promise<AssetRequest> => (await api.post<AssetRequest>(OPS_ENDPOINTS.fulfil(id), input)).data;

// ── Gate passes ──
export const gatePasses = async (): Promise<GatePass[]> =>
  (await api.get<GatePass[]>(OPS_ENDPOINTS.gatePasses)).data;

export const requestGatePass = async (input: {
  assetId: string;
  purpose: string;
  destination: string;
  returnOn: string;
  disclaimerAccepted: true;
}): Promise<GatePass> => (await api.post<GatePass>(OPS_ENDPOINTS.gatePasses, input)).data;

export const approvePass = async (id: string): Promise<GatePass> =>
  (await api.post<GatePass>(OPS_ENDPOINTS.approve(id))).data;

export const declinePass = async (id: string, reason: string): Promise<GatePass> =>
  (await api.post<GatePass>(OPS_ENDPOINTS.decline(id), { reason })).data;

export const markPassBack = async (id: string): Promise<GatePass> =>
  (await api.post<GatePass>(OPS_ENDPOINTS.back(id))).data;

// ── Stock ──
export const stock = async (): Promise<StockOverview> =>
  (await api.get<StockOverview>(OPS_ENDPOINTS.stock)).data;

export const createStockItem = async (input: {
  sku: string;
  name: string;
  category?: string;
  unit?: string;
}): Promise<StockOverview> => (await api.post<StockOverview>(OPS_ENDPOINTS.items, input)).data;

export const updateStockItem = async (
  id: string,
  input: Partial<{ name: string; category: string | null; unit: string; active: boolean }>,
): Promise<StockOverview> =>
  (await api.patch<StockOverview>(OPS_ENDPOINTS.itemsItem(id), input)).data;

export const moveStock = async (input: StockMoveInput): Promise<StockOverview> =>
  (await api.post<StockOverview>(OPS_ENDPOINTS.movements, input)).data;

export const stockMovements = async (filter: { itemId?: string } = {}): Promise<StockMovement[]> =>
  (await api.get<StockMovement[]>(OPS_ENDPOINTS.movements, { params: filter })).data;

// ── Mine ──
export const mine = async (): Promise<MyAssetsOverview> =>
  (await api.get<MyAssetsOverview>(OPS_ENDPOINTS.myAssets)).data;

export const loanBack = async (assetId: string): Promise<Asset> =>
  (await api.post<Asset>(OPS_ENDPOINTS.loansBack(assetId))).data;

export const loanExtend = async (
  assetId: string,
  input: { returnOn: string; reason: string },
): Promise<Asset> => (await api.post<Asset>(OPS_ENDPOINTS.loansExtend(assetId), input)).data;

export const passBack = async (id: string): Promise<GatePass> =>
  (await api.post<GatePass>(OPS_ENDPOINTS.passesBack(id))).data;

export const passExtend = async (
  id: string,
  input: { returnOn: string; reason: string },
): Promise<GatePass> => (await api.post<GatePass>(OPS_ENDPOINTS.passesExtend(id), input)).data;

export const reportMyIncident = async (
  assetId: string,
  input: { kind: AssetIncidentKind; description: string },
): Promise<void> => {
  await api.post(OPS_ENDPOINTS.incidents3(assetId), input);
};
