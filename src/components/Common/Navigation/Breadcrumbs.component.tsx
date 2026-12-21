import { Link } from 'react-router-dom';

import { useBreadcrumbs } from '@hooks/Common/useBreadcrumbs.hook';

/** "HR / People" above the page. Hidden on a shell's home page. */
const Breadcrumbs = () => {
  const trail = useBreadcrumbs();
  if (trail.length < 2) return null;
  return (
    <nav aria-label='Breadcrumb' className='mb-4'>
      <ol className='flex flex-wrap items-center gap-1 text-sm text-slate-500'>
        {trail.map((c, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${c.label}-${i}`} className='flex items-center gap-1'>
              {i > 0 && (
                <span aria-hidden className='text-slate-400'>
                  /
                </span>
              )}
              {last || !c.to ? (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={last ? 'text-slate-700' : undefined}
                >
                  {c.label}
                </span>
              ) : (
                <Link to={c.to} className='hover:text-brand-600 hover:underline'>
                  {c.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
