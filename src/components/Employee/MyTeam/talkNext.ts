import type { TeamCareerRow } from '@typeDefs/services/api/career.api.service.type';
import type { DailyKpiRow } from '@typeDefs/services/api/dailyKpi.api.service.type';
import type { TeamMember } from '@typeDefs/services/api/me.api.service.type';
import type { Ranked } from '@typeDefs/components/Employee/MyTeam/talkNext.type';

const DAY_MS = 86_400_000;

/**
 * Who to talk to next (learner, 2026-11-16): each report scored from what is
 * already on record, highest first. A point list, not a verdict,
 *   +3 no roadmap conversation open and no award in 90 days (growth is quiet);
 *   +2 goal attainment under the department target past mid-quarter;
 *   +1 per Daily KPI flag today (max 3);
 *   +1 an overdue training.
 * Ties go to the lower goal attainment. Nobody with a score of 0 is listed.
 */
export const rankTalkNext = (
  members: TeamMember[],
  kpi: DailyKpiRow[],
  career: TeamCareerRow[],
): Ranked[] =>
  members
    .filter((m) => m.status !== 'invited')
    .map((m) => {
      const k = kpi.find((r) => r.employee.id === m.id);
      const c = career.find((r) => r.employee.id === m.id);
      const reasons: string[] = [];
      let score = 0;
      const quietSince =
        c &&
        !c.track &&
        (!c.lastRecognizedAt || Date.now() - Date.parse(c.lastRecognizedAt) > 90 * DAY_MS);
      if (quietSince) {
        score += 3;
        reasons.push(
          c.lastRecognizedAt
            ? 'No roadmap conversation, and no award in 90 days'
            : 'No roadmap conversation, and never recognised',
        );
      }
      if (k?.alerts.some((a) => a.code === 'attainment_below_target')) {
        score += 2;
        reasons.push(`Goals at ${k.goals.attainment}%, target ${k.targets.attainmentPct}%`);
      }
      const flags = (k?.alerts ?? []).filter((a) => a.code !== 'attainment_below_target');
      if (flags.length > 0) {
        score += Math.min(3, flags.length);
        reasons.push(`Flagged today: ${flags.map((a) => a.title.toLowerCase()).join('; ')}`);
      }
      return {
        member: m,
        score,
        reasons,
        attainment: k?.goals.attainment ?? null,
        recognitions: c?.recognitions ?? 0,
        hasTrack: !!c?.track,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (a.attainment ?? 101) - (b.attainment ?? 101));
