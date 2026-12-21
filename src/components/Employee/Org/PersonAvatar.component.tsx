import { cn } from '@utils/cn';

const COLORS = [
  'bg-teal-600',
  'bg-orange-600',
  'bg-blue-600',
  'bg-violet-600',
  'bg-rose-600',
  'bg-emerald-600',
  'bg-sky-700',
  'bg-amber-700',
];

/** "Asha Rao" → "AR"; one name → its first letter. */
const initialsOf = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '?';
  const last = parts.length > 1 ? parts[parts.length - 1]![0]! : '';
  return `${first}${last}`.toUpperCase();
};

/** The same person keeps the same colour on every screen. */
const colorOf = (id: string): string => {
  let sum = 0;
  for (const ch of id) sum += ch.charCodeAt(0);
  return COLORS[sum % COLORS.length]!;
};

/** A round initials badge; the size and text size come from `className`. */
const PersonAvatar = ({
  person,
  className,
}: {
  person: { id: string; name: string };
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      'flex shrink-0 items-center justify-center rounded-full font-medium text-white',
      colorOf(person.id),
      className,
    )}
  >
    {initialsOf(person.name)}
  </span>
);

export default PersonAvatar;
