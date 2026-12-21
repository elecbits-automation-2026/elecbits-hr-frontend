import type { DecideRecognitionInput } from '@typeDefs/services/api/recognitions.api.service.type';

/** One decision on one nomination; a decline carries the reason the nominator sees. */
export type DecideRecognitionVars = DecideRecognitionInput & { id: string };
