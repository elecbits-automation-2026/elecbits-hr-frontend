---
name: verify
description: Prove a frontend change works before calling it done or committing - yarn verify and yarn build, backend readiness for any new or changed endpoint (it exists in the backend code, the local API runs on the throwaway test database), then a browser check of every changed screen as each person it involves, including someone without access. ALWAYS use before saying "done" or committing, after any frontend code change. Use when the user says "verify", "test it", "check it works", "is it ready", "make sure it works" or "run the checks".
---

# Verify (frontend)

Prove the change works. Run the steps in order. At the first failure, stop, fix it, and start
again from step 1. Never skip a step silently: a skipped step goes in the report with its reason.

## 1. Static checks and build

- `yarn verify` (typecheck and ESLint with react-hooks).
- `yarn build` (typecheck plus the Vite build; it catches a broken `lazyRoute` import).
- `grep -n "-"` the changed files: every em dash is inside a comment.

## 2. Backend readiness

Only when the change calls a new or changed backend endpoint. Skip it otherwise, and say so.

1. **The endpoint exists** in `../elecbits-hr-backend` on the branch you will run: its
   `<feature>.routes.ts`, `.schema.ts` and `.docs.ts` match the API call and the wire types in
   `src/types/services/api/<feature>.api.service.type.ts`, field by field.
2. **Merge order.** If the endpoint isn't on the backend's `main` yet, the frontend must not merge
   first. Say so in the report.
3. **The local API runs on the throwaway test database**, never the shared RDS one (the backend's
   `.env` may point at RDS): the test database must be migrated and seeded (by a backend
   `yarn test` run; ask the user before running it, since it resets that database), then in the
   backend
   `DATABASE_URL=postgres://postgres:postgres@localhost:5433/elecbits_hr_test yarn dev`. See the
   backend's `verify` skill.
4. **The app calls that local API.** `VITE_API_URL` (shell, else `.env.local`, else `.env`) must be
   `http://localhost:4000`.

If anything is missing, stop and tell the user before testing the UI.

## 3. Browser

Run `playwright-cli` on every changed screen:

- as each person the feature involves (employee, RM, HR with the module, Admin);
- as someone without access: the sidebar hides it, a direct URL redirects with a toast, a
  refused action shows the server's message;
- in the data, loading, empty and error states, on a narrow (phone) width, and in dark mode.

## Report

| Step                   | Result  | Notes                      |
| ---------------------- | ------- | -------------------------- |
| 1 `yarn verify`        | pass    |                            |
| 1 `yarn build`         | pass    |                            |
| 2 Backend readiness    | skipped | no backend calls changed   |
| 3 HR leaves as dept HR | fail    | blank table, console error |

Then one line on what was not verified and why.

## Don't

- Say "done" while a step failed or was skipped without a reason.
- Test writes against the live site or the shared database without the user's OK.
- Apply a backend migration or seed without the user's OK.
