/**
 * The app's toasts: a tiny module-level store, so anything can raise one,
 * a component, a hook, or the React Query MutationCache, without a context.
 * <Toaster /> (mounted once in AppProviders) renders the stack.
 *
 *   toast.success('Saved');  toast.error(apiErrorMessage(err));  toast.info('…');
 *
 * Mutations get them without calling this at all (providers/queryClient.ts):
 *   - an error toast is shown for EVERY failed mutation, with the server's
 *     message; pass `meta: { silentError: true }` when the screen already
 *     shows that error inline (or handles it itself);
 *   - a success toast is opt-in: `meta: { successMessage: 'Slot published' }`.
 */
export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}
