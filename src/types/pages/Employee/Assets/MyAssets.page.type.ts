import type { MyAssetsOverview } from '@typeDefs/services/api/ops.api.service.type';
import type { ReturnTarget } from '@typeDefs/hooks/Employee/Assets/useAnswerReturn.hook.type';

export type ReturnPromptProps = {
  label: string;
  due: string;
  overdue: boolean;
  zone: string;
  /** The lent item or gate pass being answered for. */
  target: ReturnTarget;
};

export type ReportProblemProps = { assetId: string };

/** The request and gate-pass forms both read the overview. */
export type AssetsFormProps = { data: MyAssetsOverview };
