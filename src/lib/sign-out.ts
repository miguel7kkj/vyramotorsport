/** Clear protected data before removing the session and replacing browser history. */
export async function completeSignOut(actions: {
  cancel: () => Promise<unknown>;
  clear: () => void;
  endSession: () => Promise<{ error: unknown }>;
  reset: () => void;
  navigate: () => Promise<unknown>;
}) {
  await actions.cancel();
  actions.clear();
  const { error } = await actions.endSession();
  if (error) throw error;
  actions.reset();
  await actions.navigate();
}