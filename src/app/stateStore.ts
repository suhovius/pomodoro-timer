import type { FocusSession } from '../domain/focusSession'

export const STATE_VERSION = 2

/** The saved record. Features add their fields here and raise STATE_VERSION. */
export interface SavedState {
  version: typeof STATE_VERSION
  /** `null` means no focus session. */
  session: FocusSession | null
}

export function defaultState(): SavedState {
  return { version: STATE_VERSION, session: null }
}

/** Implemented by an adapter in src/infra/. Neither method throws. */
export interface StateStore {
  load(): SavedState
  save(state: SavedState): void
}
