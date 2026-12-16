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
- `src/constants/Common/navigation/nav.constants.ts`: `EMPLOYEE_NAV` (with `group`), `HR_NAV`
  (with `portal` and `needs`), `ADMIN_NAV`.
- `src/utils/sections.ts`: `canEnterSection`, `holds` / `holdsAny`, `hrItemsFor`. The guard and the
  sidebar both read it, so what is clickable and what is enterable can't drift apart.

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

6. **Sidebar, if the page is a destination.**
   - Employee: an item in `EMPLOYEE_NAV` with its `group`.
   - HR: an item in `HR_NAV` with its `portal` (`HRBP`, `TA`, `PR`, `OPS`) and `needs`
     (`[PERMISSIONS.<RESOURCE>.<ACTION>]` from `@constants/Common/auth/permissions.generated`). `needs`
     must match the backend gate of the page's main data, or people will see a page that answers 403. A page with several tabs lists every key that opens one of them. A key missing from
     the generated file means the backend hasn't added it yet: run `yarn gen:permissions` in the
     backend, never hand-edit the generated file.
   - Admin: an item in `ADMIN_NAV`.
7. **Links to the page** use `<Link to={...}>` or `useNavigate()` with the route constant. A
   notification that should open it uses the same path in the backend's `link`.

## Check before done

- `yarn verify` (typecheck and lint) and `yarn build` pass.
- In `yarn dev`: the tab title, the sidebar highlight and a reload on the URL all land right;
  someone without the `needs` doesn't see the item, and opening the URL directly redirects them
  with a toast saying why.
- No em dash in any new label or title (`grep -n "—"` the files you touched; comments are fine).

## Don't

- Put markup or data fetching in `src/routes/*`.
- Import a page statically into the route file. Every page goes through `lazyRoute`.
- Hide a page by role name. Use `needs` with `PERMISSIONS` keys; the server is the real gate.
- Build an Admin page into the HR console, or give HR roles & access, the audit log or other Admin consoles.
