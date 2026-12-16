---
name: playwright-cli
description: Test a frontend change end to end in a real browser, the way a user would - start the app against the local API on the test database, sign in as seeded test people through the real sign-in screen, navigate with the sidebar and buttons, fill and submit forms, confirm the result on screen, and check every person the flow involves. ALWAYS use after a change to a page, flow, form or list, and when verify reaches its browser step. Use when the user says "test it in the browser", "click through it", "e2e", "end to end", "playwright", "try it as a user", "check the UI" or "check HR sees it".
---

# Browser check (frontend)

Drive the app in a real browser and report what a user would hit.

## Pick the tool

1. **Browser tools already in this session**: Claude in Chrome (`mcp__claude-in-chrome__*`) or
   Playwright MCP (`mcp__playwright__*`). Use them; open a new tab, don't take over the user's.
2. **The Playwright CLI**: `playwright-cli` if it is on PATH, otherwise
   `npx -y @playwright/cli@latest <command>`. This adds nothing to `package.json`.
3. Ask before adding `@playwright/test` or downloading a browser.

## Files

Everything goes under `.claude/tmp/` (gitignored): snapshots and logs in
`.claude/tmp/playwright`, screenshots as `.claude/tmp/screens/NN-<step>.png`.

## Safety

Find where the app sends requests: `VITE_API_URL` from the shell, else `.env.local`, else `.env`.

- **`http://localhost:4000`:** check the API is up (`curl -s http://localhost:4000/health`) and
  runs on the throwaway test database, not the shared RDS one (see the backend's `verify` skill).
  If you can't confirm that, read-only checks only.
- **Anything else** (the live site `hr-portal.elecbits.in` or its backend): read-only checks only,
  and only with the user's OK. Never sign in with a real person's account.

## Test accounts

The backend's seeded test people (`../elecbits-hr-backend/src/scripts/seed/seed-test-employees.ts`),
with the test seed password from `../elecbits-hr-backend/src/test/helpers/api.ts`. They exist only in
the test database:

| Who            | Account (`@elecbits.in`)                                |
| -------------- | ------------------------------------------------------- |
| Admin (Owner)  | `admin`                                                 |
| HR (HRBP role) | `meera.hrbp`, `fatima.hr`                               |
| Payroll        | `priya.pr`                                              |
| OPS            | `kiran.ops`                                             |
| TA             | `pooja.ta`                                              |
| A manager (RM) | `rahul.manager` (Asha and Vikram report to him)         |
| Employees      | `asha.eng`, `vikram.eng`, `neha.intern`, `sanjay.sales` |

Sign in with the password form; Google sign-in needs the real Google account and won't work
against the local API.

## Start

Run `yarn dev` in the background and use the URL Vite prints (`http://localhost:5173` unless
the port is taken).

## Test like a user

1. **Sign in through the real screen** at `/auth`. On a fresh seed the first sign-in shows the
   privacy notice; accept it.
2. **Navigate** with the sidebar, tabs and buttons. Use a direct URL only for the first page, or
   to check what someone without access gets, and say so.
3. **Do the task:** fill the form, submit, confirm the result is visible (new row, new status,
   toast). Then reload and confirm it is still there.
4. **Every person in the flow:** a separate browser context (or sign-out/sign-in) per person. Act
   as one, then confirm the next one sees it (the RM's My team, HR's queue, the bell), and the
   first sees the outcome.
5. **Someone without access:** the sidebar hides the page, a direct URL redirects home with a
   toast saying why, a refused action shows the server's message.
6. **Phone width and dark mode** for screens people use on the move (attendance, leave, my team).

## Watch at every step

- Console errors: each one is a finding.
- Failed requests: any 4xx or 5xx (method, path, status).
- The error boundary, blank screens, spinners that never stop, and the loading, empty and error
  states (a bad id in the URL, or the API stopped).
- A screenshot at each key step.

## Finish

Close the browser sessions and stop `yarn dev` (and the API if you started it). Then report:

| Step                              | Result | Notes                                               |
| --------------------------------- | ------ | --------------------------------------------------- |
| Sign in as rahul.manager          | pass   |                                                     |
| Approve Asha's leave from My team | fail   | console error `Cannot read properties of undefined` |

Follow it with the problems found and the screenshot paths.
