---
name: add-page
description: Adds a new URL or screen to the SPA the house way - route constant, lazy-loaded page under the right shell (Employee, HR or Admin), tab title, and its sidebar entry with the access it needs. Use when asked to "add a page", "add a route", "new screen", "add a tab/page for X", or to put a new item in the sidebar.
---

# Add a page

How a new URL gets into this React Router SPA, end to end, in one change.

## Read first

- CLAUDE.md (house rules).
- `src/routes/routes.index.tsx`: the whole route tree, the three shells (`EmployeeShell`,
  `HrShell`, `AdminShell`) and how pages are loaded with `lazyRoute`.
- The backend's `src/features/me/me.navigation.ts`: the page catalogue. Every page, its tabs and
  the permission keys that open them. `GET /me` returns the slice a person may see as
  `me.navigation`.
- `src/utils/sections.ts`: `pagesIn`, `canOpenPage`, `tabsFor`, `hasTab` read `me.navigation`. The
  sidebar, the route guard and the page tabs all use it, so what is clickable and what is
  enterable can't drift apart.

## Steps

1. **Pick the shell.** Everyone's own pages go under `/` (`EmployeeShell`); HR console pages under
   `/hr` (`HrShell`, one console for HRBP, TA, PR and OPS); Admin pages under `/admin`
   (`AdminShell`, Owner/SuperAdmin only). Nesting under the shell is the guard. Never add a
   per-route guard. Prefer a tab on an existing page (`PageTabs`) over a new page when the
   content belongs there (My team, for example, merged three pages).
2. **Add the path constant** to `src/constants/Common/navigation/routes.constants.ts`
   (`HR_TRAININGS_ROUTE = '/hr/trainings'`). Links and nav use the constant, never a literal.
3. **Create the page** at `src/pages/{Employee,Hrbp,Ta,Pr,Ops,Admin,Common}/<Area>/<Name>.page.tsx`
   with a default export. The page composes components and fetches through the feature's API
   object (see `wire-endpoint`). Larger pieces go in `src/components/<Section>/<Area>/`.
4. **Add the title** to `ROUTE_TITLES` in
   `src/constants/Common/navigation/documentTitles.constants.ts`: `'<Page> · Elecbits HR'`.
5. **Register the route** in `routes.index.tsx`: load the page at the top with
   `lazyRoute(() => import('@pages/...'))`, then add it under its shell:

   ```tsx
   <Route
     path='trainings'
     element={
       <RouteScreen title={ROUTE_TITLES.hrTrainings}>
         <TrainingsPage />
       </RouteScreen>
     }
   />
   ```

   Don't add a Suspense boundary; `RouteScreen` holds it. Read a URL param with `useParams` in
   the page only when the page is the detail of a list; prefer a query string or a drawer for
   detail views like the neighbours do.

6. **Sidebar, if the page is a destination.** This is a backend change, which merges first.
   - Add the page to `NAV_CATALOGUE` in the backend's `src/features/me/me.navigation.ts`. Give it
     a `key`, `label`, `path` (the route constant's value) and `section`. An employee page also
     gets its `group`, and an HR page its `portal`. Add `needs` (`PERMISSIONS` keys matching the
     backend gate of the page's main data, or people see a page that answers 403) and, if it has
     tabs, `tabs` with their own `needs`.
   - In the route tree, give its `RouteScreen` the same key: `page='<key>'`. A route without
     `page` is open to everyone in the shell.
   - In the page, draw tabs from `tabsFor(me, '<key>')` and never from a hardcoded list.
7. **Links to the page** use `<Link to={...}>` or `useNavigate()` with the route constant. A
   notification that should open it uses the same path in the backend's `link`.

## Check before done

- `yarn verify` (typecheck and lint) and `yarn build` pass.
- In `yarn dev`: the tab title, the sidebar highlight and a reload on the URL all land right;
  someone whose `me.navigation` lacks the page doesn't see the item, and opening the URL directly redirects them
  with a toast saying why.
- No em dash in any new label or title (`grep -n "-"` the files you touched; comments are fine).

## Don't

- Put markup or data fetching in `src/routes/*`.
- Import a page statically into the route file. Every page goes through `lazyRoute`.
- Hide a page or tab by role name or a flag like `hasReports`. It belongs in the catalogue with
  `needs`; the server is the real gate.
- Build an Admin page into the HR console, or give HR roles & access, the audit log or other Admin consoles.
