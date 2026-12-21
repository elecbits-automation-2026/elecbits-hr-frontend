import { daysLeft } from '@components/Employee/Performance/performance.helpers';

/** "12 days left" / "due today" / "3 days overdue", amber in the last 14 days, red once past. */
const DaysLeftTag = ({ dueOn, today }: { dueOn: string; today: string }) => {
  const n = daysLeft(dueOn, today);
  const cls = n < 0 ? 'text-red-700' : n <= 14 ? 'text-amber-700' : 'text-slate-500';
  const label =
    n < 0
      ? `${-n} ${n === -1 ? 'day' : 'days'} overdue`
      : n === 0
        ? 'due today'
        : `${n} ${n === 1 ? 'day' : 'days'} left`;
  return <span className={cls}>{label}</span>;
};

export default DaysLeftTag;
