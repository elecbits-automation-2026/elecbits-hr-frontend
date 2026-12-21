import type {
  CompensationPerson,
  SalaryAnnexure,
} from '@typeDefs/services/api/payroll.api.service.type';

export interface Draft {
  ctc: string;
  basicPercent: string;
  hraPercent: string;
  tdsAmount: string;
  otherDeductionAmount: string;
  cnpsPercent: string;
  variablePay: string;
  salaryMode: string;
  panNumber: string;
  uanNumber: string;
  esicIpNumber: string;
  providentFundAccount: string;
  payrollCostCenter: string;
  bankName: string;
  bankAccountNo: string;
  ifscCode: string;
}

/** One typed-in field of the compensation form. */
export interface CompensationFieldDef {
  key: keyof Draft;
  label: string;
  /** Hover hint on the label. */
  title?: string;
  placeholder?: string;
  inputMode?: 'numeric';
  maxLength?: number;
}

export interface CompensationPeopleListProps {
  people: CompensationPerson[];
  isLoading: boolean;
  error: unknown;
  search: string;
  onSearch: (value: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Who already has a CTC. */
  payrollIds: Set<string>;
}

export interface CompensationFieldsProps {
  form: Draft;
  set: (key: keyof Draft, value: string) => void;
  bankHidden: boolean;
}

export interface CompensationBreakupProps {
  ptStates: string[];
  ptState: string;
  onPtState: (value: string) => void;
  healthIns: string;
  onHealthIns: (value: string) => void;
  ctcNum: number;
  breakup: SalaryAnnexure | undefined;
  breakupError: unknown;
  tdsAmount: string;
  onUseTds: (value: string) => void;
}
