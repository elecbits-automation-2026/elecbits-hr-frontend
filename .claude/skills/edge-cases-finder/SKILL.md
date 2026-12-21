---
name: edge-cases-finder
description: After a frontend change, list the edge cases around it and check each one against the code - who can see it (sections, holds/holdsAny, 403 handling), session and account switch, loading/empty/error states, long text and many rows, phone width and dark mode, double submit, unsaved changes, server errors, cache invalidation, dates and money - then name the top unhandled risks. ALWAYS use right after finishing a frontend task that adds or changes a page, form, list or mutation. Use when the user says "edge cases", "what could break", "what did I miss", "corner cases" or "poke holes in this".
---

# Edge cases finder

Find what the change doesn't handle yet, with evidence from the code.

## Steps

1. **Read the change.** `git diff` (and `git diff origin/main...HEAD` for committed work), plus
   untracked files. Then read each touched page and component in full, and where the page is
   mounted in `src/routes/{employee,hr,admin}.routes.tsx` and listed in the backend's `me.navigation.ts`.
2. **List the cases** from the groups below that apply. Skip groups that can't apply and say
   which.
3. **Check each case in the code.** "Handled" needs a place: the guard, the `enabled` flag, the
   key, the invalidation, the state branch. If you can't find one, it is not handled.
4. **Output** the table, then the top 3 unhandled risks, worst first: another person's data on
   screen, then wrong or stale data, then double or lost writes, then crashes and blank screens.
5. **Offer** to fix them, or to prove them in the browser with `playwright-cli` or `verify`.

## Output

| Case                              | Expected behaviour               | Handled?                                           |
| --------------------------------- | -------------------------------- | -------------------------------------------------- |
| Sign out, sign in as someone else | No data from the previous person | yes, `queryClient.clear()` in `auth.service.ts:16` |
| Double click on Approve           | One request                      | no                                                 |

`Handled?` is `yes` with `file:line`, `no`, or `unclear` with what you couldn't confirm.

## Frontend groups

**Who can see it** (`src/utils/sections.ts`)

- The sidebar `needs` match the backend gate of the page's data; a key opens the action, not
  everyone's rows: the server narrows them (my own, my reports), so the UI must not assume "all".
- A direct link to a page someone can't open redirects with a reason. A 403 on the page's data
  shows `QueryError`'s calm "no access" panel, not a red error.
- The RM, the leave approver and HR see the same item differently; the employee never sees HR-only
  fields.

**Session**

- Sign-out/sign-in as another person: no cached data carries over.
- Access token expiry mid-action: `axiosInstance` refreshes once and replays. If refresh fails,
  is anything the user typed lost?
- A grant revoked while the page is open: the next request answers 403.

**States**

- Loading, empty, error with a way forward, exactly one row. Nothing reads a field of
  `undefined` while the query is pending or failed.
- Long names, many rows, a phone-width screen, dark mode.

**Writes**

- Double click: the button is disabled while the mutation `isPending`.
- Unsaved changes when the user closes the dialog or navigates away.
- Server refusals (400/403/409 with `error.message`) shown where the user can act on them.
- Every query showing the changed data is invalidated or updated after the mutation, including
  counts and badges (bell, sidebar counts, My team).
- Empty number inputs: `Number('')` is 0 and `parseFloat('')` is `NaN`.

**Dates and money**

- Date-only strings (`YYYY-MM-DD`) read in local time can shift a day. The business day is IST.
- Month and year boundaries (December → January for leave, payslip months).
- Amounts formatted the way neighbouring screens do (₹, two decimals); never computed for
  sending when the server owns the figure.

## Don't

- List generic cases that don't touch this change.
- Mark a case handled because it "should" be.
- Fix anything before the user has seen the table.
