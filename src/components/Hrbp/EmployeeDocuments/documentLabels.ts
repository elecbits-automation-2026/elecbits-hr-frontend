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
