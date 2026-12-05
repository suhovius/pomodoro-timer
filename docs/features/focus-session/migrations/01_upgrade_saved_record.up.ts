// Staged conversion of the saved record, version 1 to 2. Not part of the app yet.
// See ../data-model.md.

export interface SavedStateV1 {
  version: 1
}

export type FocusSessionV2 =
  | { status: 'running'; endsAt: number }
  | { status: 'paused'; remainingMs: number }

export interface SavedStateV2 {
  version: 2
  session: FocusSessionV2 | null
}

/** Version 1 holds only its version, so nothing is carried over. */
export function upgradeV1ToV2(): SavedStateV2 {
  return { version: 2, session: null }
}
