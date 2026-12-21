import type { RecognitionAward } from '@typeDefs/services/api/recognitions.api.service.type';

export const CADENCE_LABEL: Record<RecognitionAward['cadence'], string> = {
  any: 'any time',
  monthly: 'one a month',
  quarterly: 'one a quarter',
};

export const inr = (v: number) => `₹${v.toLocaleString('en-IN')}`;
