// Staged rollback of the saved record, version 2 to 1. Not part of the app.
// A saved session is lost: version 1 has nowhere to keep it.

import type { SavedStateV1 } from './01_upgrade_saved_record.up'

export function downgradeV2ToV1(): SavedStateV1 {
  return { version: 1 }
}
