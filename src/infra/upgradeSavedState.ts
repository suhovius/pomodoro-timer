// Conversions of the saved record between schema versions.
import type { SavedState } from '../app/stateStore'

export interface SavedStateV1 {
  version: 1
}

/** Version 1 holds only its version, so nothing is carried over. */
export function upgradeV1ToV2(): SavedState {
  return { version: 2, session: null }
}
