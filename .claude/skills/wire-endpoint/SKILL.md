---
name: wire-endpoint
description: Wires a backend endpoint into the frontend - read the backend contract, add the wire types to src/types/services/api/<feature>.api.service.type.ts, the path to the feature's *_ENDPOINTS constant, a named function in src/services/api/<feature>.api.service.ts, then a query or mutation hook in src/hooks/<Section>/<Feature>/ with a queryKeys key, enabled flag, invalidation and toasts. Use when asked to "call the X API", "hook up this endpoint", "fetch X from the backend", or when a screen needs new server data or a new write.
---

# Wire a backend endpoint

How server data reaches a screen: page or component → hook → the feature's service function
→ the shared Axios instance (`api` from `@utils/axiosInstance`).

## Read first

- CLAUDE.md (house rules).
- A service to copy: `src/services/api/recognitions.api.service.ts` and its paths in
  `src/constants/Employee/api/recognitions.api.constants.ts`.
- Hooks to copy: any folder under `src/hooks/<Section>/<Feature>/query` and `.../mutation`.
- `src/constants/Common/queryKeys.constants.ts` (every key root) and `src/providers/queryClient.ts`
  (retry, `staleTime`, the mutation `meta` toasts).

## Steps

1. **Read the backend contract before typing anything.** Method, path, params, body fields,
   response shape, which fields can be `null`, and refusal codes. In order of preference:
   - the sibling checkout `../elecbits-hr-backend/src/features/<feature>/<feature>.schema.ts`
     (request and response Zod), `<feature>.routes.ts` and `<feature>.docs.ts`;
   - the local API's `http://localhost:4000/docs.json` (not served in production);
   - if neither is available, ask. Don't guess a field name.
2. **Is it live?** If the endpoint or field only exists on an unmerged backend branch, say so:
   the frontend must not merge before the backend. A `.strict()` backend body refuses a field it
   doesn't know, which breaks the screen in production (this happened with clock-in).
3. **Wire types** in `src/types/services/api/<feature>.api.service.type.ts`, named for the domain
   (`Recognition`, `CreateRecognitionInput`). Match the backend exactly: nullability, enums as
   string unions, number vs string for money.
4. **Path** in `<FEATURE>_ENDPOINTS` (`src/constants/<Section>/api/<feature>.api.constants.ts` (the section that owns the feature: Admin, Employee, Ops, Pr; `Common` when several sections share it); add it to `API_ENDPOINTS` too): a
   string, or a function for a path with an id: `` decide: (id: string) => `/recognitions/${id}/decide` ``.
   Paths are relative to `/api/v1`.
5. **Service function** in `src/services/api/<feature>.api.service.ts`, a named export:

   ```ts
   export const nominate = async (input: CreateRecognitionInput): Promise<Recognition> =>
     (await api.post<Recognition>(RECOGNITIONS_ENDPOINTS.recognitions, input)).data;
   ```

   Nothing else in this file: no toasts, no store, no React, no `window`. A file comes back as a
   `DownloadedFile` through `getFile` (`file.api.service.ts`); the screen hands it to
   `saveFile` / `openFile` from `@utils/download`.

6. **Query hook** in `src/hooks/<Section>/<Feature>/query/use<Thing>.hook.ts`:
   - the key comes from `queryKeys`: `queryKeys.leaves('team', month)`, naming the data plus every
     input the `queryFn` uses. A new kind of data gets a new root in `queryKeys.constants.ts`.
   - `enabled: Boolean(id)` for every id the URL needs.
   - return domain names: `{ leaves: q.data, isLoadingLeaves: q.isLoading, leavesError: q.error }`.
   - Per-person data is fine under a plain key: the auth flows clear the cache on sign-in and
     sign-out (`queryClient.clear()`). Don't remove that.
7. **Mutation hook** in `.../mutation/use<Action>.hook.ts`: `mutationFn` calls the service; the
   hook's `onSuccess` invalidates every key that shows the changed data
   (`invalidateQueries({ queryKey: queryKeys.leaves() })` catches every `['leaves', …]`), or
   `setQueryData` with the full shape. Toasts through `meta: { successMessage: '…' }`; errors
   inline with `apiErrorMessage(err)` or `meta: { errorToast: true }`. UI reactions (close the
   dialog) stay in the component: `mutate(vars, { onSuccess })`.
8. **Screen.** The button uses `loading={isPending}` on a Common button. Handle loading (a
   skeleton), error (`QueryError`) and empty states (`build-ui`).

## Check before done

- `yarn verify` and `yarn build` pass.
- Path, method and field names match the backend schema, one by one.
- Every variable read in `queryFn` is in the key; a query with an id can't fire while it's null.
- After the mutation, every screen showing that data refreshes without a reload.

## Don't

- Call `api`, `useQuery` or `useMutation` from a page or component, write a key array inline, or
  hard-code a URL (`api` already has the base and the bearer; an absolute URL would send the
  token elsewhere).
- Store server data or tokens in Zustand; the store holds only who is signed in, and the token lives in `utils/tokenStorage` behind `session.service`.
- `setQueryData` with a partial object.
