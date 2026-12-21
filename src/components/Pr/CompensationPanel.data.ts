import type {
  CompensationFieldDef,
  Draft,
} from '@typeDefs/components/Pr/CompensationPanel.component.type';

export const EMPTY_DRAFT: Draft = {
  ctc: '',
  basicPercent: '',
  hraPercent: '',
  tdsAmount: '',
  otherDeductionAmount: '',
  cnpsPercent: '',
  variablePay: '',
  salaryMode: 'Bank',
  panNumber: '',
  uanNumber: '',
  esicIpNumber: '',
  providentFundAccount: '',
  payrollCostCenter: '',
  bankName: '',
  bankAccountNo: '',
  ifscCode: '',
};

/** The salary-record entries PR types in, in form order. */
export const COMPENSATION_FIELDS: CompensationFieldDef[] = [
  { key: 'ctc', label: 'Annual CTC (₹)', placeholder: 'e.g. 1200000' },
  { key: 'tdsAmount', label: 'TDS / month (₹)' },
  { key: 'otherDeductionAmount', label: 'Other deduction (₹/mo)' },
  {
    key: 'basicPercent',
    label: 'Basic % of monthly CTC',
    title: 'Blank = 50%. Basic + HRA + LTA (10%) must stay within 100%.',
    placeholder: '50',
  },
  { key: 'hraPercent', label: 'HRA % of monthly CTC', title: 'Blank = 25%.', placeholder: '25' },
  { key: 'cnpsPercent', label: 'CNPS %', placeholder: '0' },
  {
    key: 'variablePay',
    label: 'Variable pay (₹/yr)',
    title:
      'Annual target; joins taxable income in the TDS projection. Pay it on a payslip as "Other +".',
    placeholder: '0',
  },
  { key: 'salaryMode', label: 'Salary mode', placeholder: 'Bank / Cash / Cheque' },
  { key: 'payrollCostCenter', label: 'Cost center' },
  { key: 'panNumber', label: 'PAN' },
  {
    key: 'uanNumber',
    label: 'UAN',
    inputMode: 'numeric',
    maxLength: 14,
    placeholder: '12 digits',
  },
  {
    key: 'esicIpNumber',
    label: 'ESIC IP number',
    inputMode: 'numeric',
    maxLength: 12,
    placeholder: '10 digits, if covered',
  },
  { key: 'providentFundAccount', label: 'PF account number' },
];

/** Bank fields, shown only with the bank-details access. */
export const BANK_FIELDS: CompensationFieldDef[] = [
  { key: 'bankName', label: 'Bank' },
  { key: 'bankAccountNo', label: 'Account no' },
  { key: 'ifscCode', label: 'IFSC' },
];
