---
name: write-feature-doc
description: Write or update a frontend feature doc under docs/ from what the code actually does - who uses it, routes, user flow, the pages, components and API calls behind it, query keys and what invalidates what, access (sidebar needs, backend gates), and known gaps. Use when the user says "write a feature doc", "document this feature", "doc for X", "update the docs for X", or after finishing a feature they want recorded.
---

# Write feature doc

One Markdown file per feature in `docs/` in this repo, written from the code, not from memory or
the task description. The backend's `docs/technical-reference.md` covers the API and database;
this doc covers the screens.

## Where it goes

- `docs/<feature>.md`, a short kebab-case noun (`leave.md`, `hr-attendance.md`). Create `docs/`
  if it doesn't exist yet.
- **Look first.** `grep -ril "<feature>" docs/`. If a doc already covers the feature, update it in
  place. Don't create a second one.
- User-facing guides (Employee, User, Tester) live outside the repo on D:; don't edit them from
  here unless asked.

## Gather from the code

Every path, endpoint and permission key in the doc must come from a file you opened.

1. **Routes.** `src/routes/routes.index.tsx`: every URL, its page and its shell (Employee, HR,
   Admin).
2. **Navigation.** the backend's `me.navigation.ts` (the page catalogue with `needs`; `sidebar.constants.ts` holds only the employee menu headings),
   `documentTitles.constants.ts`, and the bell links the backend sends for it.
3. **UI.** The pages, then the components they render. Walk the screen as a user would: tabs,
   filters, buttons, dialogs, what each action does, empty and no-access states.
4. **Data.** The service in `src/services/api/<feature>.api.service.ts` with its paths in `<feature>.api.constants.ts`, the hooks in `src/hooks/<Section>/<Feature>/`, the query
   keys and what each mutation invalidates.
5. **Access.** The `needs` for HR pages, `holds` / `holdsAny` checks in the screen, and the backend gate
   of each call (`../elecbits-hr-backend/src/features/<feature>/<feature>.routes.ts`).
6. **Gaps.** `TODO`, `FIXME`, "not yet", unused API calls, and the feature's lines in the
   backend's `docs/technical-reference.md` §8.

## Template

```markdown
# <Feature name> (<Employee | HR console: HRBP/TA/PR/OPS | Admin>)

**Routes:**

- `/path` → `src/pages/.../X.page.tsx`

## Overview

<What it is for and who uses it, in 3 to 6 lines.>

## User flow

1. **<Screen or step>** (`/path`) - what the person sees and can do.

## Who can see it

- Sidebar: `needs` …; server gates: `GET /x` `employee:view`, …; what someone without it sees.

## Implementation

- **Pages / components:** …
- **API:** `src/services/api/x.api.service.ts`: `GET /x`, `POST /x/{id}/decide`, …
- **State:** query keys and what invalidates what.

## Known gaps

- <Gap, with the file or comment that shows it> (or "None found")
```

## Writing rules

- Describe what the code does today. If code and an older doc disagree, the code wins: fix the
  doc and say so.
- Plain, short sentences; no em dashes in prose; no filler words.
- Paths repo-relative in backticks. No source code blocks, secrets, env values or tokens.

## Finish

Don't commit. Reply with the doc's path, whether it is new or updated, and anything you couldn't
confirm from the code.
