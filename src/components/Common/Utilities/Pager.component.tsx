import { SecondaryButton } from '@components/Common/Buttons/Buttons.component';
import type { PagerProps } from '@typeDefs/components/Common/Utilities.component.type';

/** Previous / next paging under a list. Hidden when everything fits on one page. */
const Pager = ({ page, pageCount, onPageChange, summary }: PagerProps) => {
  if (pageCount <= 1 && !summary) return null;
  return (
    <nav
      aria-label='Pages'
      className='flex items-center justify-between gap-3 text-sm text-slate-500'
    >
      <span>{summary}</span>
      {pageCount > 1 && (
        <span className='flex items-center gap-2'>
          <SecondaryButton size='sm' disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            Previous
          </SecondaryButton>
          <span>
            Page {page} of {pageCount}
          </span>
          <SecondaryButton
            size='sm'
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </SecondaryButton>
        </span>
      )}
    </nav>
  );
};

export default Pager;
