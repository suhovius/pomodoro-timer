import { useState } from 'react'
import { isPlausible, view, type FocusSession, type FocusView } from '../domain/focusSession'
import type { Clock } from './clock'
import type { StateStore } from './stateStore'

interface Snapshot {
  session: FocusSession | null
  /** The time the view is worked out for. */
  now: number
}

function restore(store: StateStore, clock: Clock): Snapshot {
  const { session } = store.load()
  const now = clock.now()
  return { session: isPlausible(session, now) ? session : null, now }
}

export function useFocusSession(store: StateStore, clock: Clock): { view: FocusView } {
  const [{ session, now }] = useState(() => restore(store, clock))

  return { view: view(session, now) }
}
