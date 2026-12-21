# Checks (frontend)

Each check names its priority, what to look for, how to find it, and what is not a finding.
Raise or lower a priority by the attack it actually enables, and say why.

Threat model in one line: the access token sits in localStorage (`utils/tokenStorage.ts`, via `session.service.ts`) and every
request gets `Authorization: Bearer` from `api` (`src/utils/axiosInstance.ts`); script on our
origin reads it. Data from the API was typed by other people: names, reasons, notes, feedback,
grievance text, policy titles, file names, candidate details.

## Access control

**P0 · Privileged action enforced only in the UI.** A new button, menu item or page that does
something privileged (approve, decide, edit pay, change roles, act on someone else's record) and
is only hidden by `holds` / `holdsAny`, `needs`, `isOwner` or a relationship flag. Open the backend route
and service: it must have `checkPermission` / `requireAdmin` (never only a standard key every
employee holds) and a service-side relationship check for people rows. A missing server check is P0 with the backend file:line.

- Not a finding: hiding a control for UX when the server already enforces it (say where).

**P1 · Admin areas outside Admin.** Roles and access, the audit log, invites or org
settings shown in the HR console or the employee app. Admin features are for the
Owner/SuperAdmin only.

**P1 · Another person's id from the URL used to act.** A write whose subject id comes from
`useSearchParams` or a route param without the server checking the caller may act on that person.
Reading an id from the URL to show a record is normal; the server must still check it.

## Tokens and session

**P0 · Bearer token to another origin.** Any `fetch`, `axios.create`, `XMLHttpRequest`,
`EventSource`, `sendBeacon` or `<img src>` that carries the token or an `Authorization` header to
a URL not built from `apiBaseURL`. Also an `api` call with an absolute URL (axios ignores
`baseURL` for it, and the interceptor still adds the bearer).

- Find: `grep -rn "accessToken\|tokenStorage\|Authorization\|fetch(\|axios.create\|sendBeacon\|EventSource" src`.
- Not a finding: Google Drive or presigned file links opened without the bearer.

**P1 · Tokens or personal data in a new place.** Tokens, salary, bank or ID numbers, health or
grievance details written to a new localStorage/sessionStorage key, a cookie, the URL, a
`console.*` call or an analytics call.

**P1 · Sign-out regression.** Sign-out must still call the backend logout, clear the session (`sessionService.clear`)
and run `queryClient.clear()` (`src/services/auth.service.ts`), so the next person on the machine
sees nothing of the last.

**P1 · Refresh loop or stale token.** Changes to the 401 refresh-and-replay in `axiosInstance.ts`
that let requests loop, or keep using a token after refresh failed.

## Input and rendering

**P0 · HTML from data.** `dangerouslySetInnerHTML`, `.innerHTML =`, `insertAdjacentHTML`,
`document.write` or `srcdoc` with any value from the API or the URL. Attack: an employee saves a
reason `<img src=x onerror=…>`; HR opens the queue; the token leaves.

- Find: `grep -rn "dangerouslySetInnerHTML\|innerHTML\|insertAdjacentHTML\|srcdoc" src`.

**P0 · `javascript:` URLs.** A data-bound `href`, `src` or `window.open(url)` from the API (a
candidate's link, a training URL, a policy or filing link) without an `https?:` scheme check.
React still renders `javascript:` in `href`.

**P1 · Open redirect.** `navigate(x)`, `window.location.assign(x)` or `<Navigate to={x}>` where
`x` comes from a query param or a notification link. Allow only same-origin paths starting with
`/` and not `//` or `/\`.

**P1 · External links without `noopener`.** `target='_blank'` to an external URL without
`rel='noopener noreferrer'`, or `window.open(url, '_blank')` without `'noopener,noreferrer'`.

**P2 · Client-only validation.** A limit the server must enforce (amounts, dates, file type or
size, lengths, allowed statuses, who may edit) checked only in the form. Check the backend Zod
schema and service; flag it with `METHOD path` if the server doesn't.

## Data exposure

**P2 · Raw server errors on screen.** `error.response.data`, stack traces or codes rendered
instead of `apiErrorMessage(err)` / `QueryError`.

**P2 · Debug output.** `console.log` of responses or people's data; new `VITE_*` debug flags that
default on.

## Abuse

**P2 · Repeatable action.** A submit, approve, upload, email or AI assistant call that can fire
repeatedly: no `disabled={isPending}`, no debounce on typed search that hits the API.

## Secrets

**P0 · Secret in the bundle or history.** Keys or tokens in `src/`, `index.html`,
`vite.config.ts`, `.env.example`, docs or git history; any secret in a `VITE_*` variable (inlined
into the public bundle).

- Grep the scope (case-insensitive): `AKIA[0-9A-Z]{16}`, `-----BEGIN [A-Z ]*PRIVATE KEY-----`,
  `"private_key"\s*:`, `GOCSPX-[A-Za-z0-9_-]+`, `AIza[0-9A-Za-z_-]{35}`, `ghp_[A-Za-z0-9]{36}`,
  `eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.` (a JWT),
  `(api[_-]?key|secret|token|password|client[_-]?secret)\s*[:=]\s*['"][^'"\s]{12,}['"]`, and
  `VITE_[A-Z_]*(SECRET|PRIVATE|PASSWORD|KEY)` in `.env*`, `vite.config.ts` and `src/`.
- Not a finding: the public Google OAuth client id, placeholders.

## Proving a fix

This repo has no unit-test runner. Prove each fix with `yarn verify`, `yarn build` and a
`playwright-cli` step against the local API on the test database:

- XSS: save a value like `<img src=x onerror="window.__pwned=1">` through the form (as a seeded
  test person), open the screen that shows it as another person, and confirm the text shows
  literally and `window.__pwned` is undefined.
- Open redirect: open the flow with `?next=//evil.example` and confirm you stay on our origin.
- A missing server check: fix it in the backend with a test there.
