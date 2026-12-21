import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

import type { NavGroupKey, NavPage } from '@typeDefs/services/api/me.api.service.type';
import { NAV_GROUP_LABEL } from '@constants/Common/navigation/sidebar.constants';
import { ADMIN_ROUTE, AUTH_ROUTE, HR_ROUTE } from '@constants/Common/navigation/routes.constants';
import { authService } from '@services/auth.service';
import { pagesIn, portalPrefix } from '@utils/sections';
import { cn } from '@utils/cn';
import { toast } from '@utils/toast';

import { BreadcrumbProvider } from '@providers/Breadcrumb.provider';
import Breadcrumbs from './Breadcrumbs.component';
import NotificationBell from './NotificationBell.component';
import ThemeToggle from './ThemeToggle.component';
import {
  IconButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'block rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100',
    isActive && 'bg-brand-50 text-brand-600',
  );

/** "Asha Rao" → "AR"; one name → its first two letters. */
const initialsOf = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
};

const NavLinks = ({ items }: { items: NavPage[] }) => (
  <>
    {items.map((item) => (
      <NavLink key={item.key} to={item.path} end={item.end} className={linkClass}>
        {item.label}
      </NavLink>
    ))}
  </>
);

/**
 * The employee menu under its headings (Me, no heading,, Work, My team,
 * Company, Hiring); a heading shows only when something under it does.
 */
const GroupedLinks = ({ items }: { items: NavPage[] }) => {
  const order = Object.keys(NAV_GROUP_LABEL) as NavGroupKey[];
  return (
    <>
      {order.map((g) => {
        const own = items.filter((i) => (i.group ?? 'me') === g);
        if (own.length === 0) return null;
        const label = NAV_GROUP_LABEL[g];
        return (
          <div key={g} className={label ? 'pt-3' : undefined}>
            {label && (
              <p className='px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500'>
                {label}
              </p>
            )}
            <div className='space-y-1'>
              <NavLinks items={own} />
            </div>
          </div>
        );
      })}
    </>
  );
};

/** A collapsible sidebar branch (HR ▾ / Admin ▾), open by default when active. */
const NavGroup = ({
  label,
  basePath,
  items,
}: {
  label: string;
  basePath: string;
  items: NavPage[];
}) => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(pathname.startsWith(basePath));

  return (
    <div className='pt-2'>
      <RowButton
        onClick={() => setOpen(!open)}
        className='flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:bg-slate-100'
      >
        {label}
        <span className='text-xs'>{open ? '▾' : '▸'}</span>
      </RowButton>
      {open && (
        <div className='mt-1 space-y-1 border-l border-slate-200 pl-2'>
          <NavLinks items={items} />
        </div>
      )}
    </div>
  );
};

/**
 * ONE sidebar for the whole app (design doc §1): Employee items, then nested
 * HR ▾ / Admin ▾ branches. Every item comes from `me.navigation`, the pages the
 * server says this person's permissions open, the same list the route guard
 * checks, so the sidebar can never offer a screen the guard would bounce. The
 * backend still enforces access on every request; hiding here is UX (§10).
 */
const PortalShell = ({ sectionLabel, children }: { sectionLabel: string; children: ReactNode }) => {
  const navigate = useNavigate();
  const { me } = useMe();

  const signOut = () => {
    authService.logout();
    navigate(AUTH_ROUTE, { replace: true });
  };

  const { pathname } = useLocation();
  const isAdmin = me?.portalType === 'admin';
  const isSystem = me?.portalType === 'system';
  // Phones only: the sidebar is a slide-in menu, closed after every navigation.
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);

  // An admin account is the ADMINISTRATION concept, not a person: no
  // employee surfaces at all, it lives in the Admin console (roles &
  // permissions). Landing anywhere else bounces it to /admin. For everyone
  // else, team views only make sense for an RM. Hiding is UX, not security,
  // the backend enforces the real rules regardless.
  useEffect(() => {
    if (isAdmin && !pathname.startsWith(ADMIN_ROUTE) && !pathname.startsWith(HR_ROUTE)) {
      // Say why when a real page was asked for (not the bare home after sign-in).
      if (pathname !== '/') {
        toast.info(
          'The Admin account has no personal pages. Sign in with your own employee account for leave, pay and attendance.',
        );
      }
      navigate(ADMIN_ROUTE, { replace: true });
    }
  }, [isAdmin, pathname, navigate]);

  // The server already left out employee pages for admin and system accounts.
  const employeeItems = me ? pagesIn(me, 'employee') : [];
  const hrItems = me ? pagesIn(me, 'hr') : [];
  const adminItems = me ? pagesIn(me, 'admin') : [];

  return (
    <div className='flex min-h-screen'>
      {/* Phones: a top bar with a menu button; the sidebar slides in over the page. */}
      <header className='fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden'>
        <IconButton
          aria-label='Open the menu'
          onClick={() => setMenuOpen(true)}
          className='h-auto w-auto border border-slate-200 px-2.5 py-1.5 text-sm text-slate-600 hover:bg-transparent hover:text-slate-600'
        >
          ☰
        </IconButton>
        <span className='text-base font-bold text-brand-600'>Elecbits HR</span>
        <NotificationBell />
      </header>
      {menuOpen && (
        <button
          type='button'
          aria-label='Close the menu'
          tabIndex={-1}
          className='fixed inset-0 z-40 cursor-default bg-slate-900/40 md:hidden'
          onClick={() => setMenuOpen(false)}
        />
      )}
      {/* Pinned to the viewport: the page scrolls, the sidebar doesn't, the
          nav list below scrolls on its own when it outgrows the screen. */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform md:sticky md:top-0 md:z-auto md:w-60 md:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className='flex items-start justify-between border-b border-slate-200 px-5 py-4'>
          <div>
            <div className='text-lg font-bold text-brand-600'>Elecbits HR</div>
            <div className='text-xs uppercase tracking-wide text-slate-500'>{sectionLabel}</div>
          </div>
          <span className='hidden md:block'>
            <NotificationBell />
          </span>
          <IconButton
            aria-label='Close the menu'
            onClick={() => setMenuOpen(false)}
            className='h-auto w-auto hover:bg-transparent hover:text-slate-600 md:hidden'
          >
            ✕
          </IconButton>
        </div>
        <nav className='flex-1 space-y-1 overflow-y-auto p-3'>
          <GroupedLinks items={employeeItems} />
          {hrItems.length > 0 && (
            <NavGroup
              label='HR'
              basePath={me ? `${portalPrefix(me)}${HR_ROUTE}` : HR_ROUTE}
              items={hrItems}
            />
          )}
          {adminItems.length > 0 && (
            <NavGroup label='Admin' basePath={ADMIN_ROUTE} items={adminItems} />
          )}
        </nav>
        {me && me.portalType === 'employee' && (
          <div className='mx-3 mb-2 flex items-center gap-3 border-t border-slate-200 px-2 pt-3'>
            <span
              aria-hidden
              className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600'
            >
              {initialsOf(me.name)}
            </span>
            <div className='min-w-0'>
              <p className='truncate text-sm font-medium text-slate-800'>{me.name}</p>
              {me.designation && (
                <p className='truncate text-xs text-slate-500'>{me.designation}</p>
              )}
            </div>
          </div>
        )}
        <ThemeToggle />
        <SecondaryButton onClick={signOut} className='m-3'>
          Sign out
        </SecondaryButton>
      </aside>
      {/* min-w-0 lets wide page content wrap instead of overflowing the viewport. */}
      <main className='min-w-0 flex-1 p-4 pt-20 md:p-8'>
        {/* The system portal has no features yet: signing in is all it does. */}
        {isSystem ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600'>
            You are signed in to the system portal. There is nothing here yet.
          </div>
        ) : (
          <BreadcrumbProvider>
            <Breadcrumbs />
            {children}
          </BreadcrumbProvider>
        )}
      </main>
    </div>
  );
};

export default PortalShell;
