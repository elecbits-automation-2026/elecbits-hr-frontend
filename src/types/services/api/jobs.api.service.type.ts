/** Wire types for the jobs API (mirrors the backend Zod schemas field for field). */

export interface BackgroundJobRun {
  id: string;
  job: string;
  /** A date for a scheduled run, manual-… for "run now". */
  runKey: string;
  status: 'running' | 'succeeded' | 'failed';
  attempts: number;
  startedAt: string;
  finishedAt: string | null;
  summary: Record<string, unknown> | null;
  error: string | null;
}

export interface BackgroundJobsOverview {
  schedulerEnabled: boolean;
  jobs: Array<{ name: string; description: string; schedule: string }>;
  runs: BackgroundJobRun[];
}
