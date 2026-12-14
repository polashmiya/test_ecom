type Listener = (error: unknown) => void;

const listeners = new Set<Listener>();

/**
 * App-wide reactions to query errors, e.g. a saved branch that was closed
 * (BRANCH_NOT_FOUND) clears the choice so the branch picker opens again.
 */
export function onApiError(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitApiError(error: unknown) {
  for (const listener of listeners) listener(error);
}
