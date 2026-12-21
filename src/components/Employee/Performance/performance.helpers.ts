import { DAY_MS, STRIP_LOOK } from '@constants/Employee/performance.constants';
import type { Goal, StripStatus } from '@typeDefs/services/api/performance.api.service.type';

export const localDate = (d: Date) => d.toLocaleDateString('en-CA');
export const todayStr = () => localDate(new Date());

/** The strip colours without their own-view click affordances. */
export const gridColour = (s: StripStatus) =>
  STRIP_LOOK[s].cls.replace('hover:bg-red-400 cursor-pointer', '').trim();

export const wordCount = (text: string): number => {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
};

export const daysLeft = (dueOn: string, today: string): number =>
  Math.round((Date.parse(dueOn) - Date.parse(today)) / DAY_MS);

/** Mirrors the server's at-risk rule: under 40% with under 30 days to due. */
export const isAtRisk = (g: Goal, today: string): boolean =>
  g.progress < 40 && daysLeft(g.dueOn, today) < 30;

export const scoreTone = (score: number): string =>
  score >= 70
    ? 'text-green-700 bg-green-50'
    : score >= 40
      ? 'text-amber-700 bg-amber-50'
      : 'text-red-700 bg-red-50';
