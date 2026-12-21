---
name: build-ui
description: Builds or changes a component or screen body the house way - existing Common components, Tailwind with the brand and slate palette (dark mode follows automatically), every query state (loading, error with QueryError, empty), mutation buttons that can't double-submit, toasts, accessible dialogs, and plain-words copy. Use when asked to "build the UI for", "add a component", "make a table/card/form/dialog", "style this", or to change what a screen shows.
---

# Build UI

How a component or screen is put together: reuse what exists, use the palette, handle every
state, and write copy that reads like a person.

## Read first

- CLAUDE.md (house rules and copy rules).
- The nearest existing screen in the same section, and the component folder it uses
  (`src/components/{Common,Employee,Hrbp,Ta,Pr,Ops,Admin}/<Area>/`).
- `src/components/Common/`: `Buttons` (PrimaryButton, SecondaryButton, DangerButton, GhostButton,
  LinkButton, DangerLinkButton, SuccessButton, DangerOutlineButton, SubtleLinkButton, with
  `loading`; IconButton, TabButton, RowButton for icon-only, tab and clickable-row cases), `Form`
  (InputField, SelectField, TextareaField, CheckboxField, RadioField, FieldLabel), `Display` (Icon, Chip, Card, Badge), `Utilities` (`QueryError`, `ModalShell`,
  `ConfirmDialog`, `Pager`, `FilterPopover`, `Toaster`) and `Skeletons`.
- `src/components/ui/`: the shadcn primitives (base-nova) under them. Treat as vendored; new
  shared UI goes in `Common/`, not `ui/`.
- `src/utils/toast.ts` and `src/providers/queryClient.ts` (mutation `meta` toasts).

## Steps

1. **Place the file.** A feature's UI: `src/components/<Section>/<Area>/<Name>.component.tsx`.
   Shared by several sections: `src/components/Common/<Area>/`. Small pieces used by one page can
   stay in the page file while it is under 500 lines; past that, split into components in the
   same folder and static lists into a `.data.ts` file. Prop types go in the mirrored
   `src/types/components/...type.ts` file, imported via `@typeDefs`.
2. **Reuse before creating.** The Common buttons and fields instead of a raw `<button>` or a
   hand-styled `<input>`; `ConfirmDialog` for a yes/no; `ModalShell` for dialogs (focus trap via `useDialogFocus`),
   `Drawer` for side panels, `PageTabs` for tabs, `QueryError` for failed loads, `BarList` /
   `ColumnChart` for charts, the attendance calendars, and the forms and tables on neighbouring
   screens. Copy an existing panel, table or dialog before writing a new pattern.
3. **Styling.** Tailwind utilities with the palette in `src/index.css`: `brand-*` for actions
   and links, `slate-*` for text, borders and surfaces, red/amber/green for status. Dark mode
   remaps those palettes under the theme toggle, so don't add `dark:` classes and don't hard-code
   hex colours. Merge classes with `cn` from `@utils/cn`. A new token goes in `@theme` in
   `src/index.css` (and its dark override).
4. **Every state a query can be in.** A skeleton from `Common/Skeletons` shaped like the content while `isLoading` (no "Loading…" text);
   `<QueryError error={…} />` on `isError` (it explains a 403 calmly); an empty state that says
   what to do next. Never render nothing, and never read a field of `undefined`.
5. **Writes.** Data comes from a hook (`wire-endpoint`), never a `useQuery`/`useMutation` in the
   component. Give the button `loading={isPending}` and `loadingLabel='Saving…'`. Confirm destructive actions in a dialog. Success: `meta: { successMessage }`
   on the mutation or `toast.success(...)`; errors inline with `apiErrorMessage(err)` from
   `@utils/apiError`, or `meta: { errorToast: true }`.
6. **Forms.** Controlled `useState`, validated at submit, with the error next to the field.
   Before sending numbers, check that empty input isn't sent as `0` or `NaN` (`Number('')` is 0).
   Dates are `YYYY-MM-DD` strings; don't build a `Date` from a date-only string in local time.
7. **Access in the UI is visibility only.** Show or hide a control with `holds(me, PERMISSIONS.X.Y)` or
   the relationship from the data, but the server refuses anything not allowed; render its
   message when it does.
8. **Lists** use a stable id as `key`. Long names truncate with a `title` tooltip. Tables stay
   usable on a phone (stack filters, sticky first column, as HR Attendance does).
9. **Accessibility.** Real `<button>`s and `<label>`s, `aria-label` on icon-only buttons,
   `role='dialog'` with focus handling via `ModalShell`.
10. **Copy.** Labels, hints, toasts, errors, dialogs and empty states are short, plain and
    friendly, for HR and employees, not engineers. No em dash (`-`) in anything a user can read;
    use a comma, a period or `-`. No "delve", "leverage", "robust", "seamless", "please note
    that". Never show permission keys or error codes to users.

## Check before done

- `yarn verify` and `yarn build` pass.
- `grep -n "-"` the files you touched: every hit is inside a comment.
- In `yarn dev`: the screen loading, empty, with data, with a failed request, and in dark mode.

## Don't

- Call `api` (Axios) directly from a component; go through the feature's object in
  `src/services/api/`.
- Hide a sensitive action and treat that as the check.
- Render backend or user text with `dangerouslySetInnerHTML`.
- Invent a new card, button or colour pattern next to an existing one.
