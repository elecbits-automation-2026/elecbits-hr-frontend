/** "employment_history" -> "Employment history". */
export const categoryLabel = (category: string): string => {
  const words = category.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** "Employment history" -> "employment_history", the form the server stores. */
export const categoryKey = (label: string): string =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^[_0-9]+|_+$/g, '');

/** The last six financial years (April to March), newest first. */
export const financialYears = (): string[] => {
  const now = new Date();
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: 6 }, (_, i) => `${start - i}-${start - i + 1}`);
};
