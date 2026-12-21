/** Wire types for the email API (mirrors the backend Zod schemas field for field). */

/** Email delivery (Admin): the switch, the sender, the queue. */
export interface EmailStatus {
  enabled: boolean;
  driver: 'log' | 'gmail';
  from: string;
  replyTo: string | null;
  redirectTo: string | null;
  pending: number;
  failed: number;
  sentLastDay: number;
  sentLast30Days: number;
  recentFailures: Array<{
    id: string;
    toAddress: string;
    type: string;
    subject: string;
    attempts: number;
    lastError: string | null;
    createdAt: string;
  }>;
}
