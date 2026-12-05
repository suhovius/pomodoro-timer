export const STATE_VERSION = 1

/** The saved record. Features add their fields here and raise STATE_VERSION. */
export interface SavedState {
  version: typeof STATE_VERSION
}

export function defaultState(): SavedState {
  return { version: STATE_VERSION }
}

/** Implemented by an adapter in src/infra/. Neither method throws. */
export interface StateStore {
  load(): SavedState
  save(state: SavedState): void
}
