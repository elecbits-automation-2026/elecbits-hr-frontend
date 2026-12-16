---
name: wire-endpoint
description: Wires a backend endpoint into the frontend - read the backend contract, add the wire types to src/types/api.types.ts, the call to the feature's object in src/services/api/<feature>.api.ts, then the React Query useQuery/useMutation in the screen with the right key, enabled flag, invalidation and toasts. Use when asked to "call the X API", "hook up this endpoint", "fetch X from the backend", or when a screen needs new server data or a new write.
---

# Wire a backend endpoint

How server data reaches a screen: page or component → React Query → the feature's API object
→ the shared Axios instance (`api` from `@utils/axiosInstance`).

## Read first

- CLAUDE.md (house rules).
- An API object to copy: `src/services/api/recognitions.api.ts`.
- A screen with queries and a mutation to copy: `src/pages/Admin/Access/RolesAccess.page.tsx`.
- `src/providers/queryClient.ts`: retry, `staleTime`, and the mutation `meta` toasts.

## Steps

1. **Read the backend contract before typing anything.** Method, path, params, body fields,
   response shape, which fields can be `null`, and refusal codes. In order of preference:
   - the sibling checkout `../elecbits-hr-backend/src/features/<feature>/<feature>.schema.ts`
     (request and response Zod), `<feature>.routes.ts` (header comment lists every path) and
     `<feature>.docs.ts`;
   - the local API's `http://localhost:4000/docs.json` (not served in production);
   - if neither is available, ask. Don't guess a field name.
2. **Is it live?** If the endpoint or field only exists on an unmerged backend branch, say so:
   the frontend must not merge before the backend. A `.strict()` backend body refuses a field it
   doesn't know, which breaks the screen in production (this happened with clock-in).
3. **Wire types** in `src/types/api.types.ts`, named for the domain (`Recognition`,
   `CreateRecognitionInput`). Match the backend exactly: nullability, enums as string unions,
   number vs string for money.
4. **API call** in `src/services/api/<feature>.api.ts`, on the feature's object:

   ```ts
   nominate: async (input: CreateRecognitionInput): Promise<Recognition> =>
     (await api.post<Recognition>('/recognitions', input)).data,
   ```

   Paths are relative to `/api/v1`. Nothing else in this file: no toasts, no store, no React.
   File downloads use `responseType: 'blob'` like the payslip and CSV calls.

5. **Query** in the screen (or a small `use<X>` hook in `src/hooks/Common/` when several screens
   share it):
   - the key is an array naming the data plus every input the `queryFn` uses:
     `['leaves', 'team', month]`. Check the name isn't already used for different data
     (`grep -rn "queryKey: \['<name>'" src`).
   - `enabled: Boolean(id)` for every id the URL needs.
   - Per-person data is fine under a plain key: the auth flows clear the cache on sign-in and
     sign-out (`queryClient.clear()`). Don't remove that.
6. **Mutation** with `useMutation`: `mutationFn` calls the API object; `onSuccess`
   invalidates every key that shows the changed data (`queryClient.invalidateQueries({ queryKey:
['leaves'] })` catches every `['leaves', …]`), or `setQueryData` with the full shape the query
   returns. Toasts through `meta: { successMessage: '…' }` and either inline errors with
   `apiErrorMessage(err)` or `meta: { errorToast: true }`.
7. **Screen.** The button is disabled while `isPending`. Handle loading, error (`QueryError`) and
   empty states (`build-ui`).

## Check before done

- `yarn verify` and `yarn build` pass.
- Path, method and field names match the backend schema, one by one.
- Every variable read in `queryFn` is in the key; a query with an id can't fire while it's null.
- After the mutation, every screen showing that data refreshes without a reload.

## Don't

- Call `api` from a page or component, or hard-code a full URL (`api` already has the base and
  the bearer; an absolute URL would send the token elsewhere).
- Store server data or tokens in Zustand; `auth.store.ts` holds the session only.
- `setQueryData` with a partial object.
